const express = require('express');
const { Pool } = require('pg');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const port = process.env.PORT || 3000;

// Fail fast if DATABASE_URL is missing
if (!process.env.DATABASE_URL) {
  console.error('ERROR: DATABASE_URL environment variable is required');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false }
});

// Trust proxy (required for rate limiting behind Render proxy)
app.set('trust proxy', 1);

// ─── 301 redirect: screenshield.polsia.app → screenshield.dev ─────────────────
// Consolidates SEO authority to the canonical domain.

app.use((req, res, next) => {
  if (req.hostname === 'screenshield.polsia.app') {
    return res.redirect(301, `https://screenshield.dev${req.url}`);
  }
  next();
});

// Make pool available to routes
app.set('pool', pool);

app.use(express.json());

// ─── Page-view tracking middleware ────────────────────────────────────────────
// Non-blocking server-side analytics. Records every eligible page request.
// Skips: /api/*, /assets/*, /favicon.ico, /health, /robots.txt, /sitemap.xml
// Captures: path, referrer, hashed IP, user-agent, UTM params.

const SKIP_PREFIXES = ['/api/', '/assets/', '/_'];
const SKIP_EXACT = new Set(['/favicon.ico', '/health', '/robots.txt', '/sitemap.xml']);

app.use((req, res, next) => {
  // Only track GET requests for page paths
  if (req.method !== 'GET') return next();

  const rawPath = req.path;

  // Skip non-page paths
  if (SKIP_EXACT.has(rawPath)) return next();
  if (SKIP_PREFIXES.some(prefix => rawPath.startsWith(prefix))) return next();
  // Skip static assets by extension
  if (/\.\w{2,5}$/.test(rawPath)) return next();

  // Fire-and-forget — do not await, never block the request
  setImmediate(() => {
    try {
      const pool = req.app.get('pool');
      if (!pool) return;

      // Hash IP for privacy (never store raw IP)
      const rawIp = req.ip || req.headers['x-forwarded-for'] || 'unknown';
      const ipHash = crypto.createHash('sha256').update(rawIp).digest('hex');

      // Referrer
      const referrer = (req.headers['referer'] || req.headers['referrer'] || '').slice(0, 500) || null;

      // User-agent
      const userAgent = (req.headers['user-agent'] || '').slice(0, 500) || null;

      // UTM source (capture first utm param found)
      const utmSource = (
        req.query.utm_source ||
        req.query.utm_medium ||
        req.query.utm_campaign ||
        null
      );

      pool.query(
        `INSERT INTO page_views (path, referrer, user_agent, ip_hash, utm_source)
         VALUES ($1, $2, $3, $4, $5)`,
        [rawPath.slice(0, 500), referrer, userAgent, ipHash, utmSource ? String(utmSource).slice(0, 255) : null]
      ).catch(err => {
        // Silently swallow — table may not exist yet during first deploy
        if (!err.message.includes('page_views')) {
          console.warn('[PageView] Insert failed:', err.message);
        }
      });
    } catch (err) {
      // Never let tracking errors propagate
    }
  });

  next();
});

// ─── Health Check ─────────────────────────────────────────────────────────────

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

// ─── robots.txt ───────────────────────────────────────────────────────────────

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(
`User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: https://screenshield.dev/sitemap.xml`
  );
});

// ─── sitemap.xml (dynamic) ────────────────────────────────────────────────────

