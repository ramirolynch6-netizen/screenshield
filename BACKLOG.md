# ScreenShield Backlog

## Production Readiness (50-100 users)

### P0 — Fix before going live

- [ ] **Connection pool limits** (`server.js:16`)
      Add `max: 20`, `idleTimeoutMillis: 30000`, `connectionTimeoutMillis: 5000` to the Pool config.

- [ ] **Global error handling** (`server.js`)
      Add `process.on('unhandledRejection')` and an Express error middleware `app.use((err, req, res, next) => ...)` to prevent server crashes on unhandled errors.

### P1 — Required for reliability at scale

- [ ] **Rate limiting**
      Add `express-rate-limit`: global (100 req/min), auth endpoints (5 req/min), screening (30 req/min).

- [ ] **Health check verifies DB** (`server.js:103`)
      Current `/health` returns 200 even if the database is down. Should run `SELECT 1` and return 503 on failure.

- [ ] **Graceful shutdown**
      Add `SIGTERM`/`SIGINT` handlers to drain in-flight requests and close the pool before the container exits.

### P2 — Strongly recommended

- [ ] **Parallelize batch screening** (`routes/screening.js:518`)
      Replace sequential `for` loop with `Promise.all` (concurrency limit ~10). A 100-entity batch currently blocks the event loop for 5+ seconds.

- [ ] **Gzip + static file caching** (`server.js`)
      Add `compression` middleware and cache headers for static assets in `public/`.

### P3 — Nice to haves

- [ ] **Structured logging**
      Replace `console.log` calls with `pino` or `winston` for JSON-formatted, queryable logs in production.

### P4 - Sell Checklists in Google Sheets or PDF format
- [ ] **Checklist Manifesto** 
      Sell checklists based on Atul Gawande's book Checklist Manifesto. Basically the goal is to create systems.
