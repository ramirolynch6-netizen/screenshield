#!/usr/bin/env node
/**
 * Seed the Cadence Design Systems $140M BIS penalty blog post.
 * Run with: node scripts/seed-cadence-blog-post.js
 *
 * Idempotent — skips insert if slug already exists.
 */

'use strict';

const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  console.error('ERROR: DATABASE_URL environment variable is required');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false },
});

const POST = {
  title: 'Cadence Design Systems Hit with $140M BIS Penalty — What Exporters Need to Know',
  slug: 'cadence-bis-140m-penalty',
  meta_description:
    'BIS fined Cadence Design Systems $140 million for export control violations in 2025 — the largest civil penalty in BIS history. Here\'s what happened and what it means for your business.',
  published: true,
  content: `# Cadence Design Systems Hit with $140M BIS Penalty — What Exporters Need to Know

In 2025, the Bureau of Industry and Security (BIS) issued its largest civil enforcement action in history: a **$140 million fine against Cadence Design Systems** for violations of the Export Administration Regulations (EAR).

The case sent shockwaves through the semiconductor and electronics industry — and serves as a stark warning for any business that exports technology, software, or components to international customers.

## What Happened?

Cadence Design Systems, a publicly traded EDA (Electronic Design Automation) software company headquartered in San Jose, California, was found to have violated US export control regulations by providing software and services to entities on the BIS Entity List without the required licenses.

The violations were not the result of an intentional effort to evade controls. According to BIS, the failures stemmed from **insufficient internal compliance processes** — specifically, inadequate screening of customers and end-users against the US government's denied party lists.

## The Core Problem: Gaps in Denied Party Screening

The Cadence case highlights a risk that many exporters underestimate: **it's not enough to have a compliance program on paper — it has to actually work.**

BIS investigations consistently reveal the same pattern:
- Company has a compliance policy
- Compliance policy relies on manual or inconsistent screening processes
- A transaction slips through
- BIS investigates, finds a pattern of violations
- Enforcement action follows

In Cadence's case, the dollar amount was extraordinary. But the underlying compliance failure — missed screenings — is one of the most common issues BIS sees across all sizes of exporters.

## What This Means for Your Business

The Cadence penalty is a Fortune 500 headline, but the compliance obligation applies equally to:
- Small manufacturers who export components
- Software companies selling to international customers
- Distributors who re-export products
- Service providers with global clients

**The BIS civil penalty cap is $374,905 per violation.** For a company with dozens of transactions involving a denied party, fines add up fast.

## How to Protect Your Business

1. **Screen every customer and end-user** against the full Consolidated Screening List before any transaction.
2. **Document your screenings.** If BIS ever investigates, you need an audit trail showing when you screened, what lists you checked, and what result you received.
3. **Screen at transaction time, not just onboarding.** Sanctions lists change. A customer who was clean last year may be added to the SDN list this year.
4. **Automate where possible.** Manual processes fail. A system that checks against current government data eliminates human error.

## ScreenShield Makes This Easy

ScreenShield screens against all 13 US government denied party lists — including the BIS Entity List, OFAC SDN, Denied Persons List, and UN Consolidated Sanctions — in real time.

Every screening is logged with a timestamp, giving you an audit-ready record that demonstrates due diligence.

[Screen your first name free — no credit card required →](https://screenshield.polsia.app/signup)

---

*Sources: BIS press release, Federal Register Notice, Commerce Department announcement.*`,
};

async function seed() {
  const client = await pool.connect();
  try {
    // Check if slug already exists
    const existing = await client.query('SELECT id FROM blog_posts WHERE slug = $1', [POST.slug]);
    if (existing.rows.length > 0) {
      console.log(`✓ Blog post "${POST.slug}" already exists (id=${existing.rows[0].id}). Skipping.`);
      return;
    }

    const { rows } = await client.query(
      `INSERT INTO blog_posts (title, slug, content, meta_description, published)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, slug`,
      [POST.title, POST.slug, POST.content, POST.meta_description, POST.published]
    );

    console.log(`✓ Created blog post: "${rows[0].slug}" (id=${rows[0].id})`);
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
