import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');

const REQUIRED_PAGES = [
  'index.html',
  'docs/index.html',
  'cms/index.html',
  'commerce/index.html',
  'compare/index.html',
  'deploy/index.html',
];

const errors = [];

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full, out);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

if (!fs.existsSync(distDir)) {
  console.error(`verify-dist: missing dist directory at ${distDir}`);
  process.exit(1);
}

for (const rel of REQUIRED_PAGES) {
  const full = path.join(distDir, rel);
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
    errors.push(`Missing or empty required page: dist/${rel}`);
  }
}

const indexPath = path.join(distDir, 'index.html');
if (fs.existsSync(indexPath)) {
  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  for (const marker of ['id="mobile-sidebar-drawer"', 'id="product-mega-menu"', 'data-open="false"']) {
    if (!indexHtml.includes(marker)) {
      errors.push(`dist/index.html missing expected drawer/menu marker: ${marker}`);
    }
  }
  for (const removed of ['data-sc-count', 'data-sc-reveal']) {
    if (indexHtml.includes(removed)) {
      errors.push(`dist/index.html unexpectedly contains removed attribute: ${removed}`);
    }
  }
}

const htmlFiles = walkHtml(distDir);
const assetRe = /\bsrc=["'](\/(?:images|fonts|vendor)\/[^"'?#]+)(?:[?#][^"']*)?["']/g;
const checked = new Set();

for (const file of htmlFiles) {
  const content = fs.readFileSync(file, 'utf8');
  let match;
  while ((match = assetRe.exec(content)) !== null) {
    const assetUrl = match[1];
    if (checked.has(assetUrl)) continue;
    checked.add(assetUrl);
    const assetPath = path.join(distDir, assetUrl.replace(/^\/+/, ''));
    if (!fs.existsSync(assetPath)) {
      const relFile = path.relative(distDir, file);
      errors.push(`Broken asset reference in dist/${relFile}: ${assetUrl}`);
    }
  }
}

if (errors.length > 0) {
  console.error('verify-dist FAILED:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(`verify-dist PASS: ${htmlFiles.length} HTML files, ${checked.size} unique local assets verified, ${REQUIRED_PAGES.length} required pages checked.`);
