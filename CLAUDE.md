# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start the server — reads .env automatically via --env-file=.env
npm run dev

# Or with an inline connection string
DATABASE_URL="postgresql://..." npm run dev

# Run database migrations (run after adding a new migration file)
DATABASE_URL="postgresql://..." npm run migrate

# Seed all blog posts (idempotent — skips existing slugs)
DATABASE_URL="postgresql://..." node scripts/seed-blog-posts.js
```

There is no test suite and no linter configured.

> **Note:** Migrations run automatically on container startup in production. To seed all posts in production, SSH into the server and run the seed command via `docker exec` (see Deployment section).

## Environment Variables

| Variable                | Required | Purpose                                                                              |
| ----------------------- | -------- | ------------------------------------------------------------------------------------ |
| `DATABASE_URL`          | Yes      | PostgreSQL connection string (fails fast on startup if missing)                      |
| `JWT_SECRET`            | Yes      | Secret for signing/verifying JWTs (falls back to hardcoded default — change in prod) |
| `APP_URL`               | No       | Base URL for password reset links (defaults to `https://screenshield.dev`)           |
| `STRIPE_WEBHOOK_SECRET` | No       | Enables Stripe signature verification on webhooks                                    |
| `STRIPE_SECRET_KEY`     | No       | Required alongside webhook secret for verified Stripe mode                           |
| `INDEXNOW_KEY`          | No       | Bing/Yandex IndexNow ownership key                                                   |
| `POLSIA_ANALYTICS_SLUG` | No       | Injected into `index.html` as `__POLSIA_SLUG__` at serve time                        |
| `PORT`                  | No       | Server port (default 3000)                                                           |
| `ADMIN_SECRET`          | No       | Protects admin blog API (`/api/admin/blog/*`). Without it, all admin routes return 503. Pass as `x-admin-secret` header. |

## Architecture

### Overview

ScreenShield is an export compliance / denied-party screening SaaS. Companies upload names and check them against the U.S. Consolidated Screening List (SDN, Entity List, Denied Persons, etc.). The backend is a single Express server (`server.js`) backed by PostgreSQL. All frontend is vanilla HTML in `public/`.

### Data flow for screening

1. On startup, `services/csl-data-loader.js` downloads the CSL CSV from `data.trade.gov` and bulk-imports it into the `csl_entries` table (refreshes if older than 12 hours).
2. `POST /api/screen` calls `services/csl-api.js:searchCSL()`, which runs a PostgreSQL trigram similarity query (`pg_trgm` extension required) against `csl_entries`.
3. Results are written to the `screenings` table for audit trail. Batch screening (`POST /api/batch-screen`) writes to `batch_screenings`.

### Authentication & authorization

