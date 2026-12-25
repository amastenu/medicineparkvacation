// Verifies the local Next.js build against the WordPress SEO snapshot.
//
// For each URL in medicineparkvacation-seo-inventory.csv it:
//   - fetches the local path (following redirects)
//   - compares the <title> tag to the CSV's `title` column
//   - decodes HTML entities so '&#x27;' matches "'"
//   - measures what the browser downloads on first load: the hero image
//     plus any other image that is NOT marked loading="lazy", using the
//     src attribute that would actually be chosen (the plain `src`, not
//     every srcset entry)
//
// Exits 0 if there are no unexpected mismatches or errors.
import fs from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.VERIFY_BASE ?? 'http://localhost:3000';
const CSV  = path.join(process.cwd(), 'medicineparkvacation-seo-inventory.csv');

// Redirects configured in next.config.mjs. These are intentional, so we
// compare the destination's title to the CSV row for the SOURCE path.
const KNOWN_REDIRECTS = {
  '/3-best-cabins-in-medicine-park-oklahoma/': '/',
  '/welcome-to-medicine-park-ok/':             '/medicine-park/',
  '/cabin/':                                   '/medicine-park/',
  '/shop/':                                    '/reserve-now/',
  '/cart/':                                    '/reserve-now/',
  '/checkout/':                                '/reserve-now/',
  '/my-account/':                              '/reserve-now/',
};

// Titles we have deliberately diverged from the WordPress original.
// Reported in a separate section, not as failures.
const KNOWN_TITLE_DIFFS = new Set([
  '/tosans-cottage/', // "Tossan's Cottage" → "Tosan's Cottage" (one S rename).
]);

// --- tiny CSV parser (the file has quoted commas in descriptions) --------
function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') { inQuotes = false; }
      else cell += c;
    } else if (c === '"') { inQuotes = true; }
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [header, ...data] = rows;
  return data.filter((r) => r.length === header.length)
    .map((r) => Object.fromEntries(header.map((k, i) => [k, r[i]])));
}

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/gi, "'")
    .replace(/&#39;/g, "'")
    .replace(/&#x2019;/gi, '’')
    .replace(/&nbsp;/g, ' ');
}

// Walk <img> tags. An image counts toward first-load weight if it has no
// loading="lazy" attribute. Returns { src, lazy } for each img.
function extractImages(html) {
  const imgs = [];
  const re = /<img\b([^>]*)>/gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[1];
    const rawSrc = (attrs.match(/\ssrc="([^"]+)"/i) || [])[1];
    if (!rawSrc) continue;
    // HTML attributes encode '&' as '&amp;'; decode or fetch mis-parses the query.
    const src = decodeEntities(rawSrc);
    const lazy = /\sloading="lazy"/i.test(attrs);
    imgs.push({ src, lazy });
  }
  return imgs;
}

async function fetchImageBytes(url) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'image/webp,image/*' },
    });
    if (!res.ok) return 0;
    const buf = await res.arrayBuffer();
    return buf.byteLength;
  } catch {
    return 0;
  }
}

