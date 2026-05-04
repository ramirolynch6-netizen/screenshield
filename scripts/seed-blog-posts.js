#!/usr/bin/env node
/**
 * Seed blog posts.
 * Run with: node scripts/seed-blog-posts.js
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

const POSTS = [
  {
    title: 'How Cadence Paid $140M for Denied Party Screening Failures — And What SMBs Can Learn',
    slug: 'cadence-140m-bis-penalty-denied-party-screening',
    meta_description: 'Cadence Design Systems paid over $140M in combined BIS and DOJ penalties for denied party screening failures. Here\'s what happened and what small businesses can learn.',
    published: true,
    content: `# How Cadence Paid $140M for Denied Party Screening Failures — And What SMBs Can Learn

In 2025, the Bureau of Industry and Security (BIS) and the Department of Justice (DOJ) levied a combined $140+ million penalty against Cadence Design Systems — one of the largest export control enforcement actions in U.S. history. The root cause wasn't a rogue employee or a deliberate sanctions-busting scheme. It was a systematic failure of denied party screening.

If you think this only happens to Fortune 500 companies, keep reading.

## What Happened: The Cadence Case

Cadence Design Systems is a leading U.S. developer of Electronic Design Automation (EDA) software — the tools chipmakers use to design semiconductors. Between September 2015 and early 2021, Cadence committed 56 violations of the Export Administration Regulations (EAR).

Here's what went wrong:

**They exported to a front company for a blacklisted Chinese military university.** The National University of Defense Technology (NUDT) had been on BIS's Entity List — the export blacklist — since 2015. Rather than deal with Cadence directly, NUDT operated through an alias: Central South CAD Center (CSCC). Cadence shipped $45.3 million worth of EDA hardware, software, and semiconductor design technology to CSCC, knowing — or having clear reason to know — that NUDT was the real end-user.

**They kept shipping after internal warnings.** Internal Cadence communications showed that some employees knew CSCC was a front for NUDT. They exported anyway. Cadence also continued transfers to Phytium Technology, another Entity List company, until early 2021 — stopping only after an internal compliance review flagged the problem.

**The penalty:** BIS imposed a $95 million civil penalty. The DOJ followed with a criminal settlement totaling nearly $118 million, including $45 million in forfeitures. Total combined exposure: over $140 million. Mandatory compliance audits and enhanced oversight were also imposed.

> "Cadence China employees installed EDA hardware on NUDT's campus … NUDT personnel downloaded EDA software and IP technology from Cadence's download portals while Cadence and Cadence China, through its employees, had knowledge that NUDT had been added to the Entity List." — U.S. Department of Justice

## Why This Matters Beyond Big Tech

It's tempting to dismiss this as a large-company problem. Cadence had $550 million in China revenue in fiscal 2024. The violations involved sophisticated controlled technology — specialized semiconductor design software, ECCNs for semiconductors, EAR99 items.

But the underlying compliance failure is entirely ordinary: screening didn't catch a restricted party, and the business kept shipping.

That failure happens at companies of every size.

The U.S. Consolidated Screening List (CSL) contains over 25,000 entries across seven government-maintained lists:

- Specially Designated Nationals (SDN) — OFAC's list of sanctioned individuals and entities
- Entity List — BIS's blacklist of foreign parties requiring export licenses
- Denied Persons List (DPL) — companies and individuals denied U.S. export privileges
- Unverified List (UVL) — parties BIS couldn't verify in end-use checks
- Military End-User (MEU) List — parties subject to enhanced controls for military end-use
- Debarred Parties — State Department's ITAR debarment list
- Non-SDN Menus — Treasury's targeted sanctions lists

Any business that exports goods, shares technology, provides services, or processes international transactions is operating in this environment — whether they know it or not.

## What the Regulations Actually Require

U.S. export control law doesn't require intent to violate — it requires reasonable care.

Under the EAR, businesses have an affirmative duty to check whether parties in a transaction appear on a restricted list. Ignorance is not a defense. The standard is whether you "knew or had reason to know" — which means red flags you saw and ignored count just as much as confirmed knowledge.

As of January 2025, the maximum administrative penalty is $374,474 per violation or twice the transaction value, whichever is greater. Criminal violations carry up to $1 million per violation and 20 years in prison.

Key obligations for U.S. businesses include:

**Screen before every transaction** — not just at onboarding. Lists change. NUDT was added to the Entity List in 2015; Cadence's violations started immediately after.

**Screen all parties** — not just your direct customer. End-users, intermediaries, freight forwarders, and beneficial owners all need to be checked.

**Maintain an audit trail** — BIS and OFAC expect documented evidence that screening occurred, who ran it, what was found, and what action was taken.

**Act on red flags** — a customer operating through an alias, unusually vague end-use representations, or a delivery address that doesn't match the stated business are all red flags that must be investigated.

BIS updated its Administrative Enforcement Guidelines in 2024 to explicitly link penalties to transaction value and the circumstances of each violation. Cooperation and compliance program quality directly affect outcomes — Cadence's cooperation reduced its penalty, but it didn't eliminate $140M in liability.

## The SMB Risk Is Real

Small and mid-size businesses face the same legal framework as Cadence — with far fewer resources to absorb the consequences.

Consider common SMB scenarios:

- A manufacturer sells industrial equipment to a distributor in the UAE. The distributor's beneficial owner is on the SDN list.
- A software company offers trial downloads to international users. A user from a sanctioned country downloads without triggering any alert.
- A professional services firm engages a subcontractor overseas. The subcontractor is on the Unverified List.
- An e-commerce business ships products internationally without knowing that one product's ECCN requires a license for specific destinations.

None of these businesses set out to violate export controls. All of them could face BIS or OFAC enforcement if they haven't built denied party screening into their workflows.

The Cadence case is useful precisely because the failure mechanism was so simple: the entity was on a list, and the company shipped anyway. Automated screening against the current CSL would have flagged NUDT — or CSCC — before the first shipment.

## What Good Denied Party Screening Looks Like

Effective denied party screening isn't complicated. It requires three things:

**1. Comprehensive list coverage.** Screen against all relevant government lists — not just OFAC's SDN list, which many businesses know, but also BIS's Entity List, Denied Persons List, Unverified List, and the other CSL components. The Cadence violations centered on the Entity List — a list many SMBs don't screen against at all.

**2. Fuzzy matching.** Restricted parties use aliases, alternate spellings, and transliterations. "Central South CAD Center" and "NUDT" don't match on a literal string search. Effective screening uses fuzzy name matching to surface close matches for human review — exactly the kind of check that would have caught the CSCC alias.

**3. An audit trail.** Every screen — clean or flagged — should be logged with a timestamp, the party screened, the lists checked, and the result. This documentation is your first line of defense in an enforcement inquiry.

BIS's new guidance for financial institutions, published in October 2024, calls out real-time screening as a best practice. The same logic applies to exporters: screening at transaction time, not just at onboarding, is what catches the NUDT problem before it becomes a $140M problem.

## The Bottom Line

Cadence's $140M penalty is a landmark BIS enforcement action — but the compliance failure at its core is not exotic. They exported to parties on a U.S. government blacklist without adequate controls to stop it.

Every business that operates internationally faces some version of this risk. The lists are long. They update frequently. And the penalties for getting it wrong are severe, regardless of whether you're a $3 billion EDA company or a $3 million manufacturer.

Denied party screening doesn't require a compliance department or an enterprise software budget. It requires checking your counterparties against the right lists — every time — and keeping a record that you did.

ScreenShield provides denied party screening against the full U.S. Consolidated Screening List — including BIS's Entity List, Denied Persons List, and OFAC's SDN list. Screen a name in seconds and download your audit trail. [Try it free at screenshield.dev](https://screenshield.dev/signup).`,
  },
  {
    title: 'How to Screen Your Vendor List for Export Compliance: A Step-by-Step Guide',
    slug: 'how-to-screen-vendor-list-export-compliance',
    meta_description: 'A practical step-by-step guide to building a vendor screening checklist for U.S. export compliance — covering EAR, OFAC, and the full Consolidated Screening List.',
    published: true,
    content: `# How to Screen Your Vendor List for Export Compliance: A Step-by-Step Guide

If you export goods, software, or technology from the United States, screening your vendors against government restricted party lists isn't optional. It's the law.

The Export Administration Regulations (EAR) and the Office of Foreign Assets Control (OFAC) sanctions programs require every exporter — regardless of size — to verify that their business partners don't appear on federal denied party lists before completing a transaction. Fail to do this, and you're looking at civil penalties up to $330,000 per violation, criminal prosecution, and the potential loss of your export privileges entirely.

We've covered what happens when screening fails — a $140 million penalty that started with missed entity list matches. This post focuses on the practical side: how to actually build a vendor screening checklist that keeps your business compliant.

## Why Every Exporter Must Screen Vendors

The U.S. government maintains multiple restricted party lists across several agencies:

- **Bureau of Industry and Security (BIS):** Entity List, Denied Persons List, Unverified List, Military End-User List
- **Office of Foreign Assets Control (OFAC):** Specially Designated Nationals (SDN) List, Sectoral Sanctions Identifications List
- **Department of State:** Debarred Parties List, Nonproliferation Sanctions
- **Department of Commerce:** Consolidated Screening List (aggregates 12+ lists)

These lists are updated frequently — sometimes weekly — and contain over 25,000 entries combined. Exporting to, or transacting with, any party on these lists without a specific license is a violation of federal law.

The legal obligation falls on you, the exporter. "I didn't know" is not a defense. The standard is "knew or should have known," which means if a reasonable screening process would have caught the match, you're liable.

## How Most SMBs Screen Vendors Today

Let's be honest about the current state of denied party screening at most small and mid-size exporters.

The typical process looks something like this:

1. An employee opens the Consolidated Screening List search tool on trade.gov
2. They type in the vendor's name
3. They check the results — if nothing comes back, the vendor is "cleared"
4. They might note this in a spreadsheet or email thread
5. They move on and never re-screen that vendor again

This approach has several critical gaps. The government search tool only does exact or near-exact name matching. If your vendor's name is transliterated differently, uses an abbreviation, or has a common alternate spelling, the tool may not flag it. There's no audit trail beyond whatever the employee remembers to document. And once a vendor is "cleared," most companies never check again — even though the lists are updated constantly.

## What a Proper Vendor Screening Process Looks Like

A compliant denied party screening process needs to cover five key steps. Here's a vendor screening checklist you can implement today:

### Step 1: Screen Before Every Transaction

Every new vendor, customer, freight forwarder, end-user, and intermediary must be screened before you engage with them. This includes:

- New vendor onboarding
- New purchase orders or contracts
- Shipping and logistics partners
- Any party named in the transaction chain

Don't limit screening to the direct buyer. EAR and OFAC violations apply to any party in the transaction, including banks, freight forwarders, and ultimate end-users.

### Step 2: Screen Against All Relevant Lists

Don't rely on a single list. A proper screening covers the full Consolidated Screening List, which includes 12+ federal restricted party lists. At minimum, you should be checking:

- OFAC SDN List (sanctions)
- BIS Entity List (export restrictions)
- BIS Denied Persons List (export privilege denials)
- BIS Unverified List (end-use verification concerns)
- State Department Debarred Parties
- BIS Military End-User List

Each list serves a different purpose and carries different legal implications. Missing even one can result in a violation.

### Step 3: Use Fuzzy Name Matching

Exact name matching is not sufficient. Names can appear in different formats across different lists and documents:

- "Mohammad" vs. "Mohammed" vs. "Muhammad"
- "Ltd." vs. "Limited" vs. no suffix
- Chinese company names with multiple romanization variants
- Abbreviations, acronyms, and trading names

Your screening process needs to account for these variations. The government's own guidance recommends using fuzzy matching algorithms that can catch partial and phonetic matches — not just exact string comparisons.

### Step 4: Document Everything

Every screening must produce a record that includes:

- Who was screened (full name, aliases, country)
- When the screening was performed (date and time)
- What lists were checked
- What the result was (clear, flagged, or matched)
- Who performed the screening
- What action was taken if there was a potential match

This audit trail is your proof of compliance. If BIS or OFAC investigates your export activity, the first thing they'll ask for is your screening records. Retain these records for at least five years — that's the standard EAR record-keeping requirement under 15 CFR § 762.

### Step 5: Re-Screen Regularly

Vendor screening is not a one-time event. The restricted party lists change frequently, and a vendor that was clear six months ago might be listed today.

Best practices for rescreening:

- Re-screen before every new transaction with an existing vendor
- Run periodic batch screens of your entire vendor database (monthly at minimum)
- Monitor list updates and cross-reference against your active vendors
- Re-screen whenever you receive a "red flag"

## Common Mistakes That Lead to Violations

- **Relying on exact name matches only.** Partial matches, transliteration variants, and aliases account for a significant portion of missed hits.
- **Not screening all transaction parties.** Many companies screen the buyer but ignore freight forwarders, banks, and end-users.
- **Screening once and never again.** Lists are updated frequently. A vendor cleared in January might be added to the Entity List in March.
- **No audit trail.** Even if you screened correctly, you can't prove it without records.
- **Ignoring "close match" results.** Every potential match should be reviewed and documented — even if ultimately cleared.

## Automate the Process

The manual approach — government website, spreadsheets, email threads — creates gaps that lead to violations. This is exactly why we built ScreenShield.

ScreenShield screens vendor names against the full U.S. Consolidated Screening List — all 25,400+ entries — with fuzzy matching that catches name variations manual searches miss. Every screening is logged automatically with a full audit trail: timestamp, entity screened, lists checked, and results.

[Screen your first vendor free at screenshield.dev](https://screenshield.dev/signup)`,
  },
  {
    title: 'ITAR Compliance for Small Manufacturers — What You Need to Know',
    slug: 'itar-compliance-small-manufacturers',
    meta_description: 'ITAR applies to small manufacturers even if you never export directly. Here\'s what ITAR requires, the three compliance steps most shops miss, and how to stay compliant.',
    published: true,
    content: `# ITAR Compliance for Small Manufacturers — What You Need to Know

If your shop makes parts that could end up in a missile, a fighter jet, or a satellite — even as a Tier 3 subcontractor — you are subject to the International Traffic in Arms Regulations. Most small manufacturers assume ITAR is someone else's problem. That assumption has cost companies hundreds of thousands of dollars in fines.

This guide covers what ITAR actually requires of small and mid-size manufacturers, the three compliance steps most shops miss, and how to stay compliant without spending a fortune on enterprise software.

## What Is ITAR and Who Does It Apply To?

ITAR is a set of U.S. federal regulations administered by the State Department's Directorate of Defense Trade Controls (DDTC). It controls the export, re-export, and transfer of defense articles, defense services, and related technical data listed on the United States Munitions List (USML).

Here's the critical point most small manufacturers miss: **ITAR applies to you even if you never export anything yourself.**

If you manufacture a component that gets integrated into an ITAR-controlled end item — a guidance system, an armored vehicle, a military aircraft — your part and your technical data fall under ITAR. That applies whether you're a 10-person machine shop in Ohio or a 50-person electronics manufacturer in Texas.

The USML covers 21 categories, including firearms and ammunition, military aircraft, military vehicles, spacecraft and launch vehicles, explosives, naval vessels, and more. If your product touches any of these categories, you need to know the rules.

## The 3 ITAR Compliance Requirements Small Manufacturers Miss

### 1. DDTC Registration

Any U.S. company that manufactures, exports, or brokers defense articles must register with the DDTC. Registration is required even if you have not exported anything yet. The annual fee is $2,750.

Many small shops skip this step because they believe ITAR only applies to companies that physically ship product overseas. Wrong. Sharing technical data — a CAD file, a spec sheet, a process document — with a foreign national employee or contractor also counts as an export under ITAR, even if that person is sitting in your facility in the United States. This is called a **"deemed export."**

### 2. Export Licenses and Exemptions

Before you transfer any ITAR-controlled item or technical data to a foreign person or entity, you generally need an export license from the DDTC — or a valid exemption.

Common exemptions include the Canadian exemption (for certain transfers to Canadian government end users) and exemptions for items returned for repair. But exemptions have specific conditions that must be met. Using the wrong exemption, or failing to document that you qualified for one, is itself a violation.

Small manufacturers often assume that because their customer handles the export paperwork, they have no responsibility. Under ITAR, you are jointly responsible. If your customer misclassifies an item or uses an improper exemption, you can be held liable too.

### 3. Denied Party Screening for ITAR

Before you sell to, work with, or share controlled technical data with any person or organization, you are required to screen them against the U.S. government's denied and restricted party lists.

For ITAR compliance, that means checking the State Department's Debarred Parties List — plus cross-referencing with the Commerce Department's Entity List, Treasury's SDN list, and other restricted party databases.

Denied party screening is not a one-time check. It should happen:

- Before onboarding a new customer or vendor
- Before accepting a new purchase order
- Before transferring any technical data
- Periodically against your existing customer and vendor base

## A Real Enforcement Example

Small companies are not immune from ITAR enforcement. The DDTC has assessed civil penalties against businesses of all sizes.

One instructive case: a U.S. manufacturer exported defense articles without the required licenses on multiple occasions over several years. The company was not a large defense prime — it was a mid-size supplier that grew into ITAR-controlled work without building proper compliance infrastructure. The settlement included a multi-million dollar fine, a consent agreement requiring third-party audits, and a mandatory compliance officer hire.

The lesson: enforcement does not scale down proportionally for small businesses. A violation by a 20-person shop can still result in a penalty that threatens the entire company.

## How to Build a Lean ITAR Compliance Program

You do not need a 10-person compliance department. You need a system that covers the basics consistently.

**Step 1: Classify your products and technical data.** Determine which of your products and data fall under the USML. If you're unsure, request a commodity jurisdiction determination from the DDTC.

**Step 2: Register with the DDTC.** If you manufacture or export defense articles, register. Do not wait until you have a contract that requires it.

**Step 3: Build an export license process.** For every transaction involving ITAR-controlled items or data, document whether you have a license or a valid exemption. Keep records for at least five years.

**Step 4: Implement denied party screening.** A screening tool checks a name against all relevant U.S. government lists in under a second. There is no excuse for skipping it in 2026.

**Step 5: Train your team.** ITAR violations often happen because an employee did not know the rules. Training documentation is also evidence of good-faith compliance, which matters in enforcement proceedings.

**Step 6: Maintain records.** The DDTC requires records of all export licenses, exemptions, and related transactions for five years.

## The Fastest Win

Of the six steps above, denied party screening for ITAR is the one small manufacturers can implement immediately — no enterprise contract, no IT project.

ScreenShield screens names against the U.S. Consolidated Screening List — which includes the State Department's Debarred Parties List, the Commerce Entity List, Treasury's SDN list, and more — in under a second. Every search is logged with a timestamp, giving you an audit-ready record automatically.

[Screen your first name free — takes 10 seconds](https://screenshield.dev/signup)

---

*ITAR is one of two major U.S. export control regimes. For a side-by-side breakdown of EAR vs ITAR — including which regime applies to your products — see: [EAR vs ITAR — Which Export Regulations Apply to Your Business?](/blog/ear-vs-itar)*`,
  },
  {
    title: 'EAR vs ITAR — Which Export Regulations Apply to Your Business?',
    slug: 'ear-vs-itar',
    meta_description: 'EAR or ITAR? This guide explains the difference, how to classify your products, and what both regimes require — including denied party screening obligations.',
    published: true,
    content: `# EAR vs ITAR — Which Export Regulations Apply to Your Business?

## The Fast Answer

**EAR (Export Administration Regulations)** governs commercial and dual-use items. Managed by the Bureau of Industry and Security (BIS), part of the Commerce Department. Think electronics, software, machinery, chemicals with potential military applications.

**ITAR (International Traffic in Arms Regulations)** governs defense and military articles. Managed by the Directorate of Defense Trade Controls (DDTC), part of the State Department. Think weapons, military vehicles, satellite components, and anything specifically designed for a defense platform.

The two regimes are mutually exclusive — your product falls under one or the other. If your product or technology appears on the U.S. Munitions List (USML), it is ITAR. Everything else is subject to EAR.

Getting this wrong is how companies end up paying eight-figure penalties. Let's make sure you know which applies.

## How to Determine Which Regime Applies

### Step 1: Check if ITAR applies first

ITAR has no "de minimis" threshold. If an article, component, or piece of technical data was designed for a defense application, ITAR applies regardless of its commercial value or end user.

Ask yourself:

- Does the item appear in the USML Categories I–XXI?
- Was it developed under a U.S. defense contract, DoD grant, or DARPA program?
- Is it specifically designed for a military platform — submarine, fighter jet, radar system?

If yes to any of these, treat it as ITAR-controlled until you receive a formal commodity jurisdiction (CJ) determination from DDTC.

One critical nuance: sharing ITAR-controlled technical data with a foreign national — even on U.S. soil — constitutes a **deemed export** that requires State Department authorization.

### Step 2: Classify under EAR if ITAR does not apply

If ITAR does not apply, your item is subject to EAR. The next question is: what ECCN (Export Control Classification Number) does your product carry?

ECCNs are five-character alphanumeric codes organized by category. You find your ECCN by matching your item's technical specifications against the Commerce Control List (CCL) at 15 C.F.R. Part 774.

If your item is not listed on the CCL, it defaults to **EAR99** — the lowest-sensitivity category. EAR99 items generally don't require an export license, but they're still subject to denied party screening. "EAR99" does not mean "unregulated."

## EAR vs ITAR at a Glance

| | EAR | ITAR |
|---|---|---|
| **Governing body** | BIS (Commerce Dept.) | DDTC (State Dept.) |
| **Item types** | Commercial, dual-use goods | Defense articles and services |
| **Classification system** | ECCN | USML Categories (I–XXI) |
| **Registration required** | No | Yes — mandatory for all manufacturers |
| **Civil penalties** | Up to $364,992/violation | Up to $1.3M/violation |
| **Criminal penalties** | Up to 20 years + $1M/violation | Up to 20 years + $1M/violation |

One difference worth highlighting: ITAR requires exporters to register with DDTC before making any exports. Failure to register is itself a violation, separate from whether any exports occurred. EAR has no blanket registration requirement.

## What Happens When You Get It Wrong

### EAR enforcement: Cadence Design Systems — $140M

In 2023, BIS finalized a $140 million settlement with Cadence Design Systems after the company exported integrated circuits and software to Huawei entities without the required licenses. The violations continued for years despite Cadence having an internal compliance team.

The lesson: a compliance program that doesn't keep pace with regulatory changes is worse than nothing — it creates false confidence.

### ITAR enforcement: L3 Technologies — $1.8M

In 2020, DDTC assessed L3 Technologies $1.8 million in civil penalties for exporting defense-related technical data to foreign nationals without required authorizations and failing to maintain proper records. The violations included items the company had misclassified as EAR-controlled when they were, in fact, ITAR-controlled.

The lesson: misclassifying an ITAR item as EAR is not a technicality — it is a federal violation.

## The Requirement Both Regimes Share: Denied Party Screening

Here is where EAR and ITAR converge: **both require you to screen every customer, vendor, and partner against denied party lists before every transaction.**

Under EAR, the key lists are:

- BIS Entity List
- BIS Denied Persons List (DPL)
- Unverified List (UVL)
- Military End User (MEU) List
- OFAC SDN List

Under ITAR, the primary list is:

- DDTC Debarred Parties (22 C.F.R. Part 127)
- Plus OFAC, which cuts across both regimes

The practical problem: these lists update constantly. A vendor you screened at onboarding may be added to a restricted list before your next shipment. Checking once is not compliance — it is a false sense of security.

## The Right Approach

Whether your products fall under EAR or ITAR:

1. **Classify your products** — ECCN or USML category, documented in writing
2. **Screen every counterparty** — customers, vendors, freight forwarders, end users
3. **Re-screen on every transaction** — not just at onboarding
4. **Document everything** — screening results with timestamps are your audit trail

ScreenShield screens against the full U.S. Consolidated Screening List — covering BIS Entity List, Denied Persons List, Unverified List, MEU List, OFAC SDN, and more — in under a second.

[Screen your first name free — takes 10 seconds](https://screenshield.dev/signup)

---

**Further Reading**
- [How Cadence Paid $140M for Denied Party Screening Failures](/blog/cadence-140m-bis-penalty-denied-party-screening)
- [ITAR Compliance for Small Manufacturers — What You Need to Know](/blog/itar-compliance-small-manufacturers)
- [How to Screen Your Vendor List for Export Compliance](/blog/how-to-screen-vendor-list-export-compliance)
- [How to Screen Against the US Consolidated Screening List (CSL)](/blog/how-to-screen-consolidated-screening-list)`,
  },
  {
    title: 'How to Screen Against the US Consolidated Screening List (CSL)',
    slug: 'how-to-screen-consolidated-screening-list',
    meta_description: 'A complete guide to screening against the U.S. Consolidated Screening List — what it is, who needs to screen, how manual screening fails, and how automated tools work.',
    published: true,
    content: `# How to Screen Against the US Consolidated Screening List (CSL)

## The Short Answer

The Consolidated Screening List (CSL) is the government's master database of restricted parties. It aggregates 14 federal screening lists into a single search tool maintained by the Bureau of Industry and Security (BIS). Before you export anything from the United States, you are legally required to screen every counterparty against it. Not "good to do" — required.

This guide explains what the CSL is, who needs to screen against it, how manual screening works, why it's error-prone, and how to do it correctly.

## What Is the Consolidated Screening List?

The CSL is maintained by BIS at the Department of Commerce. It pulls together restricted party lists from 14 federal agencies into one searchable database.

| List | Agency | What it covers |
|---|---|---|
| Specially Designated Nationals (SDN) | OFAC/Treasury | Sanctioned individuals and entities |
| Entity List | BIS | Parties requiring a license for specific exports |
| Denied Persons List (DPL) | BIS | Individuals/entities denied export privileges |
| Unverified List (UVL) | BIS | Parties BIS could not verify for end-use checks |
| Military End User (MEU) List | BIS | Chinese and Russian military-linked entities |
| Sectoral Sanctions Identifications (SSI) | OFAC | Russian financial/energy/defense sectors |
| Debarred Parties List | State/DDTC | Parties convicted of ITAR violations |
| Nonproliferation Sanctions | State | Entities involved in WMD proliferation |

The CSL contains 25,400+ entries as of 2026. It's updated frequently — new parties are added weekly, sometimes daily.

## Who Needs to Screen Against the CSL?

Any U.S. person or entity involved in an export transaction has screening obligations. This includes:

- Exporters and re-exporters shipping goods, software, or technology from the U.S.
- Manufacturers producing controlled items subject to EAR or ITAR
- Freight forwarders and customs brokers handling export documentation
- Financial institutions processing letters of credit or trade finance for exports

The standard under EAR and OFAC regulations: you are expected to screen every counterparty before every transaction. "We didn't know" is not a defense. Regulators use a "knew or should have known" standard.

## How to Screen Against the CSL: The Manual Approach

The government provides a free search tool at trade.gov/consolidated-screening-list. You type a name, hit search, and get back any matches.

The manual approach works for one-off checks. For a single customer query, the government tool is adequate.

**The core limitation:** the government search tool uses exact or near-exact string matching. If your counterparty's name appears in a slightly different format on the CSL, you may not get a match.

## Common CSL Screening Mistakes

### 1. Relying on exact name matches only

Names on restricted party lists may appear in multiple formats:

- Transliteration differences ("Zhang Wei" vs "Zhang Wei (張偉)")
- Suffix variations ("Corp" vs "Corporation" vs no suffix)
- Abbreviated company names

An exact-match search misses real risks. If you only search "Huawei," you might catch the obvious entry. But a subsidiary listed differently might not appear.

### 2. Checking only one or two lists

A counterparty might appear on the BIS Entity List while being clear on OFAC's SDN list. Many companies check OFAC and stop there — missing BIS restrictions entirely.

### 3. Ignoring aliases and operating names

Entities on restricted lists often appear under their formal name, their trading name, or a foreign-language transliteration. A single-format search misses these variants.

### 4. Not screening transaction intermediaries

Screening your direct customer is not enough. Freight forwarders, banks handling payment, and end-users all count as parties to the transaction.

### 5. Screening once and never rescreening

The CSL updates constantly. A vendor who was clear six months ago might be added to the Entity List today.

## How Automated CSL Screening Works

Automated screening tools address the gaps in manual searches by using:

**Fuzzy name matching** — Algorithms that find similar names, not just exact matches. They account for spelling variations, transliterations, abbreviations, and phonetic matches.

**Batch processing** — Upload your entire customer or vendor list as a CSV. The tool screens all names at once — doing this manually on trade.gov would take days.

**Audit trail generation** — Every automated search produces a timestamped record with the entity screened, lists checked, and result.

**Alias resolution** — Some tools maintain expanded name variant databases, generating multiple search variants for each name to catch transliterations and operating names automatically.

## Step-by-Step: Screen Your First Counterparty with ScreenShield

**Step 1:** Go to screenshield.dev and enter a name. For a company, include the country — "Huawei, China" gives better results than "Huawei" alone.

**Step 2:** Review the results. ScreenShield returns matches ranked by confidence score.

**Step 3:** If a match appears, stop and investigate. Do not proceed with the transaction until the match is resolved.

**Step 4:** Document the result. ScreenShield logs every search automatically with a timestamp, entity screened, and result.

**Step 5:** Schedule rescreening. For active vendors or customers, set a rescreening schedule.

## The Risk of Getting This Wrong

Cadence Design Systems paid $140 million to BIS for exporting controlled integrated circuits to Huawei — a company on multiple restricted lists. Cadence had a compliance team. The violations persisted for years anyway.

Civil penalties under EAR reach $364,992 per violation. Criminal penalties — for willful violations — can include 20 years in prison and $1 million per violation. Regulators count every shipment as a separate violation.

## Start Screening Correctly

The CSL is not optional compliance theater. It's the federal government's record of who you cannot do business with — and "I didn't check" is never a valid excuse.

ScreenShield screens against the full Consolidated Screening List with fuzzy matching, batch processing, and timestamped audit logs.

[Screen your first counterparty free at screenshield.dev](https://screenshield.dev/signup)`,
  },
  {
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

[Screen your first name free — no credit card required →](https://screenshield.dev/signup)

---

*Sources: BIS press release, Federal Register Notice, Commerce Department announcement.*`,
  },
  {
    title: "Solventum's $1.6M BIS Settlement: What EAR99 Exporters Must Know About Entity List Screening",
    slug: 'solventum-16m-bis-settlement-ear99-entity-list',
    meta_description: "Solventum paid $1.6M to BIS for shipping EAR99 membrane contactors to SMIC South and NSI — both on the Entity List. Here's what went wrong and what every exporter must learn.",
    published: true,
    content: `# Solventum's $1.6M BIS Settlement: What EAR99 Exporters Must Know About Entity List Screening

In March 2026, the Bureau of Industry and Security (BIS) settled with Solventum Corporation — a global medical products company spun off from 3M — for **$1.6 million**. The violations involved a product classified as **EAR99**: the lowest possible export control classification, requiring no license for most destinations. The problem wasn't the classification. It was who received the shipment.

This case is a direct warning for any company that exports commercial or industrial goods and assumes EAR99 means no compliance exposure.

## What Happened

Solventum manufactures Liqui-Cel Membrane Contactors — fluid processing components used in semiconductor fabrication to control dissolved gas in liquid streams. The contactors are classified **EAR99**, meaning they carry no Export Control Classification Number and are generally exportable without a license.

BIS charged Solventum with two separate violations of **15 C.F.R. § 764.2(b)** — causing, aiding, or abetting exports to parties on the **Entity List** without the required authorization.

### Charge 1: SMIC South (2023–2024)

Between December 28, 2023, and January 5, 2024, Solventum transferred **87 Contactors** valued at approximately **$931,355** destined for Semiconductor Manufacturing South China Corporation ("SMIC South") — a party on the Entity List.

The transaction was routed through a Hong Kong-based intermediary as the Foreign Principal Party in Interest, with a U.S. freight forwarder handling export. Solventum was listed as the U.S. Principal Party in Interest on the Electronic Export Information filing. SMIC South was listed as the Ultimate Consignee.

**Solventum knew.** Its own sales personnel had generated an internal order form in November 2022 with "Shanghai SMSC Project" in the end user name field — and the January 2023 purchase order from the Hong Kong intermediary contained "SMSC" (an alias for SMIC South) in the item description field. Both Solventum and the intermediary acknowledged that 87 of the ordered Contactors were intended for SMIC South.

BIS had **partially suspended Solventum's export licenses** as they pertained to SMIC South on November 16, 2023. Solventum's compliance team conducted an internal review and halted pending SMIC South shipments — but failed to connect the January 2023 Purchase Order to SMIC South. Solventum never applied for a new license covering that transaction.

The 70 Contactors already transferred to the freight forwarder were exported to China on or about January 9, 2024. The remaining 17 were transferred on January 5, 2024. BIS contacted Solventum on January 8 — after 70 units had already left the country. Solventum then stopped the remaining 23 Contactors still in the U.S. from shipping.

### Charge 2: NSI (2021)

On or about January 1, 2021, Solventum aided in the export of **9 Contactors** valued at approximately **$90,893** to Ningbo Semiconductor International Corporation ("NSI"), also a party on the Entity List.

Solventum had received a purchase order from a China-based intermediary in November 2020 for 30 Contactors, with 9 of them earmarked for NSI. Solventum's own internal order form listed NSI in the "end user name" field. **NSI was added to the Entity List on December 18, 2020** — before Solventum transferred the items. Solventum did not apply for a BIS license and transferred the Contactors to the freight forwarder on January 1, 2021.

## What the Law Requires

Under **§ 744.11** of the EAR, a license is required to export, reexport, or transfer any item subject to the EAR — regardless of classification — when a party on the Entity List is a party to the transaction. EAR99 provides no exemption.

**§ 748.5(c)–(f)** defines "party to the transaction" broadly: it includes the purchaser, intermediate consignee, ultimate consignee, and end user. Routing a transaction through an intermediary does not remove the obligation to identify and screen the ultimate destination.

As the **U.S. Principal Party in Interest**, Solventum was responsible for compliance with the EAR even when the export was structured as a routed transaction. Delegating logistics to a freight forwarder does not transfer legal liability.

## Five Lessons From This Enforcement Action

### 1. EAR99 does not mean "no screening required"

The most dangerous misconception in export compliance is that EAR99 items require no due diligence. **EAR99 only eliminates the license requirement based on the item's classification.** If any party to the transaction — buyer, intermediary, freight forwarder, end user, or beneficial owner — appears on the Entity List, a license is required regardless of what you're shipping.

Solventum's Contactors had no ECCN. They still cost the company $1.6 million.

### 2. The end user field in your own systems is a red flag detector

Both violations involved internal order forms that named the Entity Listed party in the **"end user name" field**. In the SMIC South case, the purchase order itself contained the entity's alias in the item description. These red flags were present in Solventum's own documents before either shipment left the United States.

A compliance program that screens counterparty names at order intake — including names entered in end user, consignee, and item description fields — would have triggered a review before these transactions progressed.

### 3. License suspension must trigger an audit of all in-flight transactions

When BIS partially suspended Solventum's SMIC South licenses in November 2023, Solventum's compliance team ran a review. The review failed to connect the January 2023 Purchase Order — placed eleven months earlier by an intermediary using an alias — to SMIC South.

When export licenses are suspended, revoked, or expire, the correct response is to audit every pending order and in-transit shipment for potential linkage to the affected party. Screening only new orders is insufficient.

### 4. Routed export transactions don't transfer compliance responsibility

Both violations involved transactions structured to route goods through intermediaries. In both cases, Solventum remained the USPPI and remained legally responsible for the EAR compliance of the transaction. The EAR explicitly states that delegating export functions does not relieve the USPPI of responsibility.

If you are selling goods that will ultimately be exported from the United States — even if a third party handles the paperwork — you are responsible for knowing who the ultimate consignee is.

### 5. Cooperation and self-disclosure matter, but don't eliminate liability

The settlement agreement notes that Solventum **assisted BIS's investigation** and stopped the 23 remaining Contactors from shipping once BIS contacted them. The settlement also references a **Voluntary Self-Disclosure**. These factors contributed to a negotiated penalty rather than a maximum administrative sanction — the per-violation cap was $374,474, meaning the maximum exposure for two charges was substantially higher.

Cooperation reduces penalties. It does not eliminate them. The best outcome is preventing the violation in the first place.

## The Pattern BIS Is Targeting

The Solventum case follows a pattern now common in BIS enforcement: **commercial goods with no ECCN, routed through intermediaries, to semiconductor-related Chinese entities on the Entity List**. SMIC South and NSI are both semiconductor manufacturers. The Contactors are used in semiconductor fabrication. The items themselves are unremarkable — the problem was entirely the destination.

BIS has signaled repeatedly that it prioritizes enforcement related to semiconductor supply chains and China-based Entity Listed parties. If your company sells industrial components, chemicals, materials, or equipment used in electronics manufacturing, and any part of your customer base is in China, Hong Kong, or other regions with high-risk supply chains — you are operating in BIS's enforcement focus area.

## What to Do Now

Effective screening for Entity List exposure requires:

- **Screening all transaction parties** — not just direct customers, but stated end users, intermediaries named in purchase orders, and parties appearing in internal order forms
- **Rescreening when list updates occur** — Entity List additions happen frequently; a party that was clean at order placement may be restricted by the time of shipment
- **Auditing in-flight orders when licenses change** — any license suspension, expiration, or revocation should trigger a review of all pending transactions involving the affected party or related entities
- **Documenting every screen** — the timestamp, the party name screened, and the result create the paper trail that demonstrates reasonable care

EAR99 is not a compliance shortcut. The Solventum case makes that explicit.

---

[Screen your first name free — takes 10 seconds](https://screenshield.dev/signup)

---

_Related: [How Cadence Paid $140M for Denied Party Screening Failures — And What SMBs Can Learn](/blog/cadence-140m-bis-penalty-denied-party-screening)_`,
  },
  {
<<<<<<< HEAD
    title: "OFAC Sanctions Screening: 2026 Enforcement Guide",
    slug: "ofac-sanctions-screening-2026-enforcement-guide",
    meta_description: "OFAC sanctions screening in 2026: new Sham Transactions guidance, the IMG Academy and GVA Capital cases, and what compliance programs must do to stay clear.",
    published: true,
    content: `# OFAC Sanctions Screening: 2026 Enforcement Guide

OFAC sanctions screening used to be treated as a problem for banks and large multinationals. That assumption is no longer safe. <cite index="11-8">In February 2026, OFAC penalized a Florida school for receiving tuition payments, via third parties, from Mexican cartel-related sanctioned parties, which led OFAC to warn that even companies that consider themselves "predominantly domestic" have sanctions risk.</cite>

If a sports academy in Florida can land a seven-figure OFAC settlement for tuition payments it received indirectly, almost any U.S. business with international counterparties — or international customers of customers — can too. This guide explains what OFAC sanctions screening actually requires in 2026, what recent enforcement actions reveal about the agency's priorities, and how to build a screening program that holds up under scrutiny.

## What OFAC sanctions screening means

OFAC sanctions screening is the process of comparing the names of customers, vendors, partners, employees, and counterparties against U.S. government sanctions lists before doing business with them — and continuing to monitor them afterward. <cite index="12-1,12-2">OFAC administers and enforces economic and trade sanctions based on U.S. foreign policy and national security goals. Compliance with OFAC regulations is not optional: violations can result in civil monetary penalties, criminal prosecution, and severe reputational damage.</cite>

The key lists every program needs to cover:

- **The SDN List** — <cite index="12-11,12-12,12-13">OFAC's primary enforcement list and the most critical for compliance. It contains the names of individuals, companies, and other entities (including vessels and aircraft) whose assets must be blocked and with whom U.S. persons are generally prohibited from dealing. The SDN List is updated frequently — sometimes multiple times per week — and must be checked against current versions.</cite>
- **The Consolidated Sanctions List** — <cite index="12-14,12-15">a list that combines the SDN List with other OFAC-administered lists, including the Sectoral Sanctions Identifications (SSI) List, the Foreign Sanctions Evaders (FSE) List, the Non-SDN Palestinian Legislative Council (NS-PLC) List, and others. Many compliance programs screen against the full Consolidated Sanctions List rather than the SDN List alone.</cite>
- **Country-based programs** — <cite index="12-10">OFAC maintains over 30 sanctions programs and publishes multiple lists.</cite> Comprehensive embargoes (Iran, North Korea, Cuba, Syria-related restrictions, Russia-related sectoral sanctions) require geographic and end-use screening, not just name matching.

## The 2025–2026 enforcement reality

The scale and direction of OFAC enforcement has shifted. <cite index="11-5,11-6">OFAC took 14 public enforcement actions in 2025, with a focus on violations of Russian sanctions by US non-bank "gatekeepers," such as private equity funds, real estate companies and attorneys. The total value of these enforcement actions was $266 million, with $215 million of that total representing OFAC's penalty notice issued against GVA Capital.</cite>

A few patterns are worth noting:

**Non-financial firms are now squarely in scope.** <cite index="20-2">In 2026, OFAC will intensify its enforcement crackdown on gatekeepers – professional service providers such as investment advisors, accountants, attorneys and providers of trust and corporate services – who fail to properly understand and mitigate sanctions risks associated with their provision of services.</cite> <cite index="20-4">OFAC enforcement actions targeted players in the private equity, venture capital, real estate and legal markets – a focus that will continue in the year ahead.</cite>

**Indirect exposure is enough to trigger a penalty.** <cite index="11-1">In February 2026, OFAC announced a $1.7 million settlement with IMG Academy, a Florida school and training facility, for receiving, through third-parties, tuition payments from Mexican cartel-related sanctioned parties over the course of several</cite> years. The payments did not come directly from designated persons — they were routed through intermediaries. OFAC still held the school liable.

**Securities and fintech platforms face the same screening bar as banks.** <cite index="15-2,15-3">The TradeStation Securities case ($1.1M in 2026) demonstrates that securities platforms face the same screening obligations as banks. Registered investment advisers must also screen their investor base and portfolio companies for OFAC compliance, particularly when managing international capital.</cite>

**Cartels are now sanctions targets.** <cite index="20-7,20-8">In 2026, the U.S. will continue to rely on counterterrorism and counternarcotics sanctions to advance its security interests in the region – efforts that are now reinforced by the threat of kinetic action. The Trump Administration has already designated numerous cartels and gangs as Foreign Terrorist Organizations (FTOs), creating additional secondary sanctions risks in addition to criminal and civil liability.</cite>

## The 2026 "Sham Transactions" guidance changes the diligence bar

On March 31, 2026, OFAC raised the bar for what counts as adequate sanctions screening. <cite index="17-1,17-2">The Treasury Department's Office of Foreign Assets Control issued new guidance on "Sham Transactions and Sanctions Evasion." This Guidance confirms and formalizes what a series of recent enforcement actions has made clear: while OFAC's long-standing 50% Rule is still in place, it is a floor, not a ceiling, to corporate diligence. According to the Guidance, it is important to look "beyond legal formalities to underlying practical and economic realities."</cite>

The 50% Rule itself has not gone away. <cite index="17-17">According to OFAC's 50% Rule, "any entity owned in the aggregate, directly or indirectly, 50 percent or more by one or more blocked persons is itself considered to be a blocked person." This is the case even if that entity does not appear on OFAC's List of Specially Designated Nationals and Blocked Persons ("SDN LIST").</cite>

What has changed is the expectation of what diligence looks like around it. <cite index="17-11,17-12">OFAC has made clear that compliance is not just a check-the-box exercise, especially where there are any indicia of past sanctioned party involvement. Beyond the 50% Rule, the context of a transaction and pattern and practice of dealings are essential elements in effectively assessing and addressing sanctions risk.</cite>

In practice, that means a clean SDN hit search is no longer sufficient on its own when other red flags are present — unusual payment routing, opaque ownership structures, last-minute changes to shipping addresses, or counterparties in jurisdictions with known evasion patterns.

## What penalties actually look like

<cite index="15-12">OFAC violation penalties in 2026 can reach up to $377,700 per civil violation under IEEPA (or twice the transaction value, whichever is greater), and up to $1 million per criminal violation plus 20 years imprisonment.</cite>

The per-transaction structure is what makes OFAC penalties dangerous for ordinary companies. <cite index="15-19,15-20,15-21">OFAC adjusts its civil penalty caps annually for inflation. It is critical to understand that these penalties apply per transaction. A company that processed 100 prohibited transactions with a sanctioned counterpart could theoretically face up to $37.7 million in civil penalties under IEEPA alone. OFAC routinely aggregates violations across multiple transactions when calculating settlement amounts, which is why some enforcement actions reach into the hundreds of millions of dollars.</cite>

And intent is not a defense. <cite index="15-14">Even unknowing violations can result in substantial fines under OFAC's strict liability standard.</cite>

## What an OFAC sanctions screening program should include

OFAC does not require a specific tool, but it does expect a coherent program. <cite index="16-11,16-12">An effective OFAC sanctions screening program operates across four layers: list management (ensuring your screening tool uses the most current SDN and consolidated lists, updated automatically), name matching (applying fuzzy logic to catch name variations, transliterations, and aliases), hit review (a documented process for investigating potential matches and clearing false positives), and transaction blocking (a mechanism to halt prohibited transactions pending review). OFAC does not mandate a specific screening tool, but expects that organizations choose solutions commensurate with their risk profile.</cite>

A practical 2026 baseline:

1. **Screen at onboarding.** Every new customer, vendor, distributor, investor, and partner should be screened before the first transaction. Document the result.
2. **Re-screen on list updates.** SDN entries are added throughout the week. A point-in-time check at onboarding does not cover a counterparty designated six months later.
3. **Use fuzzy name matching.** Transliterations from Arabic, Chinese, Cyrillic, and Spanish naming conventions, plus deliberate aliases, will not match exact-string searches. Fuzzy matching with manual review of close hits is the standard expectation.
4. **Look at ownership, not just names.** The 50% Rule means a clean name screen of an entity tells you nothing if you have not checked who owns it.
5. **Keep an audit trail.** <cite index="15-5,15-6">A robust, documented compliance program is one of OFAC's most heavily weighted mitigating factors — it can be the difference between a no-action determination and a multi-million dollar penalty.</cite> Every screening event, every cleared false positive, and every escalated hit should be logged with a timestamp and reviewer.

## Who needs to be screening

If your business touches any of the following, you have OFAC exposure:

- **Cross-border payments** in any direction, in any currency, through any intermediary
- **International customers**, including consumer subscriptions and SaaS users in sanctioned or partially sanctioned jurisdictions
- **Exports of physical goods**, especially dual-use items
- **Foreign vendors, contractors, or freelancers** paid through any channel
- **Investors, LPs, or beneficial owners** with international footprints
- **Donors, grantees, or beneficiaries** for non-profits operating overseas

<cite index="15-10,15-11">Export-oriented businesses — including manufacturers, logistics companies, freight forwarders, and commodities traders — face OFAC risk when goods or services flow through sanctioned jurisdictions or reach sanctioned end-users. The dual-use nature of many industrial goods (technology, chemicals, mechanical equipment) means that exporters must conduct enhanced due diligence on ultimate end-users.</cite>

## The cost of getting this wrong vs. getting it right

The IMG Academy settlement, the GVA Capital action, and the TradeStation case all share a structural feature: in each one, the cost of building a screening program would have been a tiny fraction of the eventual penalty. OFAC has been explicit that a documented program is the single biggest mitigating factor it weighs.

The inverse is also true. A company that handles 50 international transactions a month with no screening, no documentation, and no policy is sitting on aggregate exposure that can run into the millions if even a small percentage of those counterparties have sanctions nexus.

Screening is cheap. Settlements are not.
=======
    title: "OFAC Screening: 2026 Compliance Guide for U.S. Businesses",
    slug: "ofac-screening-2026-guide",
    meta_description: "OFAC screening explained for 2026: who must screen, what lists to check, the 50% rule, recent enforcement actions, and how to build an audit-ready process.",
    published: true,
    content: `# OFAC Screening: 2026 Compliance Guide for U.S. Businesses

In February 2026, OFAC penalized a Florida school for accepting tuition payments routed through third parties from sanctioned individuals tied to Mexican cartels. The takeaway, in OFAC's own words to industry: <cite index="12-4">even companies that consider themselves "predominantly domestic" have sanctions risk</cite>.

If a private school can land on the wrong side of an OFAC enforcement notice, so can almost any U.S. business that takes payments, ships goods, or onboards customers. **OFAC screening** is the front-line control that keeps you out of that notice. This guide explains what it is, who has to do it, and how to build a process that survives an audit in 2026.

## What is OFAC screening?

OFAC screening is the process of checking the names of your customers, vendors, partners, and counterparties against sanctions lists administered by the U.S. Treasury's Office of Foreign Assets Control (OFAC) — most importantly, the **Specially Designated Nationals and Blocked Persons (SDN) List**.

<cite index="6-3,6-4">OFAC administers and enforces economic and trade sanctions against targeted foreign countries, businesses, regimes, and individuals that the U.S. Government has designated as terrorists, narcotics traffickers, or those engaged in activities related to the proliferation of weapons of mass destruction, and other threats to the national security, foreign policy or economy of the United States. U.S. citizens, permanent residents and protected individuals are generally prohibited from doing business with, including providing services to, individuals, entities or countries on this Specially Designated National (SDN) List without a specific license.</cite>

Unlike the BIS Entity List (which is export-focused) or the State Department's debarred parties list (defense-focused), OFAC sanctions reach almost every kind of transaction — wire transfers, tuition payments, SaaS subscriptions, real estate closings, and supply contracts.

## Who has to do OFAC screening?

Short answer: every U.S. person and every entity owned or controlled by a U.S. person. That includes:

- Banks, fintechs, and payment processors
- Importers and exporters
- SaaS and e-commerce companies with international customers
- Manufacturers and distributors
- Investment advisers, private equity firms, and venture funds
- Law firms, accounting firms, and corporate service providers
- Universities and research institutions
- Any business that takes payments from foreign nationals

OFAC has been explicit about widening its enforcement net. <cite index="17-2,17-3,17-4">In 2026, OFAC will intensify its enforcement crackdown on gatekeepers – professional service providers such as investment advisors, accountants, attorneys and providers of trust and corporate services – who fail to properly understand and mitigate sanctions risks associated with their provision of services. In 2025, numerous enforcement actions highlighted the risks of transacting with entities whose structures obscured a blocked person's interest – a term that OFAC defines broadly – and OFAC repeatedly emphasized that gatekeepers must undertake robust diligence that looks beyond mere corporate formalities. OFAC enforcement actions targeted players in the private equity, venture capital, real estate and legal markets – a focus that will continue in the year ahead.</cite>

## The penalties for skipping OFAC screening

OFAC penalties are calculated per transaction, not per relationship. That math gets ugly fast.

<cite index="16-1">OFAC violation penalties in 2026 can reach up to $377,700 per civil violation under IEEPA (or twice the transaction value, whichever is greater), and up to $1 million per criminal violation plus 20 years imprisonment.</cite>

<cite index="16-3,16-4,16-5">It is critical to understand that these penalties apply per transaction. A company that processed 100 prohibited transactions with a sanctioned counterpart could theoretically face up to $37.7 million in civil penalties under IEEPA alone. OFAC routinely aggregates violations across multiple transactions when calculating settlement amounts, which is why some enforcement actions reach into the hundreds of millions of dollars.</cite>

And OFAC operates on **strict liability** — you don't need to know the counterparty was sanctioned to be penalized. <cite index="19-17">OFAC may impose civil penalties for sanctions violations on a strict liability basis.</cite>

## What lists does OFAC screening cover?

The SDN List is the cornerstone, but "OFAC screening" in practice means checking several Treasury-administered lists:

| List | What it covers |
|------|----------------|
| **SDN List** | Specially Designated Nationals and blocked persons across all sanctions programs |
| **Sectoral Sanctions Identifications (SSI)** | Russian energy, finance, and defense entities subject to sector-specific restrictions |
| **Non-SDN Menu-Based Sanctions (NS-MBS)** | Targets subject to selective restrictions short of full blocking |
| **Foreign Sanctions Evaders (FSE)** | Persons who violated, attempted to violate, or facilitated sanctions evasion |
| **Palestinian Legislative Council (NS-PLC)** | Restricted political figures |

Most compliance teams screen against the **U.S. Consolidated Screening List (CSL)**, which bundles OFAC's lists with BIS and State Department lists in one feed. That's a good baseline, but it isn't sufficient on its own.

## The 50% Rule: why name matching isn't enough

OFAC's most important screening pitfall is the **50 Percent Rule**. Sanctions extend automatically to entities that are owned 50% or more by one or more blocked persons — even if those subsidiaries never appear on any list.

A recent example: when OFAC sanctioned Russian oil giants Rosneft and Lukoil in late 2025, the designations rippled outward through their global subsidiaries. <cite index="17-14,17-15">All entities owned 50 percent or more, directly or indirectly, by the sanctioned companies are also considered to be blocked, including a sprawling global network of international subsidiaries and assets. Concurrent with the designations of Rosneft and Lukoil, OFAC issued general licenses authorizing transactions ordinarily incident and necessary to the wind-down of activities involving the blocked entities, as well as for the contingent divestment of their non-Russian assets.</cite>

A name-only screen of a Lukoil subsidiary would return clean. The deal would still be a violation. Practical implication: OFAC screening must include **beneficial ownership review**, not just exact-name matching.

## When to run OFAC screening

A single screen at customer onboarding is not enough. Sanctions designations happen weekly — sometimes daily. <cite index="15-1">OFAC's Self Disclosure Portal provides a streamlined, secure method for submitting voluntary self-disclosures of potential violations of OFAC-administered sanctions programs</cite>, and the volume of new actions is heavy: in late April 2026 alone, OFAC published <cite index="20-3">Iran-related Designations; Counter Terrorism and Iran-related Designation Update; Issuance of Iran-related General License · April 24, 2026 · Counter Terrorism, Counter Narcotics, and Cyber-related Designations · April 23, 2026 · Counter Terrorism Designations; Non-Proliferation Designations · April 21, 2026</cite>.

Run OFAC screening at four checkpoints, plus continuously between transactions:

1. **Account setup** — before you spend sales effort on a prospect
2. **Order acceptance** — list updates may have flagged the party since onboarding
3. **Pre-shipment or pre-service-delivery** — last chance to stop a violation
4. **Pre-payment** — banks, intermediaries, and beneficial owners all in scope
5. **Continuous rescreening** — your customer book is checked against every list update

## Recordkeeping: the OFAC 10-year rule

In 2024, OFAC extended its recordkeeping requirement from five years to ten. That change matters more than most companies realize.

<cite index="7-6,7-7">Most U.S. export regulations require that you maintain these records of your screenings for at least five years, although recent updates to the OFAC regulations now set a minimum 10-year timeframe. Being able to provide a history of your denied party screenings, as well as all your other export compliance efforts, will help demonstrate you are doing your due diligence to maintain compliance</cite>.

If the Office of Export Enforcement, FBI, or OFAC's enforcement division requests documentation, you need to produce: who you screened, when, against which lists, what version of those lists, and what you did with any potential matches. A spreadsheet of names won't cut it.

## What a defensible OFAC screening process looks like

Four ingredients separate compliant programs from at-risk ones:

- **Coverage of every party in a transaction** — buyer, end user, intermediate consignee, freight forwarder, bank, beneficial owners. Don't screen just the contracting entity.
- **Fuzzy matching with documented review** — sanctioned parties use aliases, transliterations, and spelling variants. Exact-match-only screening misses real hits.
- **Audit trail with timestamps** — every screen logged with who ran it, against which list version, and how matches were resolved.
- **Continuous rescreening** — automated re-checks of your customer book against every OFAC list update, with notifications when a previously-clean party is newly designated.

Documented screening is also OFAC's most heavily weighted mitigating factor. <cite index="16-17">A robust, documented compliance program is one of OFAC's most heavily weighted mitigating factors — it can be the difference between a no-action determination and a multi-million dollar penalty.</cite>

## Common OFAC screening mistakes

- **Screening only at onboarding.** A clean customer at sign-up can be designated next week.
- **Ignoring the 50% Rule.** Name-only screening misses subsidiaries of sanctioned parents.
- **Not screening intermediaries.** Banks, freight forwarders, and payment processors are part of the transaction.
- **Treating matches as binary.** A potential match needs documented review, not a yes/no decision.
- **Letting screening drift to a manual spreadsheet.** When an enforcement officer asks for proof, you need a system, not a folder of CSVs.

The Florida school case is instructive: the school wasn't shipping anything, didn't think of itself as an exporter, and almost certainly never ran OFAC screening on tuition payers. That's the new enforcement reality. If money or services flow through your business, OFAC screening is your problem.

## Get OFAC screening right

ScreenShield runs every name against the OFAC SDN List, the rest of the Consolidated Screening List, and ownership-aware checks — with fuzzy matching for aliases and a 10-year audit trail built in by default.
>>>>>>> 3502b236537a7477b4f01de097c135ffa6d82fed

[Screen your first name free — takes 10 seconds](https://screenshield.dev/signup)

---

<<<<<<< HEAD
_Related: [How to Screen Against the Consolidated Screening List](/blog/how-to-screen-consolidated-screening-list) · [How to Screen Your Vendor List for Export Compliance](/blog/how-to-screen-vendor-list-export-compliance)_`,
=======
*Related: [How to Screen Against the Consolidated Screening List](/blog/how-to-screen-consolidated-screening-list)*

*Related: [Cadence's $140M BIS Penalty: A Denied Party Screening Cautionary Tale](/blog/cadence-140m-bis-penalty-denied-party-screening)*`,
>>>>>>> 3502b236537a7477b4f01de097c135ffa6d82fed
  },
];

async function seed() {
  const client = await pool.connect();
  try {
    for (const post of POSTS) {
      const existing = await client.query('SELECT id FROM blog_posts WHERE slug = $1', [post.slug]);
      if (existing.rows.length > 0) {
        console.log(`✓ Blog post "${post.slug}" already exists (id=${existing.rows[0].id}). Skipping.`);
        continue;
      }

      const { rows } = await client.query(
        `INSERT INTO blog_posts (title, slug, content, meta_description, published)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, slug`,
        [post.title, post.slug, post.content, post.meta_description, post.published]
      );

      console.log(`✓ Created blog post: "${rows[0].slug}" (id=${rows[0].id})`);
    }
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
