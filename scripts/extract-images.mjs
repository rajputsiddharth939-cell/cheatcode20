#!/usr/bin/env node
/* Images are stored as base64 text in assets-src/ because the GitHub
 * connector cannot push binary files. At build time this step decodes
 * them into real separate WebP files under dist/img/, so browsers only
 * download the images a page actually renders (lazy ones on scroll,
 * mobile hero on phones, desktop hero on desktop) instead of one
 * multi-megabyte JS bundle on every page. */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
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
