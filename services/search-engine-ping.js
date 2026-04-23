/**
 * Search Engine Ping Service
 *
 * Notifies Google (sitemap ping) and Bing/Yandex (IndexNow) about new/updated URLs.
 * Both mechanisms are fire-and-forget — errors are logged but never thrown.
 */

const https = require('https');
const http = require('http');

const BASE_URL = 'https://screenshield.dev';
const SITEMAP_URL = `${BASE_URL}/sitemap.xml`;

// Stable IndexNow key — override via INDEXNOW_KEY env var or use this default UUID.
// This key is also served at /{key}.txt by server.js for Bing ownership verification.
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || '632f4664-d182-4fbd-9424-fdf935459f70';

// All indexable URLs (static pages + will be supplemented with dynamic blog URLs)
const STATIC_URLS = [
  `${BASE_URL}/`,
  `${BASE_URL}/pricing`,
  `${BASE_URL}/blog`,
  `${BASE_URL}/glossary`,
];

/**
 * Perform an HTTP(S) GET request, return { statusCode, body }
 * Resolves even on non-2xx — caller decides what to do.
 */
function httpGet(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    const req = lib.get(url, { timeout: 10000 }, (res) => {
      let body = '';
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => resolve({ statusCode: res.statusCode, body }));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Request timed out')); });
  });
}

/**
 * Perform an HTTP(S) POST request with a JSON body, return { statusCode, body }
 */
function httpPost(url, data) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(data);
    const parsed = new URL(url);
    const lib = parsed.protocol === 'https:' ? https : http;

    const options = {
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(body),
      },
      timeout: 10000,
    };

    const req = lib.request(options, (res) => {
      let resBody = '';
      res.on('data', chunk => { resBody += chunk; });
      res.on('end', () => resolve({ statusCode: res.statusCode, body: resBody }));
    });

    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Request timed out')); });
    req.write(body);
    req.end();
  });
}

/**
 * Ping Google with the sitemap URL.
 * Google's ping endpoint acknowledges sitemap submissions instantly.
 */
async function pingGoogle() {
  const pingUrl = `https://www.google.com/ping?sitemap=${encodeURIComponent(SITEMAP_URL)}`;
  try {
    const { statusCode, body } = await httpGet(pingUrl);
    const ok = statusCode >= 200 && statusCode < 300;
    console.log(`[SEO Ping] Google sitemap ping → HTTP ${statusCode}${ok ? ' ✓' : ' ✗'}`);
    return { ok, statusCode, body: body.slice(0, 200) };
  } catch (err) {
    console.warn(`[SEO Ping] Google ping failed: ${err.message}`);
    return { ok: false, error: err.message };
  }
}

/**
 * Submit URLs to IndexNow (Bing, Yandex, etc.).
 * Docs: https://www.indexnow.org/documentation
 *
 * @param {string[]} urls  Array of absolute URLs to submit
 */
async function pingIndexNow(urls) {
  if (!urls || !urls.length) return { ok: false, error: 'No URLs provided' };

  const host = new URL(BASE_URL).hostname; // screenshield.dev

  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation: `${BASE_URL}/${INDEXNOW_KEY}.txt`,
    urlList: urls,
  };

  try {
    const { statusCode, body } = await httpPost('https://api.indexnow.org/indexnow', payload);
    // IndexNow returns 200 (OK) or 202 (Accepted) on success
    const ok = statusCode === 200 || statusCode === 202;
    console.log(`[SEO Ping] IndexNow → HTTP ${statusCode}${ok ? ' ✓' : ' ✗'} (${urls.length} URL${urls.length !== 1 ? 's' : ''})`);
    if (!ok) {
      console.warn(`[SEO Ping] IndexNow response body: ${body.slice(0, 300)}`);
    }
    return { ok, statusCode, body: body.slice(0, 200), urlCount: urls.length };
  } catch (err) {
    console.warn(`[SEO Ping] IndexNow failed: ${err.message}`);
    return { ok: false, error: err.message };
  }
}

/**
 * Ping all search engines with all known URLs.
 * If extra blog URLs are provided, they're added to the IndexNow list.
 *
 * @param {string[]} [extraUrls]  Additional URLs to submit (e.g. new blog post)
 */
async function pingAll(extraUrls = []) {
  const urlsForIndexNow = [...new Set([...STATIC_URLS, ...extraUrls])];

  console.log('[SEO Ping] Starting search engine notifications...');

  const [googleResult, indexNowResult] = await Promise.all([
    pingGoogle(),
    pingIndexNow(urlsForIndexNow),
  ]);

  return {
    google: googleResult,
    indexNow: indexNowResult,
    timestamp: new Date().toISOString(),
  };
}

module.exports = {
  INDEXNOW_KEY,
  BASE_URL,
  pingGoogle,
  pingIndexNow,
  pingAll,
  STATIC_URLS,
};
