/**
 * CSL Local Search Engine
 *
 * Searches the locally-stored Consolidated Screening List data
 * using PostgreSQL trigram similarity for fuzzy matching.
 *
 * Sources searched:
 * - Specially Designated Nationals (SDN) - Treasury/OFAC
 * - Entity List (EL) - Commerce/BIS
 * - Denied Persons List (DPL) - Commerce/BIS
 * - Unverified List (UVL) - Commerce/BIS
 * - Military End User List (MEU) - Commerce/BIS
 * - Foreign Sanctions Evaders (FSE) - Treasury/OFAC
 * - Palestinian Legislative Council (PLC) - Treasury/OFAC
 * - Sectoral Sanctions (SSI) - Treasury/OFAC
 * - CMIC List - Treasury/OFAC
 * - MBS List - Treasury/OFAC
 * - ITAR Debarred (DTC) - State
 */

// Source list short labels
const SOURCE_LABELS = {
  'Specially Designated Nationals (SDN) - Treasury Department': 'SDN List (OFAC)',
  'Entity List (EL) - Bureau of Industry and Security': 'Entity List (BIS)',
  'Denied Persons List (DPL) - Bureau of Industry and Security': 'Denied Persons (BIS)',
  'Unverified List (UVL) - Bureau of Industry and Security': 'Unverified List (BIS)',
  'Military End User (MEU) List - Bureau of Industry and Security': 'Military End User (BIS)',
  'Foreign Sanctions Evaders (FSE) - Treasury Department': 'Sanctions Evaders (OFAC)',
  'Palestinian Legislative Council List (PLC) - Treasury Department': 'PLC List (OFAC)',
  'Sectoral Sanctions Identifications List (SSI) - Treasury Department': 'Sectoral Sanctions (OFAC)',
  'Non-SDN Chinese Military-Industrial Complex Companies List (CMIC) - Treasury Department': 'CMIC List (OFAC)',
  'Non-SDN Menu-Based Sanctions List (NS-MBS List) - Treasury Department': 'MBS List (OFAC)',
  'ITAR Debarred (DTC) - State Department': 'ITAR Debarred (State)',
  'Capta List (CAP) - Treasury Department': 'CAPTA List (OFAC)',
  'Non-Proliferation Sanctions (ISN) - State Department': 'Non-Proliferation (State)',
  'Nonproliferation Sanctions (ISN) - State Department': 'Non-Proliferation (State)'
};

/**
 * Search the local CSL database
 * @param {Pool} pool - PostgreSQL pool
 * @param {Object} params
 * @param {string} params.name - Name to search
 * @param {boolean} [params.fuzzyMatch=true] - Enable fuzzy matching
 * @param {string} [params.country] - Country filter (searches addresses)
 * @param {string} [params.type] - Entity type (Individual, Entity, Vessel)
 * @returns {Promise<Object>} Screening results
 */
async function searchCSL(pool, { name, fuzzyMatch = true, country, type }) {
  if (!name || name.trim().length < 2) {
    throw new Error('Search name must be at least 2 characters');
  }

  const cleanName = name.trim().toLowerCase();
  const params = [cleanName];
  let paramIdx = 1;

  let query;

  if (fuzzyMatch) {
    // Fuzzy search using trigram similarity on both name and alt_names
    query = `
      SELECT *,
        GREATEST(
          similarity(name_lower, $1),
          similarity(COALESCE(LOWER(alt_names), ''), $1)
        ) AS score
      FROM csl_entries
      WHERE (
        similarity(name_lower, $1) > 0.2
        OR similarity(COALESCE(LOWER(alt_names), ''), $1) > 0.2
        OR name_lower LIKE '%' || $1 || '%'
        OR LOWER(alt_names) LIKE '%' || $1 || '%'
      )
    `;
  } else {
    // Exact substring match on name and alt_names
    query = `
      SELECT *,
        CASE
          WHEN LOWER(name) = $1 THEN 1.0
          WHEN name_lower LIKE '%' || $1 || '%' THEN 0.85
          WHEN LOWER(alt_names) LIKE '%' || $1 || '%' THEN 0.75
          ELSE 0.5
        END AS score
      FROM csl_entries
      WHERE (
        name_lower LIKE '%' || $1 || '%'
        OR LOWER(alt_names) LIKE '%' || $1 || '%'
      )
    `;
  }

  // Add type filter
  if (type) {
    paramIdx++;
    query += ` AND LOWER(type) = LOWER($${paramIdx})`;
    params.push(type);
  }

  // Add country filter (search in addresses)
  if (country) {
    paramIdx++;
    query += ` AND (UPPER(addresses) LIKE '%' || UPPER($${paramIdx}) || '%' OR UPPER(citizenships) LIKE '%' || UPPER($${paramIdx}) || '%' OR UPPER(nationalities) LIKE '%' || UPPER($${paramIdx}) || '%')`;
    params.push(country);
  }

  // Order by score and limit
  query += ` ORDER BY score DESC LIMIT 50`;

  const result = await pool.query(query, params);
  const matches = result.rows.map(r => formatMatch(r));

  return {
    status: matches.length > 0 ? 'flagged' : 'clear',
    matchCount: matches.length,
    matches,
    sourcesChecked: Object.values(SOURCE_LABELS),
    queryName: name.trim()
  };
}