- `middleware/auth.js` provides `requireAuth` (blocks unauthenticated) and `optionalAuth` (attaches `req.user` if token present, doesn't block).
- JWTs are signed with `JWT_SECRET`, expire in 7 days, carry `{ id, email, name, companyName }`.
- Subscription tiers are `free` / `pro` / `business` stored on `users.subscription_tier`. Free users are capped at 5 screenings/day. Batch screening requires `pro`+.
- Tier is read fresh from DB on each screening request (not from JWT cache) to prevent stale tier exploitation.

### Stripe integration

- Payments use Stripe Payment Links (hardcoded URLs in `routes/stripe.js`).
- `POST /api/stripe/webhook` handles `checkout.session.completed` — determines tier from `amount_total` (≥$149 → business, ≥$49 → pro) and updates the user row.
- `POST /api/stripe/confirm-upgrade` is a fallback called from the success redirect; it only upgrades (never downgrades) and prevents session replay across users.

### Blog (SSR + admin API)

- Blog posts are stored in the `blog_posts` table with markdown `content`.
- `GET /blog/:slug` (in `server.js`) reads the post, renders markdown to HTML via `marked`, and injects it into `public/blog-post.html` by replacing `__POST_TITLE__`, `__POST_CONTENT_HTML__`, etc. placeholders.
- `routes/blog.js` provides the admin CRUD API (`GET/POST/PUT/DELETE /api/admin/blog`) protected by `x-admin-secret` header matching `ADMIN_SECRET`. It also exposes the public read API (`GET /api/blog`, `GET /api/blog/:slug`) and auto-pings search engines on publish/update.

### Blog Post Style Guide

All blog posts must follow this format for consistency:

**Structure**

- `# H1` — post title (matches the `title` column, appears once at the top of `content`)
- `## H2` — major section headers
- `### H3` — subsections within a section
- Short paragraphs (2–4 sentences). One idea per paragraph.
- Content flow: Context/hook → Problem → Solution → CTA

**Formatting rules**

- Use `**bold**` for key concepts, regulatory terms, penalties, and warnings
- Use bullet lists for enumerable items (lists of 3+ items); avoid long prose lists
- Use numbered lists only for sequential steps
- Use tables for comparisons (e.g. EAR vs ITAR, CSL list breakdown)
- Use `>` blockquotes for direct quotes from regulators or official sources
- Horizontal rules (`---`) to separate the main content from further reading / footer sections

**Sources**

- **Bias toward official government sources** — BIS, OFAC, DDTC, Census Bureau, State Department, and similar `.gov` authorities are the ground truth for regulatory claims. Prefer citing these directly over secondary sources or other blogs.
- Any claim about what a regulation requires, what a penalty entails, or what a list covers must trace back to an official source.
- Use `>` blockquotes for direct quotes from official sources (regulations, enforcement notices, agency guidance).
- Linking to `.gov` pages is encouraged — it signals authority to both readers and search engines (Google treats compliance as YMYL).

**Tone**

- Authoritative and practical — written for compliance-aware business owners and operators, not lawyers
- No fluff. Every paragraph should deliver specific, actionable information
- Avoid marketing language in the body. The CTA at the end is the only sales moment

**CTA pattern** (end of every post)

```
[Screen your first name free — takes 10 seconds](https://screenshield.dev/signup)
```

Or a variation pointing to `screenshield.dev/signup`. Keep it one line, no surrounding hype.

**Cross-linking** — link to related posts by slug at the bottom under a `---` divider:

```markdown
---

_Related: [Post Title](/blog/slug)_
```

**SEO keyword strategy**

Every post must target a specific primary keyword. The keyword should appear naturally in the H1, at least one H2, the meta description, and the slug — not stuffed, just used where it fits.

*Primary keyword clusters (use one as the post's focus):*

- **denied party screening** — the exact product category; the default anchor term for most posts
- **restricted party screening** — high-volume synonym; currently undertargeted, needs dedicated coverage
- **export compliance screening** — broader term that captures readers earlier in the funnel
- **OFAC screening / sanctions screening** — OFAC is the most recognized list; posts targeting these terms reach a wider audience beyond export-specific searches
- **BIS entity list screening** — high-intent; BIS enforcement is the most common penalty context
- **consolidated screening list (CSL)** — informational; attracts researchers and compliance practitioners
- **ITAR fabrication** — high-traffic cluster (confirmed via site analytics); targets defense article manufacturers and their sub-contractors. The ITAR compliance angle connects naturally to screening: ITAR-regulated fabricators must screen suppliers, sub-contractors, and customers against restricted party lists before sharing technical data or hardware. Posts in this cluster should cover ITAR fabrication compliance obligations and position ScreenShield as the screening tool for defense manufacturers.

*Secondary keywords to weave in naturally wherever relevant:*

- export control compliance, EAR compliance, ITAR compliance
- denied parties, restricted parties, sanctioned parties (use the term most natural to the sentence)
- audit trail, screening record, compliance documentation
- fuzzy name matching, alias screening
- batch screening, automated screening

*Rules:*

- Pick **one primary keyword per post** and write the post around that query. Do not try to target multiple primary keywords in one article.
- Use synonyms and related terms naturally throughout — search engines understand semantic variation. Do not repeat the exact primary keyword more than once per paragraph.
- Never force a keyword into a sentence where it sounds unnatural. If a keyword doesn't fit organically, rephrase the sentence or omit it.
- Avoid **keyword cannibalization**: before writing a new post, check whether an existing post already targets the same primary keyword. If so, either differentiate the angle substantially or update the existing post instead of creating a new one.

*Undertargeted areas as of 2026 — good topics for future posts:*

- "restricted party screening" (no post directly targets this term)
- "OFAC screening" or "sanctions screening" (covered in passing across posts, never as a primary focus)
- "export compliance software" or "denied party screening tool" (commercial-intent; no post targets a buyer evaluating tools)
- Use-case posts: exporters in e-commerce, SaaS companies selling internationally, freight forwarders
- **ITAR fabrication cluster** (receiving significant organic traffic — prioritize):
  - "ITAR fabrication compliance" — what Tier 1/2 defense manufacturers must do to stay compliant
  - "ITAR subcontractor screening" — how prime contractors must screen their supply chain
  - "ITAR technical data sharing" — who you can and can't share controlled technical data with, and how screening fits in

**Adding a new post**

1. Write the content following this style guide
2. Add it to `scripts/seed-blog-posts.js` using the same `{ title, slug, meta_description, published, content }` shape
3. Run the seed script against the target database — it is idempotent and will skip existing slugs

### Database migrations

- `migrate.js` runs on `npm run migrate`. It creates core tables idempotently, then runs files from `migrations/` in filename sort order, tracking applied migrations in `_migrations`.
- To add a migration: create `migrations/{timestamp}_{name}.js` exporting `{ name, up: async (client) => { ... } }`.
- Some tables are also created inline at startup (`blog_posts`, `newsletter_subscribers` in `server.js:ensureBlogTable()`).

### Pool access pattern

The PostgreSQL pool is stored on the Express app instance (`app.set('pool', pool)`) and accessed in routes via `req.app.get('pool')`. Never create a separate pool in routes.

### Page-view analytics

A fire-and-forget middleware in `server.js` inserts into `page_views` on every GET request for non-asset paths. It hashes the IP with SHA-256 before storing. Errors are swallowed silently.

### Deployment

Deployed via GitHub Actions on every push to `main`. The app runs on a **Hetzner CPX11 VPS** (`5.78.215.55`) using Docker Compose. Caddy handles reverse proxy and automatic SSL via Let's Encrypt. PostgreSQL runs as a Docker container on the same VPS.

**Stack on the VPS (`/opt/screenshield/`):**
- `docker-compose.yml` — defines caddy, postgres, and screenshield services
- `.env` — holds `POSTGRES_PASSWORD`, `JWT_SECRET`, and other secrets (never in git)
- `Caddyfile` — Caddy config routing `screenshield.dev` to the app container

**Deploy flow:**
1. Push to `main` triggers the GitHub Actions workflow
2. CI builds the Docker image and pushes it to GHCR (`ghcr.io/ramirolynch6-netizen/screenshield:latest`)
3. CI SSHs into the VPS and runs `docker compose pull screenshield && docker compose up -d screenshield`

**GitHub Actions secrets required:** `JWT_SECRET`, `HETZNER_HOST`, `HETZNER_SSH_KEY`

**SSH into the server:**
```bash
ssh root@5.78.215.55 -i ~/.ssh/hetzner-screenshield
```

**Seeding blog posts (manual — not run in CI):**

After merging a blog automation PR, SSH into the server and run:
```bash
docker exec screenshield-screenshield-1 node scripts/seed-blog-posts.js
```
This seeds new posts into the production database. The script is idempotent and skips existing slugs.

**Adding a new blog post:**
1. Write the content following the style guide below
2. Add it to `scripts/seed-blog-posts.js`
3. Merge to main (triggers deploy)
4. SSH into the server and run the seed command above

**Database migrations:** Migrations run automatically on container startup via `migrate.js`. To add a migration, create `migrations/{timestamp}_{name}.js`. SSL is disabled for container-to-container connections (`?sslmode=disable` in the connection string).
