const express = require('express');
const router = express.Router();
const { searchCSL, getCSLStatus } = require('../services/csl-api');
const { loadCSLData } = require('../services/csl-data-loader');
const { optionalAuth, requireAuth } = require('../middleware/auth');

const FREE_DAILY_LIMIT = 5;
const PRO_UPGRADE_URL = 'https://buy.stripe.com/00wdR9b1h4AgeQLfJ88k803';

/**
 * Get today's screening count for an authenticated user.
 * "Today" = UTC calendar day.
 */
async function getDailyScreeningCount(pool, userId) {
  const result = await pool.query(
    `SELECT COUNT(*) FROM screenings
     WHERE user_id = $1
       AND created_at >= (CURRENT_DATE AT TIME ZONE 'UTC')
       AND created_at < ((CURRENT_DATE + INTERVAL '1 day') AT TIME ZONE 'UTC')`,
    [userId]
  );
  return parseInt(result.rows[0].count);
}

/**
 * Get user's subscription tier from DB (fresh read, not JWT cache).
 */
async function getUserTier(pool, userId) {
  const result = await pool.query(
    `SELECT subscription_tier FROM users WHERE id = $1`,
    [userId]
  );
  return result.rows[0]?.subscription_tier || 'free';
}

/**
 * POST /api/screen
 * Run a denied party screening
 */
router.post('/screen', optionalAuth, async (req, res) => {
  try {
    const { name, type, country, fuzzyMatch } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Name is required and must be at least 2 characters'
      });
    }

    const pool = req.app.get('pool');
    const cleanName = name.trim();
    const fuzzy = fuzzyMatch !== false; // default true

    // ─── Free tier daily limit enforcement ──────────────────────────────────────
    const authUserId = req.user ? req.user.id : null;
    if (authUserId) {
      const tier = await getUserTier(pool, authUserId);
      if (tier === 'free') {
        const todayCount = await getDailyScreeningCount(pool, authUserId);
        if (todayCount >= FREE_DAILY_LIMIT) {
          return res.status(429).json({
            success: false,
            limitReached: true,
            message: `Free plan limit reached (${FREE_DAILY_LIMIT} screenings/day). Upgrade to Pro for unlimited screenings.`,
            todayCount,
            dailyLimit: FREE_DAILY_LIMIT,
            upgradeUrl: PRO_UPGRADE_URL
          });
        }
      }
    }

    // Check if CSL data is loaded
    const cslStatus = await getCSLStatus(pool);
    if (!cslStatus.isLoaded) {
      return res.status(503).json({
        success: false,
        message: 'Screening data is being loaded. Please try again in a few minutes.',
        dataStatus: 'loading'
      });
    }

    // Search local CSL database
    const result = await searchCSL(pool, {
      name: cleanName,
      fuzzyMatch: fuzzy,
      country: country || null,
      type: type || null
    });

    // Extract matched list names for audit trail
    const matchedLists = result.matches && result.matches.length > 0
      ? [...new Set(result.matches.map(m => m.source).filter(Boolean))]
      : [];

    // Save to screening history for audit trail
    const userId = req.user ? req.user.id : null;
    const insertResult = await pool.query(
      `INSERT INTO screenings (query_name, query_type, query_country, fuzzy_match, status, match_count, results, api_response, ip_address, matched_lists, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, created_at`,
      [
        cleanName,
        type || 'individual',
        country || null,
        fuzzy,
        result.status,
        result.matchCount,
        JSON.stringify(result.matches),
        JSON.stringify({ sourcesChecked: result.sourcesChecked, matchCount: result.matchCount, dataEntries: cslStatus.entryCount }),
        req.ip || req.headers['x-forwarded-for'] || 'unknown',
        matchedLists,
        userId
      ]
    );

    const screening = insertResult.rows[0];

    res.json({
      success: true,
      screening: {
        id: screening.id,
        queryName: cleanName,
        status: result.status,
        matchCount: result.matchCount,
        matches: result.matches,
        matchedLists,
        sourcesChecked: result.sourcesChecked,
        createdAt: screening.created_at
      }
    });
  } catch (err) {
    console.error('[Screening] Error:', err.message);
    res.status(500).json({
      success: false,
      message: err.message || 'Screening failed. Please try again.'
    });
  }
});

