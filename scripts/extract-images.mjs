#!/usr/bin/env node
/* Images are stored as base64 text in assets-src/ because the GitHub
 * connector cannot push binary files. At build time this step decodes
 * them into real separate WebP files under dist/img/, so browsers only
 * download the images a page actually renders (lazy ones on scroll,
 * mobile hero on phones, desktop hero on desktop) instead of one
 * multi-megabyte JS bundle on every page. */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'dist', 'img');
mkdirSync(outDir, { recursive: true });
let count = 0, bytes = 0;
for (const file of readdirSync(join(root, 'assets-src')).filter(f => f.endsWith('.js'))) {
  const text = readFileSync(join(root, 'assets-src', file), 'utf8');
  for (const m of text.matchAll(/"([^"]+)":\s*"data:image\/(\w+);base64,([^"]+)"/g)) {
    const buf = Buffer.from(m[3], 'base64');
    writeFileSync(join(outDir, `${m[1]}.${m[2]}`), buf);
    count++; bytes += buf.length;
  }
}
if (!count) { console.error('extract-images: no images found'); process.exit(1); }
console.log(`extract-images: wrote ${count} image files, ${bytes} bytes`);

// Favicon set (Siddharth supplied Buffu icon, 29 Dec 2026), stored as base64 text for the same
// connector reason, decoded to real .ico/.png files in dist root.
const favicons = JSON.parse(readFileSync(join(root, 'assets-src', 'favicon.json'), 'utf8'));
for (const [name, b64] of Object.entries(favicons)) {
  writeFileSync(join(root, 'dist', name), Buffer.from(b64, 'base64'));
}
console.log(`extract-images: wrote ${Object.keys(favicons).length} favicon files`);
// Point every built HTML page (home, guides, buffu, loyalty) at the new
// PNG favicon set, replacing the old SVG icon links.
const iconLinks = [
  '<link rel="icon" href="/favicon.ico?v=20261229-buffuicon" sizes="16x16 24x24 32x32 48x48 64x64">',
  '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png?v=20261229-buffuicon">',
  '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=20261229-buffuicon">',
  '<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png?v=20261229-buffuicon">',
  '<link rel="icon" type="image/png" sizes="64x64" href="/favicon-64.png?v=20261229-buffuicon">',
  '<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png?v=20261229-buffuicon">',
  '<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png?v=20261229-buffuicon">',
  '<link rel="icon" type="image/png" sizes="512x512" href="/favicon-512.png?v=20261229-buffuicon">',
  '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=20261229-buffuicon">',
].join('\n');
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (name.endsWith('.html')) {
      let html = readFileSync(full, 'utf8');
      const before = html;
      html = html.replace(/<link rel="(?:shortcut )?icon"[^>]*>\n?/g, '');
      html = html.replace(/<link rel="apple-touch-icon"[^>]*>\n?/g, '');
      html = html.replace(/<link rel="manifest"[^>]*>/, '<link rel="manifest" href="/site.webmanifest?v=20261229-buffuicon">');
      if (!html.includes('/favicon.ico')) {
        if (html.includes('rel="manifest"')) html = html.replace(/(<link rel="manifest"[^>]*>)/, iconLinks + '\n$1');
        else html = html.replace('</head>', iconLinks + '\n</head>');
      }
      if (html !== before) writeFileSync(full, html);
    }
  }
}
walk(join(root, 'dist'));