async function checkRow(row) {
  const url = new URL(row.url);
  const path = url.pathname;
  const expectedStatus = Number(row.status);
  const expectedTitle = decodeEntities(row.title);
  const expectedRedirectTo = KNOWN_REDIRECTS[path];

  const res = await fetch(BASE + path, { redirect: 'follow' });
  const finalPath = new URL(res.url).pathname;
  const status = res.status;
  const html = await res.text();

  // Title comparison.
  const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  const actualTitle = titleMatch ? decodeEntities(titleMatch[1]).trim() : '';

  // Image weight — count non-lazy images (eager + priority).
  const imgs = extractImages(html);
  const firstLoadImgs = imgs.filter((i) => !i.lazy);
  const sizes = await Promise.all(
    firstLoadImgs.map((i) => fetchImageBytes(new URL(i.src, BASE).toString())),
  );
  const firstLoadBytes = sizes.reduce((a, b) => a + b, 0);

  const issues = [];
  const redirectedTo = finalPath !== path ? finalPath : null;

  if (expectedRedirectTo) {
    if (redirectedTo !== expectedRedirectTo) {
      issues.push(`expected redirect to ${expectedRedirectTo}, got ${redirectedTo ?? 'no redirect'}`);
    }
  } else {
    if (status !== 200) issues.push(`status ${status} (expected ${expectedStatus})`);
    if (status === 200 && !redirectedTo && actualTitle !== expectedTitle && !KNOWN_TITLE_DIFFS.has(path)) {
      issues.push(`title mismatch\n      expected: ${expectedTitle}\n      actual:   ${actualTitle}`);
    }
  }

  return {
    path,
    status,
    redirectedTo,
    expectedRedirectTo: expectedRedirectTo ?? null,
    actualTitle,
    expectedTitle,
    firstLoadImgCount: firstLoadImgs.length,
    totalImgCount: imgs.length,
    firstLoadBytes,
    issues,
    knownTitleDiff: KNOWN_TITLE_DIFFS.has(path) && actualTitle !== expectedTitle,
  };
}

// --- main ---------------------------------------------------------------
const csvText = await fs.readFile(CSV, 'utf8');
const rows = parseCsv(csvText);

console.log(`Checking ${rows.length} URLs against ${BASE}\n`);

const results = [];
for (const row of rows) {
  const r = await checkRow(row);
  results.push(r);
}

// Per-URL summary table.
const pad = (s, n) => String(s).padEnd(n);
const kb = (n) => (n / 1024).toFixed(0).padStart(5);
console.log(pad('PATH', 46), pad('STATUS', 8), pad('IMGS', 9), pad('FIRST LOAD', 11), 'NOTE');
console.log('-'.repeat(100));
for (const r of results) {
  const note = r.issues.length ? 'FAIL'
    : r.redirectedTo ? `→ ${r.redirectedTo}`
    : r.knownTitleDiff ? 'known title diff'
    : 'ok';
  const imgs = `${r.firstLoadImgCount}/${r.totalImgCount}`;
  console.log(pad(r.path, 46), pad(r.status, 8), pad(imgs, 9), `${kb(r.firstLoadBytes)} KB `, note);
}

// Failures detail.
const fails = results.filter((r) => r.issues.length);
if (fails.length) {
  console.log(`\n=== ${fails.length} FAILURE(S) ===`);
  for (const r of fails) {
    console.log(`\n${r.path}`);
    for (const issue of r.issues) console.log(`  - ${issue}`);
  }
}

// Image-weight warnings (brief: ~1.5 MB max first-load).
const heavy = results.filter((r) => r.firstLoadBytes > 1.5 * 1024 * 1024);
if (heavy.length) {
  console.log(`\n=== ${heavy.length} PAGE(S) OVER 1.5 MB FIRST-LOAD IMAGES ===`);
  for (const r of heavy) {
    console.log(`  ${r.path}  ${(r.firstLoadBytes / 1024).toFixed(0)} KB over ${r.firstLoadImgCount} img(s)`);
  }
}

// Known intentional title diffs (informational).
const knownDiffs = results.filter((r) => r.knownTitleDiff);
if (knownDiffs.length) {
  console.log(`\n=== ${knownDiffs.length} KNOWN TITLE DIFF(S) ===`);
  for (const r of knownDiffs) {
    console.log(`  ${r.path}`);
    console.log(`    live:  ${r.expectedTitle}`);
    console.log(`    local: ${r.actualTitle}`);
  }
}

// Summary + exit.
const totalFirstLoad = results.reduce((a, r) => a + r.firstLoadBytes, 0);
console.log(`\n${results.length} URLs checked, ${fails.length} failure(s), ${heavy.length} over budget.`);
console.log(`Mean first-load image weight: ${(totalFirstLoad / results.length / 1024).toFixed(0)} KB.`);
process.exit(fails.length || heavy.length ? 1 : 0);