/**
 * GET /api/screenings
 * Get screening history (paginated, searchable, sortable)
 *
 * Query params:
 *   page (default 1)
 *   limit (default 20, max 100)
 *   status (clear|flagged)
 *   search (search by entity name)
 *   sort (created_at|query_name|status|match_count) default created_at
 *   order (asc|desc) default desc
 *   from (date filter start, YYYY-MM-DD)
 *   to (date filter end, YYYY-MM-DD)
 */
router.get('/screenings', optionalAuth, async (req, res) => {
  try {
    const pool = req.app.get('pool');
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const offset = (page - 1) * limit;
    const statusFilter = req.query.status;
    const search = req.query.search ? req.query.search.trim() : null;
    const fromDate = req.query.from || null;
    const toDate = req.query.to || null;

    // Validate sort column (whitelist to prevent SQL injection)
    const allowedSorts = ['created_at', 'query_name', 'status', 'match_count', 'query_type'];
    const sort = allowedSorts.includes(req.query.sort) ? req.query.sort : 'created_at';
    const order = req.query.order === 'asc' ? 'ASC' : 'DESC';

    const conditions = [];
    const params = [];

    // Always filter by user_id when authenticated
    if (req.user) {
      params.push(req.user.id);
      conditions.push(`user_id = $${params.length}`);
    }

    if (statusFilter && ['clear', 'flagged'].includes(statusFilter)) {
      params.push(statusFilter);
      conditions.push(`status = $${params.length}`);
    }

    if (search) {
      params.push(`%${search.toLowerCase()}%`);
      conditions.push(`LOWER(query_name) LIKE $${params.length}`);
    }

    if (fromDate) {
      params.push(fromDate);
      conditions.push(`created_at >= $${params.length}::date`);
    }

    if (toDate) {
      params.push(toDate);
      conditions.push(`created_at < ($${params.length}::date + interval '1 day')`);
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM screenings ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    // Get paginated results
    const dataParams = [...params, limit, offset];
    const result = await pool.query(
      `SELECT id, query_name, query_type, query_country, fuzzy_match, status, match_count, matched_lists, ip_address, created_at
       FROM screenings ${whereClause}
       ORDER BY ${sort} ${order}
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
    );

    res.json({
      success: true,
      screenings: result.rows.map(r => ({
        id: r.id,
        queryName: r.query_name,
        queryType: r.query_type,
        queryCountry: r.query_country,
        fuzzyMatch: r.fuzzy_match,
        status: r.status,
        matchCount: r.match_count,
        matchedLists: r.matched_lists || [],
        ipAddress: r.ip_address,
        createdAt: r.created_at
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('[Screening] History error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch screening history' });
  }
});

/**
 * GET /api/screenings/export
 * Export screening history as CSV for audit purposes
 *
 * Same filters as /api/screenings (status, search, from, to)
 * Returns CSV file download
 */
router.get('/screenings/export', optionalAuth, async (req, res) => {
  try {
    const pool = req.app.get('pool');
    const statusFilter = req.query.status;
    const search = req.query.search ? req.query.search.trim() : null;
    const fromDate = req.query.from || null;
    const toDate = req.query.to || null;

    const conditions = [];
    const params = [];

    // Filter by user_id when authenticated
    if (req.user) {
      params.push(req.user.id);
      conditions.push(`user_id = $${params.length}`);
    }

    if (statusFilter && ['clear', 'flagged'].includes(statusFilter)) {
      params.push(statusFilter);
      conditions.push(`status = $${params.length}`);
    }

    if (search) {
      params.push(`%${search.toLowerCase()}%`);
      conditions.push(`LOWER(query_name) LIKE $${params.length}`);
    }

    if (fromDate) {
      params.push(fromDate);
      conditions.push(`created_at >= $${params.length}::date`);
    }

    if (toDate) {
      params.push(toDate);
      conditions.push(`created_at < ($${params.length}::date + interval '1 day')`);
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    const result = await pool.query(
      `SELECT id, query_name, query_type, query_country, fuzzy_match, status, match_count, matched_lists, results, ip_address, created_at
       FROM screenings ${whereClause}
       ORDER BY created_at DESC
       LIMIT 10000`,
      params
    );

    // Build CSV
    const csvHeader = 'Screening ID,Entity Name,Entity Type,Country,Fuzzy Match,Result,Match Count,Matched Lists,Matched Entry Details,User IP,Screening Date\n';

    const csvRows = result.rows.map(r => {
      const matchedLists = (r.matched_lists || []).join('; ');
      const matches = r.results || [];
      const matchDetails = matches.map(m =>
        `${m.name || ''} (${m.source || ''} - ${Math.round(m.score || 0)}%)`
      ).join('; ');

      return [
        `SCR-${String(r.id).padStart(6, '0')}`,
        csvEscape(r.query_name),
        csvEscape(r.query_type || ''),
        csvEscape(r.query_country || ''),
        r.fuzzy_match ? 'Yes' : 'No',
        r.status.toUpperCase(),
        r.match_count,
        csvEscape(matchedLists),
        csvEscape(matchDetails),
        csvEscape(r.ip_address || ''),
        new Date(r.created_at).toISOString()
      ].join(',');
    });

    const csv = csvHeader + csvRows.join('\n');
    const filename = `screenshield-audit-log-${new Date().toISOString().split('T')[0]}.csv`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (err) {
    console.error('[Screening] Export error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to export screening history' });
  }
});

/**
 * GET /api/screenings/stats
 * Get screening statistics
 */
router.get('/screenings/stats', optionalAuth, async (req, res) => {
  try {
    const pool = req.app.get('pool');
    const statsParams = [];
    let statsWhere = '';
    if (req.user) {
      statsParams.push(req.user.id);
      statsWhere = 'WHERE user_id = $1';
    }
    const result = await pool.query(`
      SELECT
        COUNT(*) as total_screenings,
        COUNT(*) FILTER (WHERE status = 'clear') as clear_count,
        COUNT(*) FILTER (WHERE status = 'flagged') as flagged_count,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours') as today_count
      FROM screenings ${statsWhere}
    `, statsParams);

    const stats = result.rows[0];
    res.json({
      success: true,
      stats: {
        totalScreenings: parseInt(stats.total_screenings),
        clearCount: parseInt(stats.clear_count),
        flaggedCount: parseInt(stats.flagged_count),
        todayCount: parseInt(stats.today_count)
      }
    });
  } catch (err) {
    console.error('[Screening] Stats error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
});

/**
 * GET /api/screenings/:id
 * Get specific screening result with full details
 */
router.get('/screenings/:id', async (req, res) => {
  try {
    const pool = req.app.get('pool');
    const { id } = req.params;

    const result = await pool.query(
      'SELECT * FROM screenings WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Screening not found' });
    }

    const r = result.rows[0];
    res.json({
      success: true,
      screening: {
        id: r.id,
        queryName: r.query_name,
        queryType: r.query_type,
        queryCountry: r.query_country,
        fuzzyMatch: r.fuzzy_match,
        status: r.status,
        matchCount: r.match_count,
        matchedLists: r.matched_lists || [],
        matches: r.results || [],
        ipAddress: r.ip_address,
        createdAt: r.created_at
      }
    });
  } catch (err) {
    console.error('[Screening] Detail error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch screening details' });
  }
});

/**
 * GET /api/csl/status
 * Get CSL data status (entry count, last refresh)
 */
router.get('/csl/status', async (req, res) => {
  try {
    const pool = req.app.get('pool');
    const status = await getCSLStatus(pool);
    res.json({ success: true, ...status });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/csl/refresh
 * Trigger a CSL data refresh
 */
router.post('/csl/refresh', async (req, res) => {
  try {
    const pool = req.app.get('pool');
    const force = req.query.force === 'true';

    // Run in background so request doesn't timeout
    res.json({ success: true, message: 'CSL data refresh started' });

    loadCSLData(pool, force).then(result => {
      console.log('[CSL] Refresh complete:', result);
    }).catch(err => {
      console.error('[CSL] Refresh failed:', err.message);
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/batch-screen
 * Screen up to 100 entities from a CSV batch upload.
 *
 * Body: { entities: [{ name, type?, country? }], fuzzyMatch? }
 * Returns: { batchId, results: [...], summary }
 */
router.post('/batch-screen', optionalAuth, async (req, res) => {
  try {
    const pool = req.app.get('pool');
    const { entities, fuzzyMatch } = req.body;

    // ─── Pro+ tier enforcement ────────────────────────────────────────────────
    if (!req.user) {
      return res.status(401).json({
        success: false,
        tierRequired: 'pro',
        message: 'Batch screening requires a Pro account. Please sign up and upgrade.',
        upgradeUrl: PRO_UPGRADE_URL
      });
    }

    const userTier = await getUserTier(pool, req.user.id);
    const tierRank = { free: 0, pro: 1, business: 2 };
    if ((tierRank[userTier] || 0) < tierRank['pro']) {
      return res.status(403).json({
        success: false,
        tierRequired: 'pro',
        currentTier: userTier,
        message: 'Batch screening is a Pro feature. Upgrade to run up to 100 entities at once.',
        upgradeUrl: PRO_UPGRADE_URL
      });
    }

    // Validate input
    if (!Array.isArray(entities) || entities.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'entities must be a non-empty array'
      });
    }

    if (entities.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Batch size exceeds limit of 100 entities. Please split your CSV into smaller files.'
      });
    }

    // Check CSL data is loaded
    const cslStatus = await getCSLStatus(pool);
    if (!cslStatus.isLoaded) {
      return res.status(503).json({
        success: false,
        message: 'Screening data is being loaded. Please try again in a few minutes.',
        dataStatus: 'loading'
      });
    }

    const fuzzy = fuzzyMatch !== false;
    const batchId = generateUUID();
    const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';

    // Screen each entity sequentially
    const results = [];
    for (let i = 0; i < entities.length; i++) {
      const entity = entities[i];
      const name = (entity.name || '').trim();

      // Skip empty rows
      if (!name || name.length < 2) {
        results.push({
          rowIndex: i,
          queryName: name || '(empty)',
          queryType: entity.type || 'unknown',
          queryCountry: entity.country || null,
          status: 'skipped',
          matchCount: 0,
          matches: [],
          matchedLists: [],
          error: 'Name must be at least 2 characters'
        });
        continue;
      }

      try {
        const result = await searchCSL(pool, {
          name,
          fuzzyMatch: fuzzy,
          country: entity.country || null,
          type: entity.type || null
        });

        const matchedLists = result.matches && result.matches.length > 0
          ? [...new Set(result.matches.map(m => m.source).filter(Boolean))]
          : [];

        // Persist to batch_screenings table
        await pool.query(
          `INSERT INTO batch_screenings
           (batch_id, row_index, query_name, query_type, query_country, fuzzy_match,
            status, match_count, matches, matched_lists, ip_address)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [
            batchId, i, name,
            entity.type || 'unknown',
            entity.country || null,
            fuzzy,
            result.status,
            result.matchCount,
            JSON.stringify(result.matches),
            matchedLists,
            ip
          ]
        );

        results.push({
          rowIndex: i,
          queryName: name,
          queryType: entity.type || 'unknown',
          queryCountry: entity.country || null,
          status: result.status,
          matchCount: result.matchCount,
          matches: result.matches,
          matchedLists
        });
      } catch (entityErr) {
        results.push({
          rowIndex: i,
          queryName: name,
          queryType: entity.type || 'unknown',
          queryCountry: entity.country || null,
          status: 'error',
          matchCount: 0,
          matches: [],
          matchedLists: [],
          error: entityErr.message
        });
      }
    }

    const flaggedCount = results.filter(r => r.status === 'flagged').length;
    const clearCount = results.filter(r => r.status === 'clear').length;
    const skippedCount = results.filter(r => r.status === 'skipped' || r.status === 'error').length;

    res.json({
      success: true,
      batchId,
      summary: {
        total: entities.length,
        flagged: flaggedCount,
        clear: clearCount,
        skipped: skippedCount
      },
      results
    });
  } catch (err) {
    console.error('[BatchScreen] Error:', err.message);
    res.status(500).json({
      success: false,
      message: err.message || 'Batch screening failed. Please try again.'
    });
  }
});

/** Generate a UUID v4 */
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/** Escape a value for CSV output */
function csvEscape(val) {
  if (val == null) return '';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

module.exports = router;
