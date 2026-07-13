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

ScreenShield provides denied party screening against the full U.S. Consolidated Screening List — including BIS's Entity List, Denied Persons List, and OFAC's SDN list. Screen a name in seconds and download your audit trail. [Try it free at screenshield.dev](https://screenshield.dev/signup).

---

_Related: [How to Screen Against the US Consolidated Screening List (CSL)](/blog/how-to-screen-consolidated-screening-list)_

_Related: [How to Screen Your Vendor List for Export Compliance](/blog/how-to-screen-vendor-list-export-compliance)_

_Related: [EAR vs ITAR — Which Export Regulations Apply to Your Business?](/blog/ear-vs-itar)_`,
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

[Screen your first name free — takes 10 seconds](https://screenshield.dev/signup)

---

*Related: [How to Screen Against the Consolidated Screening List](/blog/how-to-screen-consolidated-screening-list)*

*Related: [Cadence's $140M BIS Penalty: A Denied Party Screening Cautionary Tale](/blog/cadence-140m-bis-penalty-denied-party-screening)*`,
  },
  {
    title: "ITAR Subcontractor Screening: A 2026 Compliance Guide",
    slug: "itar-subcontractor-screening-guide",
    meta_description: "ITAR subcontractor screening is now a flow-down requirement across the defense supply chain. Learn what primes expect, what to screen, and how to document it.",
    published: true,
    content: `# ITAR Subcontractor Screening: A 2026 Compliance Guide

If you supply parts, software, or services to a U.S. defense prime contractor, you are now expected to screen your own subcontractors and suppliers against U.S. restricted party lists — and document it. This is no longer a nice-to-have. It is a contractual obligation that flows down from the prime, and it is increasingly a focus of DDTC enforcement against small and mid-sized firms.

This guide explains what **ITAR subcontractor screening** actually means in practice, who has to do it, what lists to check, and how to keep an audit trail that will survive a prime contractor audit or a DDTC consent agreement.

## Why subcontractor screening became a flow-down requirement

For decades, ITAR enforcement focused on the primes — Lockheed Martin, Raytheon, Boeing, Northrop Grumman. <cite index="9-1,9-2,9-3">Since 1999, the U.S. Government has substantially increased action against organizations and individuals responsible for ITAR breaches, with the most notable being the $100M penalty against ITT for unauthorized retransfer of night vision technology to the PRC in 2007. Other major defense contractors penalized in recent years include Lockheed Martin, Motorola, Boeing, L-3 Communications, and Northrop Grumman.</cite>

Those cases changed how primes manage their supply chains. <cite index="1-5">There is a major concern within the U.S. Government that, while large prime contractors have strong ITAR compliance, many mid-sized and small companies in the defense supply chain do not, and that this gap creates significant national security risks.</cite> The government's response was to push compliance obligations downward through contracts.

<cite index="1-7">DOD now uses specialized clauses mandating that contractors comply with ITAR requirements and flow this requirement down to their subcontractors (see DFARS §225.79 and 252.225-7048), and has initiated ITAR enforcement cases targeted specifically at small and mid-sized companies.</cite> The result: <cite index="1-10,1-11,1-12">prime contractors are worried that if their subcontractors commit ITAR violations, the prime can have liability. As a result, primes are establishing requirements that their subcontractors become ITAR-compliant, and requiring those subcontractors to impose similar requirements on their own suppliers. The prime will often ask for documentation from the subcontractors providing evidence that they have done this.</cite>

If you cannot produce that documentation on demand, you risk losing the contract.

## Who has to screen

The short answer: **every tier of the defense supply chain.**

<cite index="4-16,4-17">ITAR requirements "flow down" through the supply chain. This means subcontractors, vendors, and service providers that receive, process, or store ITAR-controlled data must also maintain compliance.</cite> <cite index="8-6">ITAR's reach extends across the full defense and aerospace supply chain — from prime contractors to fifth-tier subcontractors.</cite>

You are almost certainly in scope if your company:

- Manufactures, modifies, or repairs any item on the **U.S. Munitions List (USML)**
- Provides **defense services** under ITAR Part 120
- Receives **ITAR-controlled technical data** from a customer — drawings, specs, source code, build instructions
- Holds a DoD contract or a subcontract with a defense prime
- Operates as a software, hosting, or managed services provider for any of the above

<cite index="2-7,2-8,2-9">ITAR likely applies to you, even if you are not a prime contractor. Enforcement is no longer reactive. It is proactive.</cite>

## What "screening" actually means under ITAR

ITAR subcontractor screening is the process of verifying that every party in your defense supply chain — and every foreign person who might gain access to controlled technical data — is not on a U.S. restricted, denied, or sanctioned party list before you ship, transmit, or grant access.

It has two halves:

### 1. Restricted party list screening

Before onboarding a subcontractor, supplier, or downstream customer, you must check them against the **Consolidated Screening List (CSL)** maintained by the U.S. government, plus DDTC's own debarred parties list. <cite index="4-1">Conduct thorough screening of foreign customers, partners, and subcontractors to avoid unauthorized access to ITAR-controlled items or data.</cite>

At a minimum, screen against:

| List | Agency | What it covers |
|---|---|---|
| **DDTC Debarred Parties** | State Dept. | Parties barred from ITAR transactions |
| **Entity List** | BIS | Foreign parties presenting export risk |
| **Denied Persons List** | BIS | Parties stripped of export privileges |
| **SDN List** | OFAC | Sanctioned individuals and entities |
| **Unverified List** | BIS | Parties BIS could not verify in end-use checks |
| **Nonproliferation Sanctions** | State Dept. | WMD/missile proliferators |

### 2. Foreign person screening (deemed exports)

<cite index="3-26,3-27,3-28">Sharing ITAR-controlled technical data with a foreign person inside the United States is considered an export. This includes employees, contractors, or visitors who are not U.S. persons. Compliance controls must account for physical access, digital access, and personnel screening.</cite>

This means your subcontractor screening must include verification of the **nationality of the people** at the subcontractor who will touch your data — not just the corporate entity itself. A subcontractor with non-U.S. person employees working on your drawings is a deemed export risk, and you cannot rely on the subcontractor's word alone.

## The September 2025 USML revisions changed who is in scope

If you last reviewed your supply chain mapping before late 2025, you need to do it again. <cite index="17-3,17-4,17-5">The September 2025 final rule amended 15 of 21 USML categories — marking the first time in years that DDTC has expanded the USML's coverage more than it reduced it. The revisions added newer technologies like advanced sensors, propulsion systems, and unmanned underwater vehicles while also removing outdated entries. Organizations need to carefully review whether their products have shifted into or out of ITAR jurisdiction as a result.</cite>

Products that were EAR-controlled last year may now sit on the USML. Subcontractors who never thought they touched ITAR data may now be receiving it. <cite index="12-2">Existing DDTC licenses for transitioning items will remain valid for up to three years to allow industry time to adjust to the new regulatory environment</cite> — but the underlying compliance obligations apply immediately.

## What primes are asking subcontractors to produce

In 2026, a defense prime onboarding a new supplier will typically ask for:

1. **DDTC registration confirmation** — proof you are registered under ITAR Part 122 if you manufacture USML items. <cite index="15-1">As of January 2025, annual DDTC registration starts at $3,000 and must be renewed 30–60 days before expiration.</cite>
2. **Written compliance program** — a documented Internal Compliance Program (ICP) with an Empowered Official.
3. **Technology Control Plan (TCP)** — written procedures for protecting controlled data.
4. **Screening records** — evidence that you screen your own suppliers and that you re-screen on a defined cadence.
5. **Annual self-assessment** — <cite index="5-12">many prime contractors require subcontractor self-assessment documentation as a contract condition.</cite>
6. **Foreign person access logs** — who at your facility has been authorized to access ITAR technical data and on what basis.

The screening records piece is where many sub-tier firms fall short. Spreadsheets and one-time checks at onboarding are not enough. **Restricted party lists update weekly**, and a supplier who was clean six months ago may be on the Entity List today.

## How to build a defensible screening process

A workable subcontractor screening program for an ITAR-registered fabricator or service provider looks like this:

- **Screen at onboarding.** Every new supplier, sub-tier vendor, freight forwarder, and end customer gets checked against the CSL and the DDTC debarred list before the first PO is issued.
- **Re-screen on a cadence.** At minimum monthly for active suppliers; weekly is better. Save the timestamped result for each screen.
- **Screen on every transaction.** Before releasing controlled technical data or shipping a USML item, screen the receiving party again.
- **Use fuzzy name matching.** Sanctioned parties commonly use aliases, transliterations, and slight spelling variations. Exact-match searches miss real hits.
- **Keep the audit trail.** <cite index="15-33">According to ITAR, exporters must keep detailed records for at least five years after a license expires or a transaction occurs — whichever is later.</cite> Your screening records are part of that.
- **Document negative results too.** A clean screen is evidence of due diligence. Without the record, you cannot prove the check happened.

## The penalty picture

ITAR penalties are not theoretical, and they reach individuals as well as companies. <cite index="17-29">Since June 2023, the State Department has been barring individuals convicted of violating the Arms Export Control Act from ITAR-related activities for a minimum of three years, adding personal liability to organizational risk.</cite>

For corporate violators, <cite index="9-4,9-5,9-6">penalties typically involve a mandatory compliance component requiring the entity to spend funds on compliance measures, including the appointment of "Internal Special Compliance Officers." Penalties may also require the party to submit to external audit. In serious cases, a party may be debarred from future exporting for a period of time.</cite>

Debarment is the worst outcome for a defense subcontractor — it ends your ability to participate in the defense industrial base.

## Bottom line

If you sit anywhere in a defense supply chain in 2026, you need a documented restricted party screening process that covers your subcontractors, your suppliers, and the foreign persons at those organizations. The flow-down clauses in your prime contracts already require it. The 2025 USML expansion has pulled in more companies than ever. And both DDTC and the primes are checking.

Don't wait for a contract audit or a consent agreement to find the gap.

[Screen your first subcontractor free — takes 10 seconds](https://screenshield.dev/signup)

---

_Related: [ITAR Compliance for Small Manufacturers](/blog/itar-compliance-small-manufacturers) · [EAR vs ITAR: Which Applies to You?](/blog/ear-vs-itar) · [How to Screen Your Vendor List for Export Compliance](/blog/how-to-screen-vendor-list-export-compliance)_`,
  },
  {
    title: "Restricted Party Screening: A 2026 Compliance Guide",
    slug: "restricted-party-screening-2026-guide",
    meta_description: "Restricted party screening guide for 2026: lists to check, BIS Affiliates Rule, recordkeeping, and how to avoid penalties. Practical steps for exporters and manufacturers.",
    published: true,
    content: `# Restricted Party Screening: A 2026 Compliance Guide

If your company ships goods, shares technical data, or onboards international customers, **restricted party screening** is not optional — it's the legal line between routine business and a federal enforcement action. The U.S. government maintains dozens of lists naming individuals, companies, and government entities that American persons cannot freely transact with. Missing a single match can trigger fines, debarment, and in some cases prison time.

This guide explains what restricted party screening is, which lists you must check, what changed in 2025–2026, and how to build a screening process that holds up under audit.

## What Is Restricted Party Screening?

Restricted party screening is the process of checking every counterparty in a transaction — customers, vendors, freight forwarders, intermediate consignees, end-users — against government watchlists before goods, services, software, or technical data change hands. <cite index="5-17">Denied party screenings and restricted party screenings are the same exact process, and the terms can be used interchangeably for most purposes</cite>, though regulators draw a fine distinction: <cite index="5-19,5-20,5-21">denied parties, called denied persons by BIS, are individuals and entities that have been denied export privileges, and any dealings with a party on this list that would violate the terms of its denial order are prohibited under Section 764.3(a)(2) of the Export Administration Regulations (EAR)</cite>. **Restricted parties** is the broader category — it includes denied persons plus everyone on sanctions, military end-user, and entity lists.

<cite index="4-1,4-2">Under federal export control regulations, U.S. persons and entities may not engage with certain international entities, including persons, academic institutions, governments, companies, or other entities. These entities are referred to as restricted parties.</cite>

## Which Lists Must You Screen Against?

The core U.S. restricted party universe sits across three agencies:

- **OFAC (Treasury)** — Specially Designated Nationals (SDN) List, sectoral sanctions, and country-based programs
- **BIS (Commerce)** — Entity List, Denied Persons List, Unverified List, Military End-User (MEU) List
- **DDTC (State)** — Debarred Parties List under ITAR

Most exporters also screen the Department of Defense's 1260H list and the GSA's System for Award Management (SAM) exclusions. <cite index="9-1">Free sanctions screening tools cover 85+ official lists including OFAC SDN, EU, UN, and UK</cite> — but for U.S. compliance, the OFAC, BIS, and DDTC lists are the legal minimum.

The scale matters. <cite index="5-10">There's an easier way to stay compliant without manually checking 140+ lists for every single export transaction</cite>, and even university research offices use automated tools because manual screening at that scale is impossible.

## What Changed in 2025–2026: The BIS Affiliates Rule

The single biggest change to restricted party screening in years took effect on **September 29, 2025**. <cite index="1-36,1-37">The Affiliates Rule extends Entity List and Military End-User List restrictions to any foreign entity 50% or more owned by a listed party. The 50% threshold cascades through ownership chains, meaning exporters now need to verify ownership structures, not just screen the transacting entity's name.</cite>

In practice, this means a clean name-match screen is no longer enough. <cite index="1-21,1-22,1-23,1-24">Company A owns 50% of Company B, which owns 50% of Company C — Company C carries Company A's restrictions even though it has never appeared on any list. We've seen companies pass every name-match screen and still get flagged in an audit because they never checked ownership. Six clean screens on the transacting entity. Zero on the parent company.</cite>

<cite index="1-38">The Affiliates Rule added an entire population of unlisted entities to the restricted universe without adding a single name to any list.</cite> If your screening process stops at the named customer, you're now systematically undercovered.

## When to Screen: The Four-Checkpoint Model

BIS doesn't dictate a screening cadence in regulation, but its enforcement guidance is consistent. <cite index="1-11,1-12,1-13">Restricted party screening best practices call for four checkpoints per counterparty: account setup, order acceptance, pre-shipment, and pre-payment. The most cost-effective screen is the first one. Catch a restricted party before your sales team invests resources negotiating a deal that compliance will kill at the dock.</cite>

<cite index="1-14,1-15">This four-checkpoint model comes directly from BIS's guidance on the Elements of an Effective Export Compliance Program. Skipping any checkpoint creates a gap, and enforcement agencies examine those gaps when assessing due diligence.</cite>

Between transactions, **continuous rescreening** matters. Lists update weekly — sometimes daily. A customer who screened clean in January may be designated in April, and your ongoing relationship now violates sanctions even though the original onboarding was clean.

## Recordkeeping: Your Get-Out-of-Jail-Free Card

Documenting every screen is the difference between a fine and a defensible position. Retention periods vary by agency: <cite index="1-18,1-19">BIS requires 5-year retention of export records under 15 CFR § 762.6. OFAC requires 10 years under 31 CFR § 501.601.</cite>

What to keep for each screen:

- Name and identifiers submitted
- Lists checked and their version dates
- Match results (hits, near-misses, clears)
- Reviewer name and decision rationale
- Timestamp of the screen

The payoff is real. <cite index="5-12,5-13">A Shipping Solutions client who used the Restricted Party Screening Software was able to show BIS that their international customer was not on one of the denied party lists at the time of their export, even though they were added later, because they documented their screening. As the Office of Export Enforcement officer told them, "That is your get-out-of-jail-free card!"</cite>

## Penalties for Getting It Wrong

Restricted party violations are among the most aggressively enforced areas in federal regulation. <cite index="8-1,8-2">Firms that are found to be doing business illegally with restricted or denied parties face severe legal consequences. These range from financial penalties and the loss of export licenses all the way to potential prison sentences of up to 20 years.</cite>

For ITAR-controlled defense work, the numbers climb higher. <cite index="15-15">Failure to comply with ITAR can result in significant fines and penalties including fines up to $1,000,000 per violation, up to 20 years imprisonment, and permanent debarment from participating in ITAR</cite> activities. <cite index="14-13,14-14">Non-compliance carries severe consequences. Civil fines can reach $500,000 per violation, with criminal penalties on top.</cite>

The enforcement environment in 2026 has tightened beyond traditional shipments. <cite index="13-2,13-3">The 2026 enforcement environment emphasizes cybersecurity compliance under DFARS 252.204-7012 alongside traditional ITAR requirements. Defense suppliers face increased scrutiny for technical data protection and foreign person access controls throughout their supply chains.</cite>

## Who Needs to Screen

If you only think of "exporters" as companies shipping containers overseas, you're missing most of the regulated universe. <cite index="14-3,14-4,14-5">ITAR isn't just for traditional defense contractors. Any company that handles, manufactures, designs, sells, or distributes items on the U.S. Munitions List must comply, including organizations in aerospace, software development, and oil and gas.</cite>

Specific situations that trigger screening obligations:

- **Defense fabricators and machine shops** sharing CAD files with sub-tier suppliers
- **SaaS companies** onboarding foreign customers (cloud access counts as an export)
- **Universities** hosting international researchers or sponsoring international travel
- **Freight forwarders** booking shipments on behalf of named consignees
- **E-commerce sellers** fulfilling international orders

<cite index="14-7,14-8">Compliance extends well beyond physical shipments. Shared files, cloud storage access, collaboration tools, and AI prompts can all trigger unauthorized exports of controlled technical data.</cite>

## What to Do With a Match

A hit on a screening run isn't automatically a stop order. False positives are common — names repeat across cultures, and fuzzy-matching algorithms intentionally cast a wide net.

The defensible workflow:

1. **Pause the transaction.** Don't ship, transfer data, or accept payment until cleared.
2. **Verify identifiers.** Compare addresses, dates of birth, government IDs, and known aliases against the list entry.
3. **Document the determination.** If it's a false positive, record why. If it's a true match, the transaction stops or requires a license.
4. **If a license might apply, contact BIS or OFAC directly.** Some Entity List restrictions allow licensed exports for specific end-uses.

<cite index="5-14,5-15,5-16">If you do get a potential match and decide to move forward with exporting to that party, document how you came to the decision to ship. For example, you reached out to BIS and were notified that it was OK to proceed. By thoroughly documenting every step of the process, you show your willingness to comply with export regulations — attempting to comply is a strong mitigating factor against penalties should you face any compliance issues.</cite>

## Building a Program That Scales

Manual screening works for a handful of transactions a week. Past that, you need automation that handles fuzzy name matching, alias detection, ownership cascade analysis under the Affiliates Rule, continuous rescreening as lists update, and audit-ready logging.

The key capabilities to look for in any screening tool:

- **Coverage** of all U.S. lists (OFAC SDN, BIS Entity/Denied/MEU/Unverified, DDTC Debarred) plus relevant foreign lists
- **Fuzzy matching** to catch transliteration variants and aliases
- **Batch screening** for vendor lists and customer databases
- **Ownership lookups** to comply with the 50% Affiliates Rule
- **Immutable audit trail** with timestamps, list versions, and reviewer notes
- **Automated rescreening** triggered by list updates

---

ScreenShield runs every screen against the U.S. Consolidated Screening List with fuzzy matching and full audit logging, so you have a defensible record the first time an enforcement officer asks.

[Screen your first name free — takes 10 seconds](https://screenshield.dev/signup)

---

_Related: [OFAC Screening: A 2026 Guide](/blog/ofac-screening-2026-guide) · [How to Screen the Consolidated Screening List](/blog/how-to-screen-consolidated-screening-list) · [ITAR Subcontractor Screening Guide](/blog/itar-subcontractor-screening-guide)_`,
  },
  {
    title: "ITAR Fabrication Compliance: A 2026 Guide for Shops",
    slug: "itar-fabrication-compliance-guide",
    meta_description: "ITAR fabrication compliance for defense machine shops in 2026: DDTC registration, U.S. persons rules, technical data controls, and supplier screening explained.",
    published: true,
    content: `# ITAR Fabrication Compliance: A 2026 Guide for Shops

If your machine shop cuts metal for a defense prime, you are inside the ITAR perimeter — whether or not your name is on the contract. The International Traffic in Arms Regulations flow down through every tier of the defense supply chain, and the penalties for getting it wrong now exceed **$1.27 million per violation**.

This guide breaks down what **ITAR fabrication compliance** actually requires in 2026: registration, technical data controls, U.S. persons rules, and the screening obligations that catch most small shops off guard.

## What ITAR Covers — and Why Fabricators Are In Scope

<cite index="6-3,6-4,6-5">ITAR compliance refers to adhering to the International Traffic in Arms Regulations, a set of U.S. government rules that control the export and handling of defense-related articles, services, and technical data. These rules are administered by the State Department's Directorate of Defense Trade Controls (DDTC) and are built around the U.S. Munitions List (USML) — a catalog of military items and related technical data that require strict protection.</cite>

Fabricators are squarely in scope. <cite index="6-1,6-2">Any company that designs, develops, produces, or tests items listed on the USML must comply with ITAR. This includes everything from weapons systems to specialized components.</cite> CNC machining, sheet metal work, welding, and finishing all qualify as "manufacturing" under the regulation when the end item — or even an intermediate component — lives on the USML.

A common misconception: ITAR only applies if you ship overseas. It doesn't. <cite index="4-10,4-11">Compliance extends well beyond physical shipments. Shared files, cloud storage access, collaboration tools, and AI prompts can all trigger unauthorized exports of controlled technical data.</cite> Emailing a CAD file to a foreign-national engineer sitting in your U.S. office is a "deemed export" — and it is the single most common ITAR violation in fabrication shops.

## The Flow-Down Problem

ITAR obligations do not stop at the prime contractor. <cite index="6-12,6-13">ITAR requirements "flow down" through the supply chain. This means subcontractors, vendors, and service providers that receive, process, or store ITAR-controlled data must also maintain compliance.</cite>

In practice, that means:

- A Tier 2 fab shop machining housings for a Tier 1 supplier carries the same data-handling obligations as the prime.
- Your raw-material vendors, heat-treat partners, and plating subcontractors must also be vetted.
- Every party in the chain needs an active DDTC registration if they manufacture USML-controlled articles.

<cite index="9-5,9-6,9-7,9-8">To qualify as an ITAR-registered defense and aircraft parts supplier, vendor and subcontractor selection must also be taken into account. These parties are just as subject to ITAR regulations. In the case of material sourcing, for example, ITAR manufacturers will rely on a network of vetted, domestic suppliers that can meet strict security, documentation, and traceability requirements. This satisfies the demand that all raw materials, components, and secondary processes also comply with ITAR requirements.</cite>

## Step 1: DDTC Registration

Registration is the entry ticket. <cite index="5-10,5-11,5-12">There is no such thing as an ITAR certification. Organizations are simply registered with the DDTC and must comply with ITAR regulations (CFR 22 190-200). ITAR DDTC registration currently costs $2,250 for manufacturers with a similar annual renewal fee.</cite>

A few practical notes:

- Registration must be renewed annually — lapsed registration is itself a violation.
- Registration alone is not a license to export. Specific transactions still require licenses or qualify for an exemption.
- If you only fabricate USML items domestically and never share technical data abroad, you still must register.

## Step 2: U.S. Persons Access Controls

This is where most shops trip. <cite index="3-12,3-13,3-14">ITAR access is restricted to U.S. persons as defined in §120.15, covered earlier, which primarily includes citizens, lawful permanent residents and qualifying U.S. organizations. Foreign nationals, including those on work visas, cannot access ITAR-controlled technical data or defense articles without specific authorization. This restriction applies to manufacturing activities such as CNC programming, machining operations and quality control procedures.</cite>

That means an H-1B engineer cannot open a controlled CAD file. A machinist on a green-card-pending status can — but a temporary visa holder cannot run the program on the floor. The shop needs a documented process to verify status before granting access to any USML-related job folder, network share, or physical work area.

## Step 3: Technical Control Plan and Data Security

<cite index="3-10,3-11">ITAR compliance requirements include DDTC registration for manufacturers of defense articles, implementation of Technical Control Plans documenting security procedures, restriction of access to U.S. persons only, encrypted storage and transmission of technical data, comprehensive record keeping for five years minimum and regular training for personnel handling controlled items. These requirements apply across defense manufacturing, including CNC machining, fabrication and assembly operations.</cite>

A Technical Control Plan (TCP) is a written document describing how your shop physically and digitally segregates ITAR work. At minimum it covers:

- **Physical segregation** — locked areas, badge access, visitor logs for any space where USML hardware or drawings are present
- **Digital segregation** — encrypted file shares, U.S.-only cloud regions, no personal email
- **Personnel screening** — citizenship verification, NDAs, training records
- **Records retention** — five years minimum on every export-relevant document

The 2026 enforcement environment has raised the bar. <cite index="3-2,3-3">The 2026 enforcement environment emphasizes cybersecurity compliance under DFARS 252.204-7012 alongside traditional ITAR requirements. Defense suppliers face increased scrutiny for technical data protection and foreign person access controls throughout their supply chains.</cite>

## Step 4: Screen Every Party You Touch

This is the step most fab shops skip — and it's the one that triggers the largest penalties.

Before you ship a USML part, share a drawing, or quote a job, you must verify that the other party is not on a U.S. restricted party list. That includes the State Department's Debarred List, the Treasury Department's Specially Designated Nationals (SDN) list, and the Commerce Department's Entity List and Denied Persons List.

One of the explicit ITAR violations recognized by DDTC is <cite index="6-20">Failure to Vet Other Parties: ITAR data must not be sent to parties that are barred from handling it.</cite>

Screening is not optional, and it is not a one-time event. SDN designations are added almost daily. <cite index="19-18">OFAC applies a strict liability standard — if a prohibited transaction occurred, a civil penalty can be assessed even if the violator had no idea they were dealing with a sanctioned party.</cite>

A practical screening process for a fab shop looks like this:

1. Screen every new customer at quote time.
2. Screen every supplier and subcontractor before placing a PO.
3. Screen every individual receiving controlled technical data (employees, contractors, visitors).
4. Re-screen the entire database on a regular cadence — at minimum monthly.
5. Keep a dated screening record for every party, every time.

Without an audit trail, you cannot prove you did the work — and DDTC and OFAC both treat the absence of records as evidence of negligence.

## The Cost of Getting It Wrong

Penalties are not theoretical. <cite index="8-20,8-21,8-22,8-23">ITAR violations carry severe consequences for manufacturers and individuals. Common compliance risks include: Civil penalties can reach $1,271,078 per violation or twice the transaction value, whichever is greater. Criminal penalties include fines up to $1 million and imprisonment for up to 20 years. Companies may also face debarment from defense exporting.</cite>

The real risk for a small shop isn't the headline fine — it's debarment. Losing your ability to bid on defense work ends the business.

## Voluntary Self-Disclosure

If you find a violation, disclose it. <cite index="8-24">DDTC encourages voluntary self-disclosure of suspected violations, which can significantly reduce potential penalties or avoid them entirely.</cite> Recent OFAC enforcement actions reinforce the value of early disclosure: companies that disclosed before an investigation began consistently received steeper penalty reductions than those that disclosed after an inquiry was already open.

## A Practical Compliance Stack for a Fab Shop

For a 20–200 person fabrication business, a workable ITAR program looks like:

| Element | Tool / Process |
|---|---|
| Registration | Active DDTC registration, renewed annually |
| Technical Control Plan | Written TCP reviewed yearly |
| U.S. persons verification | I-9 review + documented citizenship check before USML access |
| Data security | Encrypted file shares, U.S.-only cloud, MFA, segregated networks |
| Restricted party screening | Automated screening of every customer, supplier, and employee against the Consolidated Screening List + SDN |
| Training | Annual ITAR training with attendance records |
| Records | Five-year retention on every export document and screening result |

The screening piece is where most small shops are weakest — and where a tool that automates the work pays for itself the first time a sanctioned name appears in your quote queue.

## Where ScreenShield Fits

ScreenShield handles the restricted party screening leg of ITAR fabrication compliance. Every customer, supplier, and employee gets checked against the Consolidated Screening List — including the State Department Debarred List, BIS Entity List, and OFAC SDN list — with fuzzy name matching, alias coverage, and a dated audit trail you can hand to a DDTC auditor.

[Screen your first name free — takes 10 seconds](https://screenshield.dev/signup)

---

_Related: [ITAR Subcontractor Screening Guide](/blog/itar-subcontractor-screening-guide) · [ITAR Compliance for Small Manufacturers](/blog/itar-compliance-small-manufacturers) · [EAR vs ITAR](/blog/ear-vs-itar)_`,
  },
  {
    title: "Sanctions Screening for U.S. Exporters: 2026 Guide",
    slug: "sanctions-screening-us-exporters-2026-guide",
    meta_description: "Sanctions screening guide for U.S. exporters in 2026. Learn OFAC obligations, 2026 enforcement trends, sham transaction red flags, and how to build an audit trail.",
    published: true,
    content: `# Sanctions Screening for U.S. Exporters: 2026 Guide

If you ship a product, license software, or wire money across a U.S. border, you are subject to OFAC's sanctions regime — and 2026 has been one of the most aggressive enforcement years on record. In May alone, OFAC announced a settlement with Adani Enterprises Limited and continued its near-weekly cadence of Iran-related designations under the administration's "Economic Fury" campaign.

**Sanctions screening** is the control that sits between your sales pipeline and a multimillion-dollar penalty notice. This guide explains what U.S. exporters must screen, what's changed in 2026, and how to build a defensible program without enterprise-tier overhead.

## What sanctions screening actually means

Sanctions screening is the process of checking the names, addresses, and ownership structures of every counterparty you transact with against government-maintained watchlists — primarily OFAC's Specially Designated Nationals (SDN) List, but also sectoral lists, the BIS Entity List, and consolidated international lists.

The core obligation is strict liability. U.S. sanctions programs, whether targeting countries or Specially Designated Nationals, generally prohibit the provision of services unless there is an applicable exemption or general license. You don't need to know your customer is sanctioned to be liable — you needed to check.

Screening typically covers:

- **Customers and end users** — the named buyer and the ultimate recipient
- **Intermediaries** — freight forwarders, distributors, agents, brokers
- **Beneficial owners** — anyone with 50%+ ownership of an entity counterparty
- **Payment counterparties** — the bank or wallet that actually sends funds
- **Employees and contractors** — particularly if they touch controlled technology

## What changed in 2026

### Enforcement is broader than ever

OFAC is no longer focused only on banks and oil traders. The total value of these enforcement actions was $266 million, with $215 million of that total representing OFAC's penalty notice issued against GVA Capital. OFAC also took action against manufacturers and logistics providers for diversionary sales and services support to Iran, Venezuela and Cuba.

Even non-traditional targets are now on the hook. In February 2026, OFAC penalized a Florida school for receiving tuition payments, via third parties, from Mexican cartel-related sanctioned parties, which led OFAC to warn that even companies that consider themselves "predominantly domestic" have sanctions risk.

The message: if you take money from anyone, anywhere, you should be screening.

### Cartels are now Foreign Terrorist Organizations

This is the single biggest shift for exporters with Latin America exposure. In February 2025, the State Department designated a number of Mexican, Salvadoran and Venezuelan drug cartels — almost all of which were already sanctioned by OFAC under counternarcotics authorities — as foreign terrorist organizations (FTOs), and specially designated global terrorists (SDGTs). These unprecedented FTO designations expose companies and financial institutions that operate in Latin America where cartels play significant roles in the licit and illicit economies to heightened risks of criminal and civil liability.

FTO designations carry criminal — not just civil — exposure. A material support charge does not require intent to support terrorism, only knowledge of the recipient.

### The "gatekeeper" theory of liability

In 2026, OFAC will intensify its enforcement crackdown on gatekeepers – professional service providers such as investment advisors, accountants, attorneys and providers of trust and corporate services – who fail to properly understand and mitigate sanctions risks associated with their provision of services.

If you sit between a buyer and a controlled product — a distributor, a SaaS reseller, a logistics provider — OFAC now expects you to do real diligence, not just take a name at face value.

### Sham transactions and the 50% rule

In March 2026, OFAC issued new guidance reshaping how exporters must think about ownership screening. On March 31, 2026, the US Department of the Treasury's Office of Foreign Assets Control (OFAC) issued a new Sanctions Advisory titled "Guidance on Sham Transactions and Sanctions Evasion" (the Advisory). The Advisory highlights the sanctions risks arising from sham transactions used to evade US sanctions and identifies specific red flags that businesses, financial institutions, and other persons should consider when evaluating whether property may be the subject of a sham transaction.

The enforcement context is brutal. In December 2025, OFAC entered into an enforcement settlement with IPI Partners, a Chicago-based private equity firm, for soliciting, receiving, and maintaining investments from a sanctioned Russian oligarch for four years, where senior leadership knew the blocked person was the source of funds.

## The lists you must screen against

| List | Maintained by | Why it matters |
|---|---|---|
| **SDN List** | OFAC | Master blocked-persons list; strict liability |
| **Sectoral Sanctions Identifications** | OFAC | Industry-specific (energy, finance) prohibitions |
| **Consolidated Sanctions List** | OFAC | Non-SDN lists (FSE, NS-MBS, PLC, etc.) |
| **BIS Entity List** | Commerce / BIS | License required for EAR-controlled items |
| **BIS Denied Persons List** | Commerce / BIS | All export privileges revoked |
| **DDTC Debarred List** | State Department | ITAR debarments |
| **Foreign Terrorist Organizations** | State Department | Material support is criminal |

The U.S. government bundles most of these into the **Consolidated Screening List (CSL)** published by the International Trade Administration. Screening against the CSL is the practical baseline.

## Red flags to bake into your workflow

Drawing from OFAC's 2026 Sham Transactions Advisory, train your team to escalate when they see:

- **Late payment instruction changes** — a new payer, a new bank, or a split payment after the contract is signed
- **Opaque ownership** — trust structures, nominee shareholders, or counterparties unwilling to disclose beneficial owners
- **Geographic mismatch** — billing address in one jurisdiction, ship-to in another, IP address in a third
- **Family member or close associate** of a designated person appearing in any role
- **Recent ownership transfers** of property or entities — especially where the transferor cannot be cleanly identified

Compliance teams should integrate the Advisory's red flags into existing sanctions screening and due diligence procedures, particularly when evaluating transactions involving property that may have been recently transferred by or on behalf of a blocked person.

## Building a defensible program

### 1. Screen at the right moments

One screen at onboarding is not enough. Screen at multiple points, not only at onboarding. At minimum:

- **At customer creation** — before any contract is signed
- **At order acceptance** — before goods are picked or licenses are issued
- **At payment release** — especially if payer details have changed
- **On list updates** — re-screen your customer base whenever OFAC publishes new designations (often weekly in 2026)

### 2. Use fuzzy matching, but tune it

Sanctioned parties don't spell their names the way you do. They must carry out sanctions screening using fuzzy matching. This is because it's common for fraudsters to use slightly altered versions of their names compared to those found on official documents. Thus, a good sanctions screening system should be able to identify 'Mohammad' as 'Mohammed' or 'Muhamad'.

The trade-off is false positives. Tune your match threshold so that obvious aliases catch but common names don't drown your team in noise.

### 3. Document every decision

The single most important deliverable from a screening program is the audit trail. Regulators, banks, and acquirers will ask you to prove you cleared a deal. Store one transaction-level file that ties screening to the business decision. Every potential match should be logged with:

- The name screened and the list version used
- The match score and disposition (cleared / escalated / blocked)
- The reviewer's identity and the reasoning
- A timestamp that ties to the underlying transaction

### 4. Establish stop-pay and stop-ship authority

Define "stop-ship" and "stop-pay" authority, plus release rules. If a screening hit comes in at 4:55 PM on a Friday, someone needs the authority to hold the shipment until Monday — and that authority needs to be written down before the hit happens.

## What "good" looks like in 2026

The regulators have telegraphed their expectations. A defensible program in 2026:

- Screens **every counterparty**, not just customers
- Looks **through** corporate structures to ultimate beneficial owners
- Re-screens **continuously** as lists update
- Maintains a **per-transaction audit trail** that a third party can audit
- Has **named escalation paths** with stop-pay and stop-ship authority
- Treats **payment-detail changes** as a high-priority escalation

The cost of building this is now far lower than the cost of a single OFAC inquiry, let alone a penalty notice.

---

**Screen your first name free — takes 10 seconds.** [Get started at screenshield.dev/signup](https://screenshield.dev/signup)

---

_Related: [OFAC Screening: The 2026 Guide](/blog/ofac-screening-2026-guide) · [Restricted Party Screening: 2026 Guide](/blog/restricted-party-screening-2026-guide) · [How to Screen the Consolidated Screening List](/blog/how-to-screen-consolidated-screening-list)_`,
  },
  {
    title: "Denied Party Screening Software: 2026 Buyer's Guide",
    slug: "denied-party-screening-software-buyers-guide",
    meta_description: "How to evaluate denied party screening software in 2026: features, pricing, list coverage, and the regulatory changes that should drive your buying decision.",
    published: true,
    content: `# Denied Party Screening Software: 2026 Buyer's Guide

If you're evaluating denied party screening software in 2026, the stakes have changed. The Bureau of Industry and Security expanded its restricted party perimeter with a new affiliates rule, OFAC keeps issuing seven- and eight-figure settlements against companies whose screening controls failed, and the market is now flooded with tools ranging from $50/month SaaS to six-figure enterprise platforms.

This guide walks through what actually matters when you're choosing a tool — list coverage, matching accuracy, audit trail, integration, and price — and which 2026 regulatory shifts should change how you score vendors.

## Why screening software matters more in 2026

The regulatory surface area expanded sharply this year. <cite index="18-1">BIS released an interim final rule introducing a 50% ownership threshold rule for the Entity List and Military End-User List, a change expected to drastically increase the number of companies subject to stringent export licensing restrictions.</cite> <cite index="18-10">BIS is also adopting the rule — which it calls the "Affiliates rule" — for export transactions involving certain parties sanctioned by OFAC, aligning OFAC's 50% rule more closely with the new EAR restrictions.</cite>

In plain English: the universe of restricted parties is no longer just the names on the list. It now includes every entity those listed parties own 50% or more of, directly or indirectly. Manual screening against the published lists alone is no longer sufficient.

Enforcement followed. <cite index="14-1,14-2,14-3">In February 2026, OFAC announced a settlement with IMG Academy for alleged violations of U.S. sanctions regulations after the school accepted tuition payments from individuals and entities linked to sanctioned parties, including those associated with a Mexican drug cartel. The enforcement action resulted in a substantial monetary penalty and required remedial compliance measures.</cite> <cite index="14-5">OFAC found that the school failed to implement adequate screening and due diligence procedures to identify and block prohibited transactions.</cite>

And the price of getting it wrong keeps climbing. <cite index="13-19">OFAC violation penalties in 2026 can reach up to $377,700 per civil violation under IEEPA (or twice the transaction value, whichever is greater), and up to $1 million per criminal violation plus 20 years imprisonment.</cite>

## The five features that actually matter

Vendor marketing pages list dozens of features. Most are noise. These five drive whether the tool actually protects you.

### 1. List coverage and update frequency

At minimum, a screening tool must cover the U.S. Consolidated Screening List. <cite index="8-7,8-8">The CSL includes lists from BIS (Denied Persons List, Entity List, Unverified List, Military End-User List), DDTC (Statutorily Debarred Parties), and OFAC (Specially Designated Nationals and certain non-SDN lists).</cite>

If you sell internationally, you also need EU, UN, and UK lists. Enterprise platforms cover 300+ lists, but most exporters don't need that breadth — they need the U.S. lists updated within 24 hours of publication and a clear changelog.

**Ask the vendor:** How often do you sync each list? What's the maximum lag between a government update and your platform reflecting it? Do you maintain a public update log?

### 2. Fuzzy matching and alias handling

Sanctioned parties don't volunteer their listed names. They use transliterations, aliases, and front companies. <cite index="19-13,19-14,19-15">Regulators have cited three recurring themes in 2026 enforcement: stale or incomplete list coverage, with institutions failing to ingest lists consistently or update within a supervisorily acceptable window; and inadequate handling of transliteration, aliases and corporate group structures.</cite>

A good tool runs trigram or phonetic similarity against the full name field plus all known aliases. A bad tool does exact-match string comparison and misses anything with a typo or character substitution.

**Ask the vendor:** Can I tune the match threshold? Do you screen against aliases by default? Show me how you'd handle a transliterated Cyrillic name.

### 3. Audit trail and record retention

This is the feature that matters when regulators show up. <cite index="8-3,8-4,8-5,8-6">Screenings should be automatically stored in an audit trail so you have a record of your export compliance efforts. This is especially important if your company gets audited by the Office of Export Enforcement, the FBI, or another agency with jurisdiction over exports. Most U.S. export regulations require that you maintain records of your screenings for at least five years, although recent updates to the OFAC regulations now set a minimum 10-year timeframe. Being able to provide a history of your denied party screenings will help demonstrate due diligence, which BIS says is a "strong mitigating factor" that can protect you from fines or penalties in cases where an export violation may have occurred.</cite>

**Ask the vendor:** Can I export every screening I've ever run as a PDF or CSV? Do you store the list version that was screened against, not just the result? What's your data retention policy?

### 4. Ownership intelligence (the 50% rule)

This is the 2026 differentiator. <cite index="19-22,19-23,19-24,19-25,19-26">Ownership-based sanctions exposure is the single most complex area of recent enforcement. The 50 per cent rule in OFAC guidance, combined with aggregation rules under EU regulations, creates situations where non-designated entities are nonetheless sanctioned by operation of law. Institutions that screen only against literal list entries will systematically miss these exposures. Comprehensive ownership intelligence, refreshed frequently and integrated with screening logic, is no longer optional. Regulators are explicit that a programme which cannot identify indirect ownership through multi-layer structures is not fit for purpose in the current threat environment.</cite>

Few tools handle this well. Most either ignore ownership entirely or charge a heavy premium for UBO data. Ask explicitly.

### 5. API and batch screening

If you're screening more than a handful of names per week, manual entry into a web UI doesn't scale. You need a REST API to integrate with your CRM or order management system, and batch upload for quarterly customer/vendor re-screens.

**Ask the vendor:** What's the API rate limit? Is batch screening included or a paid add-on? What's the per-screen cost at my volume?

## Pricing tiers in the 2026 market

The market splits roughly into three tiers.

| Tier | Annual cost | Target buyer |
|------|-------------|--------------|
| Lightweight SaaS | $500–$5,000 | SMB exporters, freight forwarders, small manufacturers |
| Mid-market | $10,000–$50,000 | Regional exporters, mid-size distributors |
| Enterprise | $100,000+ | Multinationals, ERP-integrated workflows |

<cite index="2-24">Enterprise platforms like Descartes Visual Compliance use custom enterprise subscription pricing that typically starts at $100,000+ annually based on modules, users, and volume.</cite> That's a fit for a Fortune 1000 with SAP integration needs. It's overkill for a 20-person exporter running 200 screenings a month.

The most common mistake: buying enterprise software for SMB needs. The implementation drags on for months, the team never adopts it, and the compliance program ends up worse than it was with spreadsheets.

## Red flags when evaluating vendors

- **No public list update log.** If they won't tell you when they last synced the Entity List, assume the answer is "we don't know."
- **Flat-fee "unlimited" pricing with no API.** Usually means the tool is designed to discourage volume, which is the opposite of what you want.
- **No audit trail export.** If you can't get your screening history out in CSV or PDF, you have no defensible record.
- **No 50% rule guidance.** In 2026, this is table stakes.
- **Implementation timeline measured in months.** For SMB use cases, a screening tool should be live in a day. If a vendor quotes you six months, they're selling you the wrong product.

## What the recent enforcement record tells you

<cite index="18-2,18-3">In July 2025, California-based electronic design automation firm Cadence agreed to pay more than $140 million in combined civil fines, criminal penalties and forfeitures after the U.S. said it violated export controls against China. The company pleaded guilty to illegally exporting EDA hardware, software and semiconductor design intellectual property technology to Chinese entities, including a university and company on the Entity List.</cite>

<cite index="13-4">The TradeStation Securities case in 2026, settling for $1.1 million, demonstrates that securities platforms face the same screening obligations as banks.</cite>

The pattern: it's not just defense contractors and banks anymore. Schools, brokerages, and tech companies are all getting hit. If you ship physical goods, transfer technical data, accept international payments, or onboard foreign customers, you're in scope.

## How ScreenShield fits

ScreenShield is built for the SMB and mid-market segment that's underserved by enterprise platforms. We cover the full U.S. Consolidated Screening List, refresh every 12 hours, use PostgreSQL trigram similarity for fuzzy matching, store every screening with a 7-year audit trail, and expose a REST API on every paid plan. Pricing starts at $0 for the free tier and $49/month for Pro.

No six-month implementation. No $100k contract. Sign up, paste a name, get a result in 10 seconds.

[Screen your first name free — takes 10 seconds](https://screenshield.dev/signup)

---

_Related: [Restricted Party Screening: 2026 Guide](/blog/restricted-party-screening-2026-guide) · [OFAC Screening 2026 Guide](/blog/ofac-screening-2026-guide) · [How to Screen Your Vendor List for Export Compliance](/blog/how-to-screen-vendor-list-export-compliance)_`,
  },
  {
    title: "Third-Party Distributor Screening: A 2026 Guide",
    slug: "third-party-distributor-screening-guide",
    meta_description: "Third-party distributor screening is now a top BIS enforcement focus. Learn how to vet resellers, prevent Entity List diversion, and avoid seven-figure penalties.",
    published: true,
    content: `# Third-Party Distributor Screening: A 2026 Guide

If you sell through resellers, distributors, or value-added partners, the riskiest party in your export chain is almost never the one you invoice. It's the one your distributor invoices.

That lesson has been written in seven- and eight-figure penalties throughout 2026. <cite index="13-3,13-4">BIS opened 2026 with an enforcement surge targeting chip exports to China, turning long-term investigations into high-price penalties — almost every case involving items that ended up at SMIC, a company added to the Entity List in 2020 and labelled a Chinese military company in 2021.</cite> In nearly every settlement, the U.S. exporter didn't ship directly to the restricted party. A distributor did.

This guide walks through what **third-party distributor screening** actually requires in 2026 — what BIS expects, what enforcement actions reveal about common failure modes, and how to build a defensible program without hiring a compliance army.

## Why Distributor Screening Became a Top Enforcement Priority

BIS leadership has signaled — repeatedly and on the record — that enforcement is accelerating. <cite index="9-3">Secretary of Commerce Howard Lutnick has pledged a "dramatic increase" in BIS enforcement activity, and recent enforcement actions indicate that BIS will increase its enforcement activity in 2026.</cite>

The 2026 docket tells the story:

- <cite index="9-5">In February 2026, BIS announced a settlement agreement and $252 million civil penalty against California-based Applied Materials Inc. and its subsidiary, Applied Materials Korea, Ltd.—the largest penalty in BIS history.</cite>
- <cite index="13-5">In January, BIS fined Germany's Exyte Management $1.5 million for its Chinese subsidiary's dealings with SMIC.</cite>
- <cite index="8-1,8-2">On March 27, 2026, BIS issued an Order resolving an administrative enforcement matter involving Solventum Corporation, arising under the EAR, after a Proposed Charging Letter alleging two violations of the Regulations.</cite>
- <cite index="11-3,11-4,11-5">In April, BIS announced a settlement agreement with a California-based manufacturer for EAR violations including a suspended civil penalty of $1.7 million. Between May 2021 and May 2024, the company committed 18 violations by selling approximately $400,088 worth of polyvinyl alcohol brushes to two Chinese companies on the BIS Entity List. These transactions were conducted through third-party distributors and were made without the requisite export license.</cite>

Notice the common denominator: **distributors and intermediaries**. The Coastal PVA case is the cleanest illustration — a small manufacturer selling a low-tech consumable product, going through resellers, racking up 18 violations over three years without ever shipping a box directly to a listed entity.

## What "Third-Party Distributor Screening" Actually Means

Distributor screening is not the same as customer screening. It has three layers, and most compliance programs only do the first one.

### Layer 1: Screen the distributor itself

Run every distributor — every reseller, agent, broker, freight forwarder, and value-added partner — against the U.S. **Consolidated Screening List (CSL)**. That includes the BIS Entity List, the BIS Denied Persons List, the BIS Unverified List, the OFAC SDN List, the State Department's Debarred List, and several others. This is table stakes. If a distributor is on a list, the relationship ends there.

### Layer 2: Screen the distributor's downstream customers

This is where most programs fail. You cannot delegate know-your-customer obligations to a distributor and call it done. BIS expects the U.S. exporter to understand the end-user — even when the end-user is two hops away.

The Coastal PVA matter shows what "reason to know" looks like in practice: a manufacturer with no formal export compliance program, items moving through distributors, and the company <cite index="11-6">stated it was unaware of the licensing requirement and ceased the sales after being informed by BIS.</cite> Lack of awareness is not a defense under the EAR.

### Layer 3: Screen continuously, not once

Distributor lists change. Customer lists change. The Entity List changes — sometimes weekly. A clean screening result in Q1 means nothing in Q3 if the downstream customer was added to the Entity List in Q2.

The Applied Materials enforcement is instructive here. <cite index="12-5,12-6">BIS had issued an "is-informed letter" in September 2020 to tell Applied Materials that a license was required to sell the equipment to these entities. Further, all of the customers were designated on the Entity List a few months later.</cite> The status of a downstream party changed mid-relationship, and the controls didn't catch up in time.

## What BIS Actually Expects in a Distributor Screening Program

Based on settlement documents and BIS guidance, an effective program covers five things:

1. **Written distributor onboarding diligence** — a documented process that screens every new distributor against the CSL before any shipment moves.
2. **End-user / end-use certifications** — contractual obligations on the distributor to disclose downstream customers and intended use.
3. **Recurring rescreening** — automated re-checks of distributors and known downstream customers against updated lists.
4. **Red-flag escalation procedures** — documented criteria (unusual routing, requests to omit end-user info, pricing inconsistencies) that trigger a hold.
5. **An auditable trail** — records of every screen, every match decision, and every escalation, retained for at least five years.

The last item matters more than people realize. <cite index="12-8">BIS underlined this by also requiring two internal audits of Applied Materials' export controls compliance program, with the audit reports to be submitted to BIS.</cite> If you can't produce records, you can't prove diligence — and BIS treats absence of records as evidence of absence of a program.

## Common Distributor Screening Failure Modes

### "The distributor said they'd handle it"

Contractual indemnification from a distributor does not transfer EAR liability. The U.S. principal exporter remains on the hook. The Coastal PVA case underscores this — distributors handled the sales, the manufacturer paid the penalty.

### "It's just EAR99"

EAR99 items still require licenses when the end-user is on the Entity List. <cite index="8-6">The Solventum enforcement action centered on transactions involving the transfer of EAR99 Liquid-Cel membrane contactors to parties listed on the Entity List, including Semiconductor Manufacturing International Corporation South China and Ningbo Semiconductor International Corporation.</cite> Low-tech classification ≠ low-risk transaction.

### "We checked them when we signed the contract"

One-time screening is a snapshot. The Entity List is a moving target. <cite index="8-7">In the Solventum matter, prior authorizations were in place, subsequently suspended, and followed by internal efforts to halt shipments that did not capture all affected transactions in real time.</cite> Authorization status changes — your screening cadence has to match.

### "We only sell domestically"

Distributors reexport. A U.S. sale to a U.S. distributor that ships to China is still a U.S. export under the EAR. And OFAC has been clear that even predominantly domestic businesses carry sanctions risk — <cite index="1-4">in February 2026, OFAC penalized a Florida school for receiving tuition payments, via third parties, from Mexican cartel-related sanctioned parties, warning that even companies that consider themselves "predominantly domestic" have sanctions risk.</cite>

## The Cost of Getting It Wrong

The arithmetic is brutal. <cite index="6-1">OFAC violation penalties in 2026 can reach up to $377,700 per civil violation under IEEPA (or twice the transaction value, whichever is greater), and up to $1 million per criminal violation plus 20 years imprisonment.</cite> BIS penalties under the EAR are similarly scaled per-violation, and as Applied Materials demonstrated, <cite index="12-2">the enforcement action — representing the maximum statutory penalty of twice the value of the underlying transactions — signals BIS' aggressive posture toward a trifecta of current export control priorities: semiconductor manufacturing, Entity List entities, and China.</cite>

For a small manufacturer, even the "small" cases hurt. A $1.7 million suspended penalty on $400,000 of sales is a 4x multiple on revenue — and that's before legal fees, mandatory audits, and lost commercial relationships.

## Building a Defensible Program Without Hiring a Compliance Team

Three practical moves cover most of the risk:

- **Automate CSL screening at distributor onboarding and at every reorder.** Manual quarterly reviews don't work; the Entity List moves faster than any quarterly cadence.
- **Push end-user disclosure into your distributor contracts.** Require the distributor to name the end customer before you ship. No name, no shipment.
- **Keep the audit trail.** Every screen, every hit, every cleared match — timestamped and retained. This is the single best defense if BIS ever knocks.

ScreenShield handles the first and third items out of the box: automated screening against the full CSL, fuzzy name matching for alias detection, batch screening for distributor lists, and a permanent audit trail of every check. The second item is contract language — but the screening infrastructure to enforce it has to exist first.

[Screen your first distributor list free — takes 10 seconds](https://screenshield.dev/signup)

---

_Related: [The Solventum $16M BIS Settlement: What EAR99 Exporters Need to Know](/blog/solventum-16m-bis-settlement-ear99-entity-list)_

_Related: [Restricted Party Screening: The 2026 Guide](/blog/restricted-party-screening-2026-guide)_

_Related: [How to Screen Your Vendor List for Export Compliance](/blog/how-to-screen-vendor-list-export-compliance)_`,
  },
  {
    title: "ITAR Technical Data: Who You Can Share It With",
    slug: "itar-technical-data-sharing-rules",
    meta_description: "ITAR technical data can only be shared with authorized U.S. persons. Learn the deemed export rule, encryption carve-out, and how to screen recipients in 2026.",
    published: true,
    content: `# ITAR Technical Data: Who You Can Share It With

If your company designs, manufactures, or supports anything on the U.S. Munitions List, every blueprint, CAD file, test result, and engineering email you produce is potentially **ITAR technical data**. And the rules for who can see it are stricter than most operators realize.

A misconfigured SharePoint permission, an engineer forwarding a drawing to a foreign-national colleague, or a supplier portal that lets a non-U.S. employee log in — any of these can trigger an unauthorized export. The State Department doesn't distinguish between a shipping container crossing a border and a PDF opened by a foreign person sitting two desks away.

This post breaks down what counts as ITAR technical data, who you can legally share it with, and how restricted party screening fits into the workflow.

## What Counts as ITAR Technical Data

ITAR technical data is information directly tied to a defense article on the U.S. Munitions List (USML). That includes drawings, specifications, software source code, manufacturing instructions, and even emails describing how a controlled item works.

The regulation is explicit: <cite index="27-2">for information to be ITAR-controlled, it must be directly related to a defense article or specifically enumerated on the USML, and not satisfy one of the exclusions in § 120.10(b)</cite>.

What does **not** count:

- Basic marketing information on function, purpose, or general system descriptions
- Information already in the public domain
- Results of fundamental research at accredited U.S. universities, where the resulting information is ordinarily published and shared broadly

Everything else — the engineering substance — is controlled. And the 2025 USML revisions shifted the boundary. <cite index="1-15,1-16,1-17">The September 2025 USML revisions shifted which technologies fall under ITAR's scope. Some items moved to Commerce Department jurisdiction while others were added or clarified. Organizations should reassess their classification, licensing, and compliance processes accordingly.</cite>

## The Deemed Export Rule: The Trap Most Companies Miss

Here's where compliance breaks down for most defense manufacturers. Under ITAR, an "export" isn't just shipping hardware overseas. <cite index="21-1">Export means an actual shipment or transmission out of the United States, releasing or otherwise transferring technical data to a foreign person in the United States (a deemed export), or performing a defense service on behalf of, or for the benefit of, a foreign person, whether in the United States or abroad</cite>.

That second category — the **deemed export** — is the one that catches small and mid-size shops off guard. <cite index="24-6,24-7">The "deemed export" regulation states that a transfer of "technology" (EAR term) or "technical data" (ITAR term) to the foreign person is "deemed" to be an export to the home country of the foreign person. Accordingly, for all controlled commodities, a license or license exception is required prior to the transfer of "technology" or "technical data" about the controlled commodity to foreign persons inside the U.S.</cite>

In plain English: showing an ITAR drawing to a foreign-national employee sitting in your Ohio office is legally equivalent to exporting that drawing to their home country. And <cite index="21-2">any release in the United States of technical data to a foreign person is deemed to be an export to all countries in which the foreign person has held or holds citizenship or holds permanent residency</cite> — meaning a dual national triggers multiple deemed exports from a single disclosure.

## Who You Can Share ITAR Technical Data With

Without a license or approved exemption, ITAR technical data may only be shared with **U.S. persons**. The category is narrower than most people think:

- U.S. citizens
- Lawful permanent residents (green card holders)
- Protected individuals under 8 U.S.C. § 1324b(a)(3) (e.g., asylees, refugees)

A work visa holder — including H-1B engineers — is **not** a U.S. person for ITAR purposes. <cite index="10-6,10-7">Articles that are covered by the ITAR United States Munitions List (USML) include equipment, components, materials, software, and technical information that can only be shared with US Persons unless under special authorization or exemption. US Persons are individuals who are US Green Card (Permanent Resident Card) holders or US citizens.</cite>

The practical implications:

| Recipient | Can receive ITAR technical data? |
|---|---|
| U.S. citizen employee | Yes |
| Green card holder employee | Yes |
| Foreign national employee (H-1B, L-1, etc.) | No — requires DDTC license |
| U.S.-based subcontractor (cleared) | Yes, with proper agreements |
| Foreign subsidiary or distributor | No — requires DSP-5 or other authorization |
| Cloud provider transmitting encrypted data | Yes, if end-to-end encryption requirements are met |

## The End-to-End Encryption Carve-Out

One of the most important developments for modern defense manufacturers is the encryption carve-out at **22 CFR § 120.54(a)(5)**. Properly encrypted transmission and storage of ITAR technical data is not treated as an export.

<cite index="5-3,5-4">The 2020 ITAR update made clear that a cloud platform does not become a DDTC-registered ITAR entity simply because customer ITAR technical data passes through it. When unclassified technical data is kept properly end-to-end encrypted and access is limited to authorized recipients, its transmission or storage is not treated as an export under 22 CFR § 120.54.</cite>

To qualify, the encryption must meet specific standards. <cite index="28-13">In order to qualify for the carve-out, the encryption must meet certain standards as follows: cryptographic protection must be applied prior to the data being sent outside of the originator's security boundary and remain encrypted until it arrives within the security boundary of the intended recipient, the means of decryption must not be provided to any third party, and the data must not have the cryptographic protection removed at any point in transit.</cite>

The rule also forbids intentional storage in proscribed countries. <cite index="23-9">Data must not be intentionally sent to a person in or stored in a country proscribed in §126.1 of this subchapter or the Russian Federation, and data in-transit via the internet is not deemed to be stored in a transit country.</cite>

This is what makes solutions like AWS GovCloud (US), Microsoft GCC High, and ITAR-aware file sharing platforms viable for defense work. The data itself can pass through commercial infrastructure as long as no foreign person can ever access the unencrypted content.

## Where Restricted Party Screening Fits In

Knowing the rule isn't enough. Before you share technical data with any **person, company, subcontractor, or foreign customer**, you need to confirm two things:

1. Are they a U.S. person (or otherwise authorized under a license)?
2. Are they on any restricted party list — OFAC SDN, BIS Entity List, DDTC Debarred List, or the Consolidated Screening List?

The second question is non-negotiable. A U.S. citizen who happens to be on the OFAC SDN list is still a prohibited recipient. A domestic supplier whose parent company sits on the BIS Entity List is now a deemed extension of that listed party under the **50% Affiliates Rule**. <cite index="19-6">The BIS 50% Affiliates Rule will automatically extend restrictions to any company that is 50% or more owned by any organization on the Bureau of Industry and Security (BIS) Entity List, regardless of whether the subsidiary, joint venture, or related company is explicitly named.</cite>

Manual screening doesn't scale. Defense supply chains routinely involve dozens of Tier 2 and Tier 3 suppliers, and <cite index="8-11">in 2026, even Tier 3 suppliers are under greater scrutiny</cite>. Each one needs to be screened — and re-screened — before technical data crosses the boundary.

## What Happens When You Get It Wrong

The penalties are severe and have ratcheted up. <cite index="4-10,4-11,4-12">Civil penalties can reach fines up to $1,271,078 per violation or twice the value of the transaction, whichever is greater. Criminal penalties include fines up to $1,000,000 per violation, imprisonment for up to 20 years, or both. Debarment from participating in future U.S. government contracts or export activities is also possible.</cite>

And enforcement is rising. <cite index="5-7,5-10,5-11">The enforcement posture has intensified dramatically. CMMC enforcement is now a contractual reality. Penalties for noncompliance have climbed to historic levels.</cite>

The historical record shows the government has gone after edge cases. <cite index="2-16,2-17">College professors have been prosecuted for breaches of the AECA as a result of access to USML items by foreign graduate students and companies have been penalized for alleged breaches of the AECA for failing to properly remove USML items from material used to market defense articles. The U.S. government has also taken action for the export of technical data that was allegedly already publicly available on the Internet.</cite>

## A Practical Compliance Workflow

For a small defense manufacturer or ITAR-registered job shop, the minimum viable workflow looks like this:

1. **Classify the data.** Tag every drawing, file, and email tied to a USML article as ITAR-controlled.
2. **Restrict access by citizenship.** Identity management must enforce U.S.-persons-only access on any system holding ITAR technical data.
3. **Screen every external recipient.** Before sharing with a supplier, sub-contractor, or customer, run the entity and key personnel against the Consolidated Screening List, OFAC SDN, and the DDTC Debarred List.
4. **Use compliant transmission.** End-to-end encrypted channels (FIPS 140-3 or AES-256) that satisfy § 120.54(a)(5).
5. **Maintain an audit trail.** Log who accessed what, when, and why. <cite index="7-2,7-3">Exemption certifications must be made in written form and retained in the exporter's files for a period of 5 years. For exports that are oral, visual, or electronic the exporter must also complete a written certification and retain it for a period of 5 years.</cite>

Step 3 is where ScreenShield fits. Before any technical data leaves your boundary — internally to a new hire, externally to a supplier, or digitally through a portal — the recipient should be screened against the full set of U.S. denied and restricted party lists.

[Screen your first name free — takes 10 seconds](https://screenshield.dev/signup)

---

_Related: [ITAR Fabrication Compliance Guide](/blog/itar-fabrication-compliance-guide) · [ITAR Subcontractor Screening Guide](/blog/itar-subcontractor-screening-guide) · [EAR vs ITAR](/blog/ear-vs-itar)_`,
  },
  {
    title: "Export Compliance Software: What to Look For in 2026",
    slug: "export-compliance-software-buyers-guide-2026",
    meta_description: "Evaluating export compliance software in 2026? Learn the 5 features that matter most—and why enterprise tools often fail smaller exporters.",
    published: true,
    content: `# Export Compliance Software: What to Look For in 2026

Companies evaluating export compliance software in 2026 face a crowded market and a costly mistake if they pick the wrong tool. Enterprise suites dominate the comparison lists. But most exporters asking the question are not Fortune 500 companies — they are manufacturers, distributors, and SaaS providers with real screening obligations and limited compliance staff.

This guide cuts through the noise. Here is what actually matters when you evaluate a platform, what the enforcement record says about the risk of getting it wrong, and how to match a tool to your operation.

## Why the Stakes Are Higher Than They Were Two Years Ago

Enforcement activity has accelerated. In April 2026, BIS and OFAC jointly imposed approximately $2.5 million in combined civil penalties against Haas Automation for selling CNC machine parts to Entity-Listed parties in Russia and China. BIS Acting Assistant Secretary Kevin Kurland was direct: **"Companies that do not put in place effective compliance programs to prevent exports to Entity Listed companies"** will be held accountable.

The penalty math is not abstract. BIS's maximum administrative penalty currently stands at **$374,474 per violation** — or twice the value of the underlying transaction, whichever is greater. OFAC's maximum civil penalty under IEEPA sits at **$377,700 per violation**, applied on a strict-liability basis. That means OFAC can assess a penalty even when the company had no knowledge that a counterparty was sanctioned.

A company that processes 100 prohibited transactions with a sanctioned counterpart could theoretically face up to $37.7 million in civil OFAC penalties alone. The right software — deployed correctly — is not a nice-to-have. It is the primary control that keeps those numbers off your balance sheet.

## The Five Features That Actually Matter

Enterprise comparison sites list forty features per platform. For most exporters, roughly five of them drive real compliance outcomes.

### 1. Match Quality — Not Just List Count

A platform that runs basic string matching sounds sufficient until you screen a Malaysian distributor whose name transliterates three different ways, or a Chinese entity that appears in Pinyin on your invoice but in Mandarin characters on the SDN list. Basic string matching produces either hundreds of false positives per day — which causes teams to stop reviewing alerts — or missed true matches that survive to become enforcement cases.

What to ask vendors: Does the platform use **fuzzy name matching** and alias screening? How does it handle transliteration variations? What is the documented false-positive rate?

### 2. List Coverage and Update Frequency

The U.S. Consolidated Screening List alone aggregates at least 12 distinct lists from BIS, OFAC, DDTC, and DOD — including the Entity List, Denied Persons List, Unverified List, Military End-User List, SDN List, Foreign Sanctions Evaders List, and several others. OFAC updates the SDN list multiple times per week with no fixed schedule.

**Best practice:** Compliance teams running high volumes need list updates within hours of a government publication — not daily batch refreshes. A party added to the SDN on a Tuesday afternoon and screened Wednesday morning via a stale list is a compliance gap, not a control.

### 3. Ownership Screening (The 50% Rule)

Ownership analysis has become a non-negotiable capability. OFAC's 50 Percent Rule blocks transactions with any entity that is 50% or more owned — directly or indirectly — by a sanctioned party, even if that subsidiary never appears by name on the SDN list.

The Cadence Design Systems case illustrates exactly what happens when this gap exists. In July 2025, Cadence agreed to pay $140 million in combined BIS and DOJ penalties after software reached an entity with end-user links to a Chinese military university. The enforcement lesson was not that the law changed — it was that a missed ownership link, the gap between the named buyer and the listed parent, is precisely where screening programs fail.

BIS separately issued an Affiliates Rule in September 2025 that would extend similar 50% ownership restrictions to the Entity List; that rule was suspended for one year through November 2026 as part of U.S.-China trade negotiations, but the direction of travel is clear. Ownership screening is where this is heading.

### 4. Audit Trail and Recordkeeping

BIS and OFAC have different audit expectations than banking regulators. OFAC requires **10-year retention of all screening records** under 31 CFR § 501.601. BIS auditors want to see your screening methodology, the list version screened against, and the disposition of every potential match.

> A Shipping Solutions client who used screening software was able to show BIS that their international customer was not on a denied party list at the time of export — even though the customer was added later — because they documented every screening. As the Office of Export Enforcement officer put it: "That is your get-out-of-jail-free card."

An audit-ready screening record is not the same as a log file. It must tie the specific list version, the result, and the business decision into one retrievable document per transaction.

### 5. Workflow Integration — Screening Where Decisions Are Made

A screening solution embedded into your order entry system catches matches where they can actually be acted on. Standalone tools that require manual copy-paste get skipped when a sales rep needs to close a deal before end of quarter. Every skipped screen is exposure.

BIS has called consistent screening a **"strong mitigating factor"** in penalty calculations under the Export Control Reform Act of 2018. The mitigation only applies if screening happened — and happened at the right checkpoint.

Best practice calls for four checkpoints per counterparty:

1. **Account setup** — screen before entering a new customer or vendor in your system
2. **Order acceptance** — screen again at the transaction level
3. **Pre-shipment** — screen before releasing goods
4. **Pre-payment** — screen before processing final settlement

## The Enterprise Tool Problem

Most published comparison lists rank enterprise platforms — SAP Global Trade Services, Oracle GTM, E2open — at the top. Those tools are genuinely strong for Fortune 1000 companies with dedicated compliance teams and six-month implementation budgets.

They are the wrong fit for most exporters evaluating software today.

Enterprise trade compliance platforms typically start at **$20,000–$100,000+ annually** with implementation timelines of 6 to 18 months. A mid-size exporter with 30 to 500 employees ends up paying for modules they will never use while the screening that actually matters runs on a shared spreadsheet.

Generic compliance management systems built for financial services create a different problem: they run basic string matching and have no concept of ECCN classifications, destination controls, or end-use restrictions. BIS and OFAC audits are structured around export-specific documentation that financial compliance architecture was never built to produce.

## What SMB Exporters Should Budget

For lower-volume exporters, the cost picture is more accessible than enterprise marketing suggests:

| Volume | Estimated Annual Software Cost |
|---|---|
| Under 5,000 screenings/year | $1,200–$2,500 |
| 5,000–20,000 screenings/year | $2,500–$10,000 |
| High-volume / enterprise | $20,000–$100,000+ |

Screening software represents roughly 15–25% of total compliance spend for most operations. The larger cost is the labor managing the workflow — whether that is a dedicated compliance officer or operations staff absorbing the work alongside other duties.

The fully-loaded cost of one trade compliance professional at a mid-market exporter runs between $130,000 and $180,000 annually when benefits, training, and software licenses are included. For companies that cannot justify that headcount, a purpose-built screening tool at the lower end of the cost table is the most practical starting point.

## The Right Questions for a Vendor Demo

Before signing a contract, verify:

- **How often are lists updated?** Get a specific answer — "real-time" and "daily" are very different.
- **What matching algorithm is used?** Ask to see a live test with name variants and transliterations.
- **Does the platform screen for beneficial ownership?** Specifically the OFAC 50 Percent Rule.
- **What does an exported audit record look like?** Request a sample screening certificate.
- **What is the implementation timeline?** A tool you cannot deploy for six months provides no protection during that window.
- **How does pricing scale with volume?** Confirm there are no per-user fees that make batch screening prohibitive.

## Where ScreenShield Fits

ScreenShield screens against the full U.S. Consolidated Screening List — SDN, Entity List, Denied Persons, Unverified List, and the other lists that make up the CSL — using **fuzzy name matching** to surface alias variations and close transliterations that exact-match tools miss. Every screening generates a timestamped record for your audit trail. Batch screening is available for teams that need to clear a customer or vendor list all at once.

It is built for compliance-aware operators who need a defensible screening record without a six-month implementation or an enterprise pricing model.

[Screen your first name free — takes 10 seconds](https://screenshield.dev/signup)

---

_Related: [How to Screen Your Vendor List for Export Compliance](/blog/how-to-screen-vendor-list-export-compliance)_

_Related: [Restricted Party Screening: 2026 Guide](/blog/restricted-party-screening-2026-guide)_

_Related: [OFAC Screening: 2026 Guide for U.S. Exporters](/blog/ofac-screening-2026-guide)_`,
  },
  {
    title: "E-Commerce Export Compliance: What Online Sellers Must Do",
    slug: "ecommerce-export-compliance-guide",
    meta_description: "Selling internationally? E-commerce export compliance means screening every buyer against U.S. denied party lists before you ship. Here's what you must do.",
    published: true,
    content: `# E-Commerce Export Compliance: What Online Sellers Must Do

Shipping a product overseas through Shopify, Amazon, or your own storefront feels routine — until a government investigator knocks. U.S. export laws apply to every seller who ships internationally, regardless of how small the order or how consumer-grade the product looks. If you sell across borders without a compliance process, you are already exposed.

This guide explains exactly what e-commerce export compliance requires, which rules trigger screening obligations, and what a practical compliance workflow looks like for online sellers in 2026.

## Why E-Commerce Sellers Have Export Compliance Obligations

Many online sellers assume export controls only apply to manufacturers of military hardware or sensitive technology. That assumption is wrong.

**Export Administration Regulations (EAR)**, administered by the Bureau of Industry and Security (BIS), cover the vast majority of commercial goods sold online — electronics, software, industrial components, chemicals, and more. Even products classified as **EAR99** (the lowest-control category) still carry restricted party screening obligations. You cannot ship an EAR99 item to someone on a U.S. denied party list without violating federal law.

**OFAC sanctions programs** add a second, independent layer. The Office of Foreign Assets Control administers over 30 active sanctions programs targeting countries including Russia, Iran, North Korea, and Cuba, as well as individuals and entities tied to terrorism, narcotics trafficking, and cyber operations. As of 2026, OFAC administers sanctions across these programs and maintains the Specially Designated Nationals (SDN) List — a database containing individuals, companies, and entities with whom U.S. persons are prohibited from transacting.

The compliance obligation follows the transaction, not the product. It does not matter what you sold. It matters who you sold it to.

## The Regulatory Landscape in 2026

Enforcement has escalated sharply. In 2025, OFAC's civil penalties totaled approximately $265.7 million — including a single enforcement action exceeding $215 million. BIS brought 26 criminal cases and added more than 340 entities to the Entity List in 2024 alone, with enforcement continuing at that pace into 2026.

Two 2026 developments are directly relevant to online sellers:

**OFAC's March 2026 "Sham Transactions and Sanctions Evasion" guidance** confirmed that the 50 Percent Rule — which treats any entity owned 50% or more by a blocked person as itself blocked — is a floor, not a ceiling. OFAC now explicitly expects companies to look beyond legal ownership formalities to the underlying economic realities of a counterparty relationship. A buyer whose name does not appear on any list may still be a blocked entity if sanctioned parties own it.

**The BIS Affiliates Rule**, which would have extended Entity List restrictions to entities 50% or more owned by listed parties (mirroring OFAC's standard), was suspended for one year effective November 2025 through November 2026. It is expected to take effect in November 2026. Compliance teams should prepare for this expansion now.

**OFAC also penalized a Florida school in February 2026** for receiving tuition payments, via third parties, from Mexican cartel-related sanctioned parties — explicitly warning that even organizations that consider themselves "predominantly domestic" face sanctions risk. Cross-border payments through third-party processors expose e-commerce sellers to the same logic.

## What "Strict Liability" Means for Online Sellers

OFAC enforces most sanctions on a strict-liability basis. You can be held civilly liable even if you had no knowledge that a transaction was prohibited. There is no "I didn't know" defense for a civil penalty.

Civil penalties in 2026 can reach up to $377,700 per violation under IEEPA, or twice the transaction value — whichever is greater. A seller who processed 50 prohibited transactions with a sanctioned counterparty could theoretically face exposure in the tens of millions of dollars on deals that may have been worth a few thousand each.

Recent 2026 enforcement actions have resulted in penalties ranging from $1.1 million to $3.77 million per case. The $3.77 million individual penalty in February 2026 was exactly 10× the statutory IEEPA base amount — indicating OFAC found the circumstances egregious.

The SDN List is updated multiple times per week, sometimes daily. A buyer who was clean when you quoted them may be designated by the time you ship. Screening once at onboarding is not enough.

## Which Parties Must You Screen?

Every party to a transaction — not just the end customer — needs to be checked against restricted party lists before the transaction closes. This includes:

- **Buyers and end users** — the person or entity receiving the goods
- **Freight forwarders and logistics providers** — they can trigger liability even if you are not the one moving the goods
- **Payment processors and banks** — particularly relevant for high-volume sellers routing through intermediaries
- **Distributors and resellers** — if you sell wholesale to a distributor who re-exports, the obligation applies to the entire chain
- **New business partners at onboarding** — and periodically throughout the relationship, since list status can change

Screening should happen **before the order ships and before money changes hands**. It should also recur periodically on existing customer accounts, because denied party list additions happen without warning and without publicity.

## The OFAC 50 Percent Rule: Why Name Matching Is Not Enough

The SDN List contains over 12,000 individuals and entities. But OFAC does not list every blocked entity by name. Under the 50 Percent Rule, any entity owned 50% or more — directly, indirectly, or in the aggregate — by one or more blocked persons is automatically treated as blocked, even if it does not appear on the SDN List.

The aggregation element catches many compliance teams off guard: if two SDN-listed individuals each own 25% of a company, that company is blocked because their combined ownership reaches the 50% threshold. OFAC does not publish a separate list of these entities. It is the seller's responsibility to identify them.

For e-commerce sellers, the practical implication is significant. Buyers in high-risk jurisdictions — the UAE, Turkey, Central Asian republics, and others OFAC has specifically identified as transshipment hubs — may appear clean on a name search while being beneficially owned by blocked parties. OFAC's March 2026 guidance on sham transactions confirmed this: the 50% Rule is a floor, and enforcement will extend to situations where sanctioned persons control or benefit from transactions even without majority ownership.

This does not mean every e-commerce seller needs to conduct a full corporate ownership investigation on every retail customer. It does mean that **for B2B orders, wholesale customers, and high-value transactions**, ownership diligence beyond a name search is now an expected baseline.

## A Practical Export Compliance Workflow for Online Sellers

Building an e-commerce export compliance program does not require a dedicated legal team. It requires a consistent process applied before every international transaction.

### Step 1: Classify Your Products

Determine whether your products have an **Export Control Classification Number (ECCN)** or fall under **EAR99**. Even EAR99 products require restricted party screening. Products with specific ECCNs may require export licenses for certain destinations — check the Commerce Country Chart.

### Step 2: Screen Every Party Before Each Transaction

Run the buyer, freight forwarder, and any known intermediaries against the U.S. Consolidated Screening List (CSL), which aggregates the major lists from BIS, the State Department, and OFAC. For B2B buyers and wholesale accounts, also screen known principals and beneficial owners.

The CSL is a reasonable starting point but has limitations — it does not include all 200+ U.S. restricted party lists, and it does not surface entities blocked solely under the OFAC 50 Percent Rule. A purpose-built screening tool that ingests and cross-references multiple lists is more defensible.

### Step 3: Build an Audit Trail

Document every screening: who was screened, which lists were checked, the date of the screen, and how any potential matches were resolved. This record is your primary protection in an audit. BIS explicitly treats a demonstrated screening history as a **"strong mitigating factor"** in enforcement cases where a violation may have occurred. OFAC similarly weights documented compliance programs heavily in penalty calculations.

Screenings stored as screenshots in a shared folder do not constitute a compliance record. A timestamped, searchable audit trail that links each screening result to a specific transaction does.

### Step 4: Know What to Do With a Hit

If a screening returns a potential match, do not ship and do not process payment. A potential match requires human review to determine whether the match is a true positive (same entity) or a false positive (similar name, different person). If confirmed as a true positive, halt the transaction, do not inform the counterparty, and consult legal counsel. Voluntary self-disclosure to OFAC, where appropriate, is a mitigating factor in enforcement.

### Step 5: Rescreen Existing Customers Periodically

New designations are published continuously. A customer who cleared screening six months ago may be on a list today. Set a cadence — at minimum quarterly — for rescreening your active customer base against current lists.

## The Record-Keeping Requirement

U.S. regulations require maintaining export-related records — including screening results — for five years from the date of export or the date of the relevant compliance transaction. These records must be readily accessible for government audits.

For e-commerce businesses processing hundreds or thousands of transactions per month, manual record-keeping quickly becomes unmanageable. This is where automated screening software with built-in audit logging provides material compliance value: every screening result is timestamped, stored, and retrievable by transaction, customer name, or date range.

## The Baseline Is Non-Negotiable

Online sellers often discover export compliance obligations after a violation has already occurred. The enforcement record from 2025 and 2026 shows that regulators are not confining actions to large manufacturers and financial institutions — a Florida school, a securities platform, and logistics providers all received penalties this cycle.

The compliance floor for e-commerce export compliance in 2026 is straightforward: screen every international counterparty against U.S. denied party lists before the transaction clears, document the results, and repeat on a defined schedule. Everything above that baseline is risk management. Everything below it is exposure.

[Screen your first name free — takes 10 seconds](https://screenshield.dev/signup)

---

_Related: [Restricted Party Screening: 2026 Guide](/blog/restricted-party-screening-2026-guide)_

_Related: [OFAC Screening: The 2026 Guide for U.S. Exporters](/blog/ofac-screening-2026-guide)_

_Related: [How to Screen Your Vendor List for Export Compliance](/blog/how-to-screen-vendor-list-export-compliance)_`,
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