app.get('/sitemap.xml', async (req, res) => {
  const baseUrl = 'https://screenshield.dev';

  // Static pages
  const staticPages = [
    { url: '/', priority: '1.0', changefreq: 'weekly' },
    { url: '/pricing', priority: '0.95', changefreq: 'monthly' },
    { url: '/screen', priority: '0.9', changefreq: 'monthly' },
    { url: '/batch-screen', priority: '0.85', changefreq: 'monthly' },
    { url: '/blog', priority: '0.8', changefreq: 'daily' },
    { url: '/glossary', priority: '0.75', changefreq: 'monthly' },
  ];

  // Dynamic blog posts
  let blogPages = [];
  try {
    const { rows } = await pool.query(
      `SELECT slug, updated_at FROM blog_posts WHERE published = true ORDER BY created_at DESC`
    );
    blogPages = rows.map(row => ({
      url: `/blog/${row.slug}`,
      priority: '0.7',
      changefreq: 'monthly',
      lastmod: row.updated_at ? new Date(row.updated_at).toISOString().split('T')[0] : null
    }));
  } catch (err) {
    // If table doesn't exist yet, just serve static pages
    console.warn('[Sitemap] Could not fetch blog posts:', err.message);
  }

  const today = new Date().toISOString().split('T')[0];
  const allPages = [...staticPages, ...blogPages];

  const urls = allPages.map(page => `
  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${page.lastmod || today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('');

  res.type('application/xml').send(
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`
  );
});

// ─── IndexNow key file (Bing/Yandex ownership verification) ───────────────────
// Must be served at https://screenshield.dev/{key}.txt
// Key is stable across restarts (env var INDEXNOW_KEY or hardcoded default).

const { INDEXNOW_KEY, pingAll: pingAllEngines } = require('./services/search-engine-ping');

app.get(`/${INDEXNOW_KEY}.txt`, (req, res) => {
  res.type('text/plain').send(INDEXNOW_KEY);
});

// ─── Search engine ping endpoint ──────────────────────────────────────────────
// GET /api/ping-search-engines — manually trigger sitemap ping + IndexNow

app.get('/api/ping-search-engines', async (req, res) => {
  try {
    const results = await pingAllEngines();
    res.json({ success: true, results });
  } catch (err) {
    console.error('[SEO Ping] Endpoint error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Static files ─────────────────────────────────────────────────────────────

app.use(express.static(path.join(__dirname, 'public')));

// ─── API Routes ───────────────────────────────────────────────────────────────

const authRoutes = require('./routes/auth');
app.use('/api', authRoutes);

const screeningRoutes = require('./routes/screening');
app.use('/api', screeningRoutes);

const stripeRoutes = require('./routes/stripe');
app.use('/api', stripeRoutes);

const blogRoutes = require('./routes/blog');
app.use(blogRoutes);

const newsletterRoutes = require('./routes/newsletter');
app.use('/api/newsletter', newsletterRoutes);

const analyticsRoutes = require('./routes/analytics');
app.use(analyticsRoutes);

// ─── Page Routes ──────────────────────────────────────────────────────────────

// Screening app page
app.get('/screen', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'screen.html'));
});

// Audit trail / history page
app.get('/history', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'history.html'));
});

// Blog listing page
app.get('/blog', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'blog.html'));
});

// Glossary page
app.get('/glossary', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'glossary.html'));
});

// Blog post page (SSR meta tags + rendered markdown)
app.get('/blog/:slug', async (req, res) => {
  const { slug } = req.params;

  try {
    const { rows } = await pool.query(
      `SELECT id, title, slug, content, meta_description, created_at, updated_at
       FROM blog_posts
       WHERE slug = $1 AND published = true`,
      [slug]
    );

    if (!rows.length) {
      // 404 — show a minimal not-found response
      return res.status(404).sendFile(path.join(__dirname, 'public', 'blog.html'));
    }

    const post = rows[0];
    const templatePath = path.join(__dirname, 'public', 'blog-post.html');
    let html = fs.readFileSync(templatePath, 'utf8');

    // Render markdown to HTML (lazy-load marked)
    let { marked } = require('marked');
    // Configure marked for safety
    marked.setOptions({ headerIds: false, mangle: false });
    const contentHtml = marked(post.content || '');

    const title = post.title;
    const description = post.meta_description || `${title} — ScreenShield Export Compliance Blog`;
    const dateIso = post.created_at ? new Date(post.created_at).toISOString() : '';
    const updatedIso = post.updated_at ? new Date(post.updated_at).toISOString() : dateIso;
    const dateFormatted = post.created_at
      ? new Date(post.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
      : '';
    const titleTruncated = title.length > 40 ? title.substring(0, 37) + '...' : title;

    // Escape for use in HTML attributes (basic)
    const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    html = html
      .replace(/__POST_TITLE__/g, escAttr(title))
      .replace(/__POST_TITLE_TRUNCATED__/g, escAttr(titleTruncated))
      .replace(/__POST_DESCRIPTION__/g, escAttr(description))
      .replace(/__POST_SLUG__/g, encodeURIComponent(slug))
      .replace(/__POST_DATE_ISO__/g, dateIso)
      .replace(/__POST_UPDATED_ISO__/g, updatedIso)
      .replace(/__POST_DATE_FORMATTED__/g, dateFormatted)
      .replace('__POST_CONTENT_HTML__', contentHtml);

    res.type('html').send(html);
  } catch (err) {
    console.error('[Blog] Error serving post:', err.message);
    res.status(500).sendFile(path.join(__dirname, 'public', 'blog.html'));
  }
});

// Batch screening page
app.get('/batch-screen', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'batch-screen.html'));
});

