/**
 * CSL Data Loader
 *
 * Downloads the Consolidated Screening List CSV from trade.gov
 * and imports it into the local database for fast search.
 *
 * Data source: https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv
 */

const https = require('https');
const http = require('http');

const CSL_CSV_URL = 'https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv';

/**
 * Download and import CSL data into database
 * @param {Pool} pool - PostgreSQL connection pool
 * @param {boolean} force - Force refresh even if data is fresh
 */
async function loadCSLData(pool, force = false) {
  const client = await pool.connect();

  try {
    // Check if we need to refresh
    if (!force) {
      const meta = await client.query(
        `SELECT value, updated_at FROM csl_metadata WHERE key = 'last_refresh'`
      );

      if (meta.rows.length > 0) {
        const lastRefresh = new Date(meta.rows[0].updated_at);
        const hoursSince = (Date.now() - lastRefresh.getTime()) / (1000 * 60 * 60);

        if (hoursSince < 12) {
          const count = await client.query('SELECT COUNT(*) FROM csl_entries');
          if (parseInt(count.rows[0].count) > 0) {
            console.log(`[CSL Loader] Data is fresh (${Math.round(hoursSince)}h old, ${count.rows[0].count} entries). Skipping refresh.`);
            return { skipped: true, entries: parseInt(count.rows[0].count) };
          }
        }
      }
    }

    console.log('[CSL Loader] Downloading CSL data from trade.gov...');
    const csvData = await downloadCSV(CSL_CSV_URL);
    console.log(`[CSL Loader] Downloaded ${(csvData.length / 1024 / 1024).toFixed(1)}MB of CSV data`);

    // Parse CSV
    const entries = parseCSV(csvData);
    console.log(`[CSL Loader] Parsed ${entries.length} entries`);

    if (entries.length === 0) {
      console.error('[CSL Loader] No entries parsed from CSV. Aborting import.');
      return { error: 'No entries parsed' };
    }

    // Import in a transaction
    await client.query('BEGIN');

    // Clear existing data
    await client.query('DELETE FROM csl_entries');

    // Insert in batches
    const batchSize = 100;
    let imported = 0;

    for (let i = 0; i < entries.length; i += batchSize) {
      const batch = entries.slice(i, i + batchSize);
      const values = [];
      const placeholders = [];

      batch.forEach((entry, idx) => {
        const offset = idx * 18;
        placeholders.push(
          `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, $${offset + 7}, $${offset + 8}, $${offset + 9}, $${offset + 10}, $${offset + 11}, $${offset + 12}, $${offset + 13}, $${offset + 14}, $${offset + 15}, $${offset + 16}, $${offset + 17}, $${offset + 18})`
        );
        values.push(
          entry.source_id,
          entry.source,
          entry.entity_number,
          entry.type,
          entry.programs,
          entry.name,
          entry.name.toLowerCase(),
          entry.addresses,
          entry.federal_register_notice,
          entry.start_date,
          entry.end_date,
          entry.remarks,
          entry.source_list_url,
          entry.alt_names,
          entry.citizenships,
          entry.dates_of_birth,
          entry.nationalities,
          entry.ids
        );
      });

      await client.query(
        `INSERT INTO csl_entries (source_id, source, entity_number, type, programs, name, name_lower, addresses, federal_register_notice, start_date, end_date, remarks, source_list_url, alt_names, citizenships, dates_of_birth, nationalities, ids)
         VALUES ${placeholders.join(', ')}`,
        values
      );

      imported += batch.length;
    }

    // Update metadata
    await client.query(
      `INSERT INTO csl_metadata (key, value, updated_at)
       VALUES ('last_refresh', $1, NOW())
       ON CONFLICT (key) DO UPDATE SET value = $1, updated_at = NOW()`,
      [new Date().toISOString()]
    );

    await client.query(
      `INSERT INTO csl_metadata (key, value, updated_at)
       VALUES ('entry_count', $1, NOW())
       ON CONFLICT (key) DO UPDATE SET value = $1, updated_at = NOW()`,
      [String(imported)]
    );

    await client.query('COMMIT');
    console.log(`[CSL Loader] Successfully imported ${imported} entries`);

    return { imported, timestamp: new Date().toISOString() };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('[CSL Loader] Import failed:', err.message);
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Parse CSV data into entry objects
 */
function parseCSV(csvText) {
  const lines = csvText.split('\n');
  if (lines.length < 2) return [];

  // Parse header
  const headers = parseCSVLine(lines[0]);
  const nameIdx = headers.indexOf('name');
  const sourceIdx = headers.indexOf('source');

  if (nameIdx === -1 || sourceIdx === -1) {
    console.error('[CSL Loader] CSV headers missing required fields');
    return [];
  }

  const entries = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    try {
      const fields = parseCSVLine(line);
      const getField = (name) => {
        const idx = headers.indexOf(name);
        return idx >= 0 ? (fields[idx] || '').trim() : '';
      };

      const name = getField('name');
      const source = getField('source');

      if (!name || !source) continue;

      entries.push({
        source_id: getField('_id') || getField('id'),
        source,
        entity_number: getField('entity_number'),
        type: getField('type'),
        programs: getField('programs'),
        name,
        addresses: getField('addresses'),
        federal_register_notice: getField('federal_register_notice'),
        start_date: getField('start_date'),
        end_date: getField('end_date'),
        remarks: getField('remarks'),
        source_list_url: getField('source_list_url'),
        alt_names: getField('alt_names'),
        citizenships: getField('citizenships'),
        dates_of_birth: getField('dates_of_birth'),
        nationalities: getField('nationalities'),
        ids: getField('ids')
      });
    } catch (e) {
      // Skip malformed lines
    }
  }

  return entries;
}

/**
 * Parse a single CSV line respecting quoted fields
 */
function parseCSVLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (inQuotes) {
      if (char === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++; // skip escaped quote
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        fields.push(current);
        current = '';
      } else {
        current += char;
      }
    }
  }

  fields.push(current);
  return fields;
}

/**
 * Download CSV from URL (follows redirects)
 */
function downloadCSV(url, maxRedirects = 3) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const client = parsedUrl.protocol === 'https:' ? https : http;

    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port,
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'GET',
      headers: {
        'User-Agent': 'ScreenShield/1.0',
        'Accept': 'text/csv, text/plain, */*'
      },
      timeout: 60000
    };

    const req = client.request(options, (res) => {
      if ((res.statusCode === 301 || res.statusCode === 302) && res.headers.location) {
        if (maxRedirects <= 0) {
          reject(new Error('Too many redirects'));
          return;
        }
        downloadCSV(res.headers.location, maxRedirects - 1).then(resolve).catch(reject);
        return;
      }

      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }

      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      res.on('error', reject);
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Download timed out'));
    });

    req.end();
  });
}

module.exports = { loadCSLData };