/**
 * Format a database row into a match result
 */
function formatMatch(row) {
  // Parse addresses (stored as semicolon-separated or comma-separated text)
  const addresses = parseAddresses(row.addresses);

  // Parse IDs
  const ids = parseIds(row.ids);

  // Parse programs
  const programs = row.programs ? row.programs.split(';').map(p => p.trim()).filter(Boolean) : [];

  // Parse alt names
  const altNames = row.alt_names ? row.alt_names.split(';').map(n => n.trim()).filter(Boolean) : [];

  // Score as percentage (0-100)
  const scorePercent = Math.round((parseFloat(row.score) || 0) * 100);

  return {
    name: row.name,
    altNames,
    source: SOURCE_LABELS[row.source] || row.source || 'Unknown List',
    sourceRaw: row.source || '',
    type: row.type || 'Unknown',
    score: scorePercent,
    programs,
    addresses,
    ids,
    remarks: row.remarks || null,
    startDate: row.start_date || null,
    endDate: row.end_date || null,
    federalRegisterNotice: row.federal_register_notice || null,
    sourceListUrl: row.source_list_url || null,
    entityNumber: row.entity_number || null,
    citizenships: row.citizenships ? row.citizenships.split(';').map(c => c.trim()).filter(Boolean) : [],
    datesOfBirth: row.dates_of_birth ? row.dates_of_birth.split(';').map(d => d.trim()).filter(Boolean) : [],
    nationalities: row.nationalities ? row.nationalities.split(';').map(n => n.trim()).filter(Boolean) : [],
    placesOfBirth: []
  };
}

/**
 * Parse address text into structured objects
 * Addresses in CSL CSV are semicolon-separated strings like "123 Main St, City, Country"
 */
function parseAddresses(addressText) {
  if (!addressText) return [];

  return addressText.split(';').map(addr => {
    const parts = addr.trim().split(',').map(p => p.trim());
    if (parts.length === 0 || !parts[0]) return null;

    // Try to extract country code (last part, 2 chars)
    const lastPart = parts[parts.length - 1] || '';
    const hasCountryCode = lastPart.length === 2 && /^[A-Z]{2}$/.test(lastPart);

    return {
      address: parts.slice(0, hasCountryCode ? -1 : undefined).join(', '),
      city: parts.length >= 3 ? parts[parts.length - (hasCountryCode ? 2 : 1)] : null,
      state: null,
      country: hasCountryCode ? lastPart : (parts.length >= 2 ? parts[parts.length - 1] : null),
      postalCode: null
    };
  }).filter(Boolean);
}

/**
 * Parse IDs text into structured objects
 */
function parseIds(idsText) {
  if (!idsText) return [];

  return idsText.split(';').map(id => {
    const parts = id.trim().split(',').map(p => p.trim());
    if (parts.length < 2) return null;

    return {
      type: parts[0] || 'ID',
      number: parts[1] || '',
      country: parts[2] || null
    };
  }).filter(Boolean);
}

/**
 * Get CSL data status
 */
async function getCSLStatus(pool) {
  try {
    const countResult = await pool.query('SELECT COUNT(*) FROM csl_entries');
    const metaResult = await pool.query(
      `SELECT key, value, updated_at FROM csl_metadata WHERE key IN ('last_refresh', 'entry_count')`
    );

    const meta = {};
    metaResult.rows.forEach(r => { meta[r.key] = { value: r.value, updatedAt: r.updated_at }; });

    return {
      entryCount: parseInt(countResult.rows[0].count),
      lastRefresh: meta.last_refresh?.updatedAt || null,
      isLoaded: parseInt(countResult.rows[0].count) > 0
    };
  } catch (err) {
    return { entryCount: 0, lastRefresh: null, isLoaded: false, error: err.message };
  }
}

module.exports = { searchCSL, getCSLStatus, SOURCE_LABELS };