// Auth pages (public)
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'signup.html'));
});

// Account page (protected client-side)
app.get('/account', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'account.html'));
});

// Password reset pages (public)
app.get('/forgot-password', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'forgot-password.html'));
});

app.get('/reset-password', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'reset-password.html'));
});

// Admin panel (noindex is set in HTML <head>)
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Pricing page
app.get('/pricing', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'pricing.html'));
});

// Landing page with analytics beacon injected
app.get('/', (req, res) => {
  const slug = process.env.POLSIA_ANALYTICS_SLUG || '';
  const htmlPath = path.join(__dirname, 'public', 'index.html');

  if (fs.existsSync(htmlPath)) {
    let html = fs.readFileSync(htmlPath, 'utf8');
    html = html.replace('__POLSIA_SLUG__', slug);
    res.type('html').send(html);
  } else {
    res.json({ message: 'Hello from ScreenShield!' });
  }
});

// ─── Startup: Ensure blog table exists ───────────────────────────────────────
// (Runs idempotently on every boot since buildCommand only runs npm install)

async function ensureBlogTable() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS blog_posts (
        id SERIAL PRIMARY KEY,
        title VARCHAR(500) NOT NULL,
        slug VARCHAR(500) UNIQUE NOT NULL,
        content TEXT NOT NULL DEFAULT '',
        meta_description VARCHAR(500) DEFAULT '',
        published BOOLEAN DEFAULT false,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts(published, created_at DESC)`);
    console.log('[Blog] Table ready');

    await client.query(`
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        source VARCHAR(500) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_newsletter_email ON newsletter_subscribers(email)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_newsletter_source ON newsletter_subscribers(source)`);
    console.log('[Newsletter] Table ready');
  } catch (err) {
    console.error('[Tables] Setup failed:', err.message);
  } finally {
    client.release();
  }
}

app.listen(port, () => {
  console.log(`Server running on port ${port}`);

  // Ensure blog table exists (idempotent)
  ensureBlogTable();

  // Ping search engines on startup (catches any content missed since last ping)
  setTimeout(() => {
    pingAllEngines().catch(err => console.warn('[SEO Ping] Startup ping failed:', err.message));
  }, 5000); // Wait 5s so server is fully ready before pinging

  // Load CSL data in background after server starts
  const { loadCSLData } = require('./services/csl-data-loader');
  loadCSLData(pool).then(result => {
    if (result.skipped) {
      console.log(`[CSL] Data already loaded (${result.entries} entries)`);
    } else if (result.imported) {
      console.log(`[CSL] Loaded ${result.imported} screening list entries`);
    }
  }).catch(err => {
    console.error('[CSL] Failed to load screening data:', err.message);
    console.error('[CSL] Screening will be unavailable until data is loaded. POST /api/csl/refresh to retry.');
  });
});
