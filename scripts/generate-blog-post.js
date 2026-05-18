#!/usr/bin/env node
/**
 * Blog post generator.
 * Calls the Claude API with web search, writes the new post into
 * seed-blog-posts.js, and updates published-topics.json.
 *
 * Run with: ANTHROPIC_API_KEY=... node scripts/generate-blog-post.js
 */

'use strict';

const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const CLAUDE_MD_PATH = path.join(ROOT, 'CLAUDE.md');
const TOPICS_PATH = path.join(ROOT, 'published-topics.json');
const SEED_PATH = path.join(__dirname, 'seed-blog-posts.js');

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('ERROR: ANTHROPIC_API_KEY is required');
    process.exit(1);
  }

  const client = new Anthropic();
  const claudeMd = fs.readFileSync(CLAUDE_MD_PATH, 'utf8');
  const publishedTopics = JSON.parse(fs.readFileSync(TOPICS_PATH, 'utf8'));

  console.log(`Generating blog post (${publishedTopics.length} topics already covered)...\n`);

  const systemPrompt = buildSystemPrompt(claudeMd, publishedTopics);

  // First pass with Sonnet to discover which keyword Claude picks.
  // If it's high-value, re-run with Opus for better quality.
  let post = await callClaude(client, systemPrompt, '');
  if (pickModel(post.targetKeyword) === 'claude-opus-4-7') {
    console.log('\nHigh-value keyword detected — re-running with Opus for higher quality...\n');
    post = await callClaude(client, systemPrompt, post.targetKeyword);
  }

  // Validate required fields
  for (const field of ['title', 'slug', 'metaDescription', 'content', 'targetKeyword']) {
    if (!post[field]) throw new Error(`Missing required field in API response: ${field}`);
  }

  // Guard against duplicates
  const dupSlug = publishedTopics.find(t => t.slug === post.slug);
  if (dupSlug) throw new Error(`Slug already exists: "${post.slug}"`);

  const dupKeyword = publishedTopics.find(
    t => t.keyword.toLowerCase() === post.targetKeyword.toLowerCase()
  );
  if (dupKeyword) throw new Error(`Keyword already targeted: "${post.targetKeyword}" (${dupKeyword.slug})`);

  // Insert into seed file
  insertIntoSeedFile(post);

  // Append to topics log
  publishedTopics.push({
    keyword: post.targetKeyword,
    slug: post.slug,
    title: post.title,
    publishedAt: post.publishedAt || new Date().toISOString(),
  });
  fs.writeFileSync(TOPICS_PATH, JSON.stringify(publishedTopics, null, 2) + '\n');

  console.log(`\n✓ Generated: "${post.title}"`);
  console.log(`  Slug:    ${post.slug}`);
  console.log(`  Keyword: ${post.targetKeyword}`);
  console.log(`  Words:   ~${post.wordCount || '?'}`);
}

function buildSystemPrompt(claudeMd, publishedTopics) {
  const topicsList = publishedTopics.length
    ? publishedTopics.map(t => `- "${t.keyword}" → /blog/${t.slug}`).join('\n')
    : '(none yet)';

  return `You are an expert SEO content strategist and blog writer for ScreenShield, a U.S. export compliance SaaS.

Your job: pick an undertargeted primary keyword, research it with web search, then write one complete blog post. CRITICAL: your entire response must be a single valid JSON object — no markdown fences, no preamble, no explanation, no conversational text. Start your response with { and end with }.

===== SCREENSHIELD GUIDELINES =====
${claudeMd}
====================================

ALREADY PUBLISHED — do NOT target these primary keywords again:
${topicsList}

HARD CONSTRAINTS
- Title: under 60 characters for SEO
- Meta description: 150–160 characters exactly
- Slug: lowercase, hyphens only, no special characters
- Content: 1,200–1,800 words, markdown, following the Blog Post Style Guide in the guidelines above
- Primary keyword must NOT appear in the already-published list above
- Prioritize undertargeted keyword clusters listed in the guidelines (itar fabrication, itar subcontractor screening, restricted party screening, OFAC screening, sanctions screening, export compliance software)
- Do not fabricate statistics — only use facts you find via web search

OUTPUT FORMAT — respond with a single JSON object and nothing else:
{
  "title": "string (under 60 chars)",
  "slug": "string (lowercase, hyphens only)",
  "metaDescription": "string (150–160 chars)",
  "tags": ["string"],
  "targetKeyword": "string",
  "searchIntent": "informational | commercial | navigational",
  "wordCount": number,
  "content": "string (full markdown post)",
  "publishedAt": "ISO 8601 date string"
}`;
}

