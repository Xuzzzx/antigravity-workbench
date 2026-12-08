#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT, 'site');
const CATALOG_PATH = path.join(SITE_DIR, 'data', 'catalog.json');

const MAX_SINGLE_FILE_BYTES = 50 * 1024 * 1024; // 50 MB safety limit (GitHub limit 100 MB)
const FORBIDDEN_FILE_PATTERNS = [/^\.env(\.|$)/i, /\.pem$/i, /\.key$/i, /credentials\.json$/i, /id_rsa/i];

const errors = [];
const checks = [];

function pass(msg) {
  checks.push(`PASS: ${msg}`);
}
function fail(msg) {
  errors.push(`FAIL: ${msg}`);
}

function checkFileExists(relPath, context) {
  if (!relPath) return;
  if (relPath.startsWith('http://') || relPath.startsWith('https://')) return;
  if (relPath.startsWith('/')) {
    fail(`${context}: uses root-absolute path "${relPath}" (breaks GitHub Pages subpath hosting)`);
    return;
  }
  const abs = path.resolve(SITE_DIR, relPath);
  if (!fs.existsSync(abs)) {
    fail(`${context}: missing target file "${relPath}"`);
  }
}

function walkSite(dir) {
  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      count += walkSite(full);
    } else {
      count += 1;
      for (const pat of FORBIDDEN_FILE_PATTERNS) {
        if (pat.test(entry.name)) {
          fail(`Forbidden sensitive filename detected in site/: ${path.relative(SITE_DIR, full)}`);
        }
      }
      const st = fs.statSync(full);
      if (st.size > MAX_SINGLE_FILE_BYTES) {
        fail(`File exceeds 50 MB threshold (${(st.size / 1024 / 1024).toFixed(1)} MB): ${path.relative(SITE_DIR, full)}`);
      }
    }
  }
  return count;
}

// 1. Check required static site infrastructure files
for (const req of ['index.html', 'robots.txt', '.nojekyll', 'data/catalog.json']) {
  const abs = path.join(SITE_DIR, req);
  if (!fs.existsSync(abs)) {
    fail(`Missing required site file: site/${req}`);
  } else {
    pass(`site/${req} exists`);
  }
}

// 2. Check noindex in index.html & robots.txt
if (fs.existsSync(path.join(SITE_DIR, 'index.html'))) {
  const idx = fs.readFileSync(path.join(SITE_DIR, 'index.html'), 'utf8');
  if (/noindex/i.test(idx)) {
    pass('site/index.html declares noindex robots meta');
  } else {
    fail('site/index.html is missing noindex robots meta tag');
  }
}
if (fs.existsSync(path.join(SITE_DIR, 'robots.txt'))) {
  const rob = fs.readFileSync(path.join(SITE_DIR, 'robots.txt'), 'utf8');
  if (/Disallow:\s*\//i.test(rob)) {
    pass('site/robots.txt blocks crawler indexing');
  } else {
    fail('site/robots.txt does not contain Disallow: /');
  }
}

// 3. Validate catalog.json references
if (fs.existsSync(CATALOG_PATH)) {
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  if (!Array.isArray(catalog.items) || catalog.items.length === 0) {
    fail('catalog.json contains zero items');
  } else {
    pass(`catalog.json loaded with ${catalog.items.length} items`);
  }

  if (catalog.site?.icon) {
    checkFileExists(catalog.site.icon, 'site.icon');
  }

  for (const item of catalog.items || []) {
    if (item.primary?.path) checkFileExists(item.primary.path, `${item.id}.primary`);
    for (const v of item.variants || []) checkFileExists(v.path, `${item.id}.variant(${v.label})`);
    for (const g of item.gallery || []) checkFileExists(g.path, `${item.id}.gallery(${g.title})`);
    for (const d of item.docs || []) checkFileExists(d.path, `${item.id}.doc(${d.label})`);
    for (const dl of item.downloads || []) checkFileExists(dl.path, `${item.id}.download(${dl.label})`);
  }

  // 4. Verify IS6335 copied HTML Student ID redaction
  const is6335Html = path.join(SITE_DIR, 'items', 'is6335-hk-air-quality', 'report.html');
  if (fs.existsSync(is6335Html)) {
    const content = fs.readFileSync(is6335Html, 'utf8');
    if (/(?:Student\s*ID|SID|学号)\s*[:：]\s*\d{5,12}/i.test(content)) {
      fail('IS6335 report.html still contains unredacted numeric Student ID!');
    } else if (/Student\s*ID:\s*\[Redacted\]/i.test(content)) {
      pass('IS6335 report.html Student ID is properly redacted');
    }
  }
}

// 5. Walk site/ for oversized or forbidden files
const totalWalked = walkSite(SITE_DIR);
pass(`Scanned ${totalWalked} files in site/ — no sensitive filenames or >50 MB files`);

console.log('\n=== Workbench Verification Report ===');
for (const c of checks) console.log(' ', c);
if (errors.length > 0) {
  console.error('\nVerification FAILED:');
  for (const e of errors) console.error(' ', e);
  process.exit(1);
}
console.log('\nAll checks PASSED!');
