/**
 * Admin Analytics Route
 * GET /api/admin/analytics
 *
 * Returns page-view statistics: totals (24h/7d/30d), unique visitors,
 * top pages, and top referrers.
 *
 * Auth: x-admin-secret header (same pattern as blog admin routes).
 */

const express = require('express');
const router = express.Router();

// ─── Auth middleware ──────────────────────────────────────────────────────────

function requireAdmin(req, res, next) {
  const adminSecret = process.env.ADMIN_SECRET;
  if (!adminSecret) {
    return res.status(503).json({ error: 'Admin auth not configured. Set ADMIN_SECRET env var.' });
  }
  const provided = req.headers['x-admin-secret'] || req.body?.adminSecret;
  if (!provided || provided !== adminSecret) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// ─── GET /api/admin/analytics ─────────────────────────────────────────────────

router.get('/api/admin/analytics', requireAdmin, async (req, res) => {
  const pool = req.app.get('pool');

  try {
    // ── Total page views per time window ──────────────────────────────────────
    const totalsResult = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours')  AS views_24h,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')    AS views_7d,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days')   AS views_30d,
        COUNT(*)                                                             AS views_all_time
      FROM page_views
    `);

    // ── Unique visitors (distinct ip_hash) per time window ────────────────────
    const uniqueResult = await pool.query(`
      SELECT
        COUNT(DISTINCT ip_hash) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours')  AS unique_24h,
        COUNT(DISTINCT ip_hash) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')    AS unique_7d,
        COUNT(DISTINCT ip_hash) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days')   AS unique_30d,
        COUNT(DISTINCT ip_hash)                                                             AS unique_all_time
      FROM page_views
    `);

    // ── Top 10 pages (last 30 days) ────────────────────────────────────────────
    const topPagesResult = await pool.query(`
      SELECT path, COUNT(*) AS views
      FROM page_views
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY path
      ORDER BY views DESC
      LIMIT 10
    `);

    // ── Top 10 referrers (last 30 days, exclude nulls and empty strings) ───────
    const topReferrersResult = await pool.query(`
      SELECT referrer, COUNT(*) AS views
      FROM page_views
      WHERE created_at >= NOW() - INTERVAL '30 days'
        AND referrer IS NOT NULL
        AND referrer <> ''
      GROUP BY referrer
      ORDER BY views DESC
      LIMIT 10
    `);

    // ── Daily view trend (last 30 days) ───────────────────────────────────────
    const trendResult = await pool.query(`
      SELECT
        DATE(created_at) AS date,
        COUNT(*) AS views,
        COUNT(DISTINCT ip_hash) AS unique_visitors
      FROM page_views
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);

    const totals = totalsResult.rows[0];
    const unique = uniqueResult.rows[0];

    res.json({
      success: true,
      generated_at: new Date().toISOString(),
      totals: {
        views_24h:       parseInt(totals.views_24h,       10),
        views_7d:        parseInt(totals.views_7d,        10),
        views_30d:       parseInt(totals.views_30d,       10),
        views_all_time:  parseInt(totals.views_all_time,  10),
      },
      unique_visitors: {
        unique_24h:      parseInt(unique.unique_24h,      10),
        unique_7d:       parseInt(unique.unique_7d,       10),
        unique_30d:      parseInt(unique.unique_30d,      10),
        unique_all_time: parseInt(unique.unique_all_time, 10),
      },
      top_pages:     topPagesResult.rows.map(r => ({ path: r.path, views: parseInt(r.views, 10) })),
      top_referrers: topReferrersResult.rows.map(r => ({ referrer: r.referrer, views: parseInt(r.views, 10) })),
      daily_trend:   trendResult.rows.map(r => ({
        date:            r.date,
        views:           parseInt(r.views, 10),
        unique_visitors: parseInt(r.unique_visitors, 10),
      })),
    });
  } catch (err) {
    console.error('[Analytics] Error fetching analytics:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch analytics' });
  }
});

module.exports = router;