// Keywords where Opus's deeper reasoning justifies the cost premium.
const HIGH_VALUE_KEYWORDS = [
  'itar fabrication',
  'itar subcontractor screening',
  'itar technical data',
  'ofac screening',
  'sanctions screening',
  'restricted party screening',
];

function pickModel(keyword = '') {
  const kw = keyword.toLowerCase();
  const isHighValue = HIGH_VALUE_KEYWORDS.some(hv => kw.includes(hv));
  const model = isHighValue ? 'claude-opus-4-7' : 'claude-sonnet-4-6';
  console.log(`Model: ${model} (keyword: "${keyword || 'unknown'}")`);
  return model;
}

async function callClaude(client, systemPrompt, keyword) {
  const today = new Date().toISOString().split('T')[0];
  const messages = [{
    role: 'user',
    content: `Today is ${today}. Use web_search to find recent export compliance enforcement actions, regulatory updates, or industry news relevant to your chosen keyword cluster. Then write the post and return valid JSON only.`,
  }];

  const model = pickModel(keyword);
  let rawText = '';

  // Loop handles the rare case where the server-side search loop hits its iteration limit
  while (true) {
    const stream = client.messages.stream({
      model,
      max_tokens: 8192,
      tools: [{ type: 'web_search_20250305', name: 'web_search' }],
      system: [{
        type: 'text',
        text: systemPrompt,
        cache_control: { type: 'ephemeral' },
      }],
      messages,
    });

    rawText = '';
    stream.on('text', (delta) => {
      process.stdout.write(delta);
      rawText += delta;
    });

    const final = await stream.finalMessage();

    if (final.stop_reason !== 'pause_turn') break;

    // Server-side search loop hit its limit — append and continue
    messages.push({ role: 'assistant', content: final.content });
  }

  // Strip accidental markdown fences if the model added them
  let cleaned = rawText
    .replace(/^```(?:json)?\s*/m, '')
    .replace(/\s*```\s*$/m, '')
    .trim();

  // If the model prepended conversational text, extract the JSON object
  if (!cleaned.startsWith('{')) {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) throw new Error(`No JSON object found in response. Got: ${cleaned.slice(0, 200)}`);
    cleaned = match[0];
  }

  return repairAndParse(cleaned);
}

// JSON.parse fails when the model emits unescaped " inside string values.
// This function recovers by locating the content field boundaries explicitly,
// escaping bare quotes within it, then re-parsing the reconstructed JSON.
function repairAndParse(text) {
  try {
    return JSON.parse(text);
  } catch (_) {}

  const contentKeyIdx = text.indexOf('"content":');
  const publishedAtIdx = text.lastIndexOf('"publishedAt"');
  if (contentKeyIdx === -1 || publishedAtIdx === -1) {
    throw new Error('Could not locate content/publishedAt fields in response');
  }

  let contentStart = contentKeyIdx + '"content":'.length;
  while (contentStart < text.length && /\s/.test(text[contentStart])) contentStart++;
  if (text[contentStart] !== '"') throw new Error('Unexpected character at content field start');
  contentStart++;

  let closingQuote = publishedAtIdx - 1;
  while (closingQuote > contentStart && /[\s,]/.test(text[closingQuote])) closingQuote--;
  if (text[closingQuote] !== '"') throw new Error('Could not find closing quote for content field');

  const contentRaw = text.slice(contentStart, closingQuote);
  // Escape bare double quotes (skip already-escaped ones)
  const escapedContent = contentRaw.replace(/(?<!\\)"/g, '\\"');

  const reconstructed =
    text.slice(0, contentKeyIdx) +
    '"content": "' + escapedContent + '"' +
    text.slice(closingQuote + 1);

  return JSON.parse(reconstructed);
}

function insertIntoSeedFile(post) {
  const seedContent = fs.readFileSync(SEED_PATH, 'utf8');

  // Escape chars that would break a JS template literal
  const escapedContent = post.content
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$\{/g, '\\${');

  // All existing entries end with trailing commas, so just prepend the new object
  const entry = [
    '  {',
    `    title: ${JSON.stringify(post.title)},`,
    `    slug: ${JSON.stringify(post.slug)},`,
    `    meta_description: ${JSON.stringify(post.metaDescription)},`,
    '    published: true,',
    `    content: \`${escapedContent}\`,`,
    '  },',
  ].join('\n');

  // The POSTS array always closes with \n]; — insert the new entry before it
  const marker = '\n];';
  const idx = seedContent.lastIndexOf(marker);
  if (idx === -1) throw new Error('Cannot locate end of POSTS array in seed-blog-posts.js');

  fs.writeFileSync(SEED_PATH, seedContent.slice(0, idx) + '\n' + entry + seedContent.slice(idx));
}

main().catch(err => {
  console.error('\nFailed:', err.message);
  process.exit(1);
});
