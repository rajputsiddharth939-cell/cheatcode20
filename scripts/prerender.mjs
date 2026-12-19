#!/usr/bin/env node
/*
 * Phase 1 SEO prerender (no new dependencies).
 *
 * The storefront is a client-rendered SPA: every clean URL serves the same
 * shell and JS renders the view, title, meta and canonical. Crawlers that
 * do not run JS therefore saw homepage metadata for /shop, /faq and every
 * flavour page.
 *
 * This post-build step writes a static snapshot per route into dist/:
 *   dist/index.html                 (home, updated in place)
 *   dist/shop/index.html, dist/faq/index.html, dist/flavour/<slug>/index.html, ...
 * Each snapshot is the exact same app shell (same inline JS/CSS, cart and
 * checkout untouched) with:
 *   - per-route <title>, meta description, canonical, OG/Twitter tags
 *   - a static, semantic content block inside <main id="main"> (H1, copy,
 *     internal links) that the app's render() replaces on load, so users
 *     get the identical SPA and non-JS crawlers get real page content
 *   - Product/Offer schema on flavour pages using verified facts only
 *     (no ratings, no availability claim in the static snapshot; the app
 *     sets live availability from stock state when JS runs)
 *
 * Vercel serves static files before rewrites, so /shop serves
 * dist/shop/index.html; the existing vercel.json rewrites remain as a
 * fallback for any route without a snapshot. Hash navigation (#/shop),
 * cart and checkout behaviour are unchanged.
 *
 * Keep ROUTES titles/descriptions in sync with the Pages definitions in
 * index.html.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const shellPath = join(dist, 'index.html');
if (!existsSync(shellPath)) {
  console.error('prerender: dist/index.html not found — run vite build first');
  process.exit(1);
}
const shell = readFileSync(shellPath, 'utf8');
const SITE = 'https://houseofcheatcode.com';

const FLAVOURS = [
  { slug: 'belgian-chocolate', name: 'Belgian Chocolate', short: 'Deep, dark and properly chocolatey.', desc: 'Rich chocolate ice cream for people who take chocolate seriously. Dense, dark, zero apologies.' },
  { slug: 'vanilla-crunch', name: 'Vanilla Crunch', short: 'Creamy vanilla with a buttery, golden crunch.', desc: 'The classic, upgraded. Smooth vanilla ice cream folded through with crunchy golden bits in every spoon.' },
  { slug: 'guava-chilli', name: 'Guava Chilli', short: 'Pink guava with a slow chilli kick.', desc: 'Sweet, fruity guava with a hit of chilli that shows up late and stays.' },
  { slug: 'blueberry-cheesecake', name: 'Blueberry Cheesecake', short: 'Tangy cheesecake, blueberry swirl, biscuit bits.', desc: 'Cheesecake ice cream rippled with blueberry and crumbly biscuit. Dessert inside a dessert.' },
  { slug: 'midnight-cookies', name: 'Midnight Cookies', short: 'Cookies and cream for after hours.', desc: 'Creamy base loaded with dark cookie pieces. Built for 1 a.m. and every hour around it.' },
];

const facts = `<p><strong>In every tub:</strong> 8-10g protein per 100 ml tub, zero added sugar, high fibre. Real ice cream made with milk and whey protein concentrate, real milk and butter, and no palm or vegetable oil.</p>
<p><strong>Price:</strong> MRP ₹149 per tub, current offer price ₹99 per tub. Packs of 3, 6, 9 or 12 tubs (₹297 / ₹594 / ₹891 / ₹1,188); mix flavours in one box.</p>
<p><strong>Delivery:</strong> currently delivering in Ahmedabad. Delivery is ₹60 for 3-tub and 6-tub orders and free for 9-tub and 12-tub orders.</p>`;

const flavourLinks = `<h2>CHEATCODE flavours</h2><ul>${FLAVOURS.map(f =>
  `<li><a href="/flavour/${f.slug}">${f.name} protein ice cream</a> — ${f.short}</li>`).join('')}</ul>`;

const keyLinks = `<p><a href="/shop">Shop healthy protein ice cream in Ahmedabad</a> · <a href="/build">Build your own box</a> · <a href="/faq">Protein ice cream FAQ</a> · <a href="/guides/protein-ice-cream">What is protein ice cream?</a> · <a href="/guides/no-added-sugar-ice-cream">No added sugar ice cream guide</a></p>`;

const wrap = inner => `<section class="sec"><div class="wrap">${inner}</div></section>`;

const ROUTES = [
  {
    path: '/', out: 'index.html',
    title: 'CHEATCODE | Better Indulgence — High Protein Ice Cream in Ahmedabad',
    desc: 'CHEATCODE is a better indulgence brand, starting with real ice cream: 8-10g protein per 100 ml tub, high fibre and zero added sugar. Five flavours, currently delivering in Ahmedabad. Packs of 3, 6, 9 or 12, or build your own box.',
    body: wrap(`<h1>CHEATCODE — healthy protein ice cream in Ahmedabad</h1>
<p>CHEATCODE is a better-for-you indulgence brand — Better Indulgence — starting with high protein ice cream that tastes like ice cream first. Cheat without regret.</p>
${facts}${flavourLinks}${keyLinks}`),
  },
  {
    path: '/shop', out: 'shop/index.html',
    title: 'Buy Healthy Protein Ice Cream in Ahmedabad | CHEATCODE',
    desc: 'Order CHEATCODE healthy protein ice cream in Ahmedabad: five flavours, 8-10g protein per 100 ml tub, high fibre, zero added sugar. MRP ₹149 per tub, current offer price ₹99. Packs of 3, 6, 9 or 12 tubs.',
    body: wrap(`<h1>Shop protein ice cream</h1>
<p>Order CHEATCODE healthy ice cream in Ahmedabad. Five flavours, each with 8-10g protein per 100 ml tub, high fibre and zero added sugar.</p>
${facts}${flavourLinks}${keyLinks}`),
  },
  {
    path: '/build', out: 'build/index.html',
    title: 'Build Your Own Protein Ice Cream Box | CHEATCODE',
    desc: 'Mix any CHEATCODE flavours into one box of 3, 6, 9 or 12 tubs. 8-10g protein per 100 ml tub, high fibre, zero added sugar. MRP ₹149 per tub, current offer price ₹99.',
    body: wrap(`<h1>Build your own protein ice cream box</h1>
<p>Mix any CHEATCODE flavours into one box of 3, 6, 9 or 12 tubs and have it delivered in Ahmedabad.</p>
${facts}${flavourLinks}${keyLinks}`),
  },
  {
    path: '/why', out: 'why/index.html',
    title: 'Why CHEATCODE | Healthy Ice Cream, Better Indulgence',
    desc: 'Why CHEATCODE: Better Indulgence, starting with ice cream. 8-10g protein per 100 ml tub, zero added sugar, high fibre. Real ice cream with nothing to talk yourself out of.',
    body: wrap(`<h1>Why CHEATCODE</h1>
<p>Most “healthy” desserts taste like a compromise. CHEATCODE is Better Indulgence: real ice cream first, with 8-10g protein per 100 ml tub, zero added sugar and high fibre — nothing to talk yourself out of.</p>
${facts}${flavourLinks}${keyLinks}`),
  },
  {
    path: '/about', out: 'about/index.html',
    title: 'About CHEATCODE | Better Indulgence Brand from Ahmedabad',
    desc: 'CHEATCODE is a better indulgence brand, starting with ice cream. 8-10g protein per 100 ml tub, high fibre, zero added sugar, and no boring compromises.',
    body: wrap(`<h1>About CHEATCODE</h1>
<p>CHEATCODE is a better indulgence brand from Ahmedabad, starting with healthy protein ice cream. The philosophy is simple: you can cheat without regret.</p>
${facts}${flavourLinks}${keyLinks}`),
  },
  {
    path: '/faq', out: 'faq/index.html',
    title: 'Protein Ice Cream FAQ | CHEATCODE',
    desc: 'CHEATCODE FAQ: Better Indulgence, 8-10g protein, zero added sugar, 100 ml tubs, flavours, MRP and offer prices, Ahmedabad delivery, storage, payments and returns.',
    body: wrap(`<h1>Protein ice cream FAQ</h1>
<p>Straight answers about CHEATCODE high protein ice cream: protein, added sugar, tub size, flavours, price, Ahmedabad delivery, storage, payments and returns.</p>
${facts}${flavourLinks}${keyLinks}`),
  },
  {
    path: '/contact', out: 'contact/index.html',
    title: 'Contact | CHEATCODE',
    desc: 'Contact CHEATCODE for orders, collabs and stockists. Healthy protein ice cream, currently delivering in Ahmedabad.',
    body: wrap(`<h1>Contact CHEATCODE</h1>
<p>Orders, collabs, stockists, or just a strong opinion about Guava Chilli. Email <a href="mailto:hello@houseofcheatcode.com">hello@houseofcheatcode.com</a> or find us on Instagram <a href="https://www.instagram.com/houseofcheatcode/">@houseofcheatcode</a>.</p>
${keyLinks}`),
  },
  {
    path: '/privacy', out: 'privacy/index.html',
    title: 'Privacy Policy | CHEATCODE',
    desc: 'CHEATCODE privacy policy.',
    body: wrap(`<h1>Privacy Policy</h1><p>How CHEATCODE collects and uses your data when you order healthy protein ice cream in Ahmedabad.</p>${keyLinks}`),
  },
  {
    path: '/terms', out: 'terms/index.html',
    title: 'Terms & Conditions | CHEATCODE',
    desc: 'CHEATCODE terms and conditions.',
    body: wrap(`<h1>Terms &amp; Conditions</h1><p>The terms for ordering CHEATCODE ice cream: pricing (MRP ₹149 per 100 ml tub, current offer price ₹99), Ahmedabad delivery, payments and storage.</p>${keyLinks}`),
  },
  {
    path: '/returns', out: 'returns/index.html',
    title: 'No Return Policy | CHEATCODE',
    desc: 'CHEATCODE no return policy.',
    body: wrap(`<h1>No Return Policy</h1><p>Because CHEATCODE is a frozen food product, we do not accept returns or exchanges after delivery.</p>${keyLinks}`),
  },
  ...FLAVOURS.map(f => ({
    path: `/flavour/${f.slug}`, out: `flavour/${f.slug}/index.html`,
    title: `${f.name} Protein Ice Cream — 8-10g Protein, No Added Sugar | CHEATCODE`,
    desc: `${f.name} protein ice cream by CHEATCODE: ${f.short} 8-10g protein per 100 ml tub, high fibre, zero added sugar. MRP ₹149 per tub, current offer price ₹99. Delivering in Ahmedabad in packs of 3, 6, 9 or 12.`,
    body: wrap(`<p><a href="/shop">Shop</a> / ${f.name}</p>
<h1>${f.name} protein ice cream</h1>
<p>${f.desc}</p>
${facts}
<h2>More flavours</h2><ul>${FLAVOURS.filter(o => o.slug !== f.slug).map(o =>
      `<li><a href="/flavour/${o.slug}">${o.name} protein ice cream</a> — ${o.short}</li>`).join('')}</ul>
${keyLinks}`),
    product: f,
  })),
];

const escAttr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function productSchema(f) {
  return {
    '@context': 'https://schema.org', '@type': 'Product',
    '@id': `${SITE}/flavour/${f.slug}#product`,
    name: `CHEATCODE ${f.name}`,
    description: `${f.name} protein ice cream. ${f.desc} 8-10g protein per 100 ml tub, zero added sugar, high fibre. MRP ₹149 per tub, current offer price ₹99.`,
    image: [`${SITE}/images/${f.slug}.webp`], sku: f.slug, size: '100 ml',
    brand: { '@type': 'Brand', name: 'CHEATCODE' },
    offers: {
      '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: 297, highPrice: 1188, offerCount: 4,
      priceSpecification: {
        '@type': 'UnitPriceSpecification', price: 99, priceCurrency: 'INR',
        referenceQuantity: { '@type': 'QuantitativeValue', value: 100, unitCode: 'MLT' },
      },
      url: `${SITE}/flavour/${f.slug}`,
    },
  };
}

function breadcrumb(route) {
  const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` }];
  if (route.product) {
    items.push({ '@type': 'ListItem', position: 2, name: 'Shop', item: `${SITE}/shop` });
    items.push({ '@type': 'ListItem', position: 3, name: route.product.name, item: SITE + route.path });
  } else if (route.path !== '/') {
    items.push({ '@type': 'ListItem', position: 2, name: route.title.split('|')[0].trim(), item: SITE + route.path });
  }
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items };
}

let written = 0;
for (const route of ROUTES) {
  const url = SITE + route.path;
  let html = shell;
  const setTag = (re, replacement, label) => {
    if (!re.test(html)) throw new Error(`prerender ${route.path}: pattern not found: ${label}`);
    html = html.replace(re, replacement);
  };
  setTag(/<title>[^<]*<\/title>/, `<title>${escAttr(route.title)}</title>`, 'title');
  setTag(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escAttr(route.desc)}">`, 'description');
  setTag(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`, 'canonical');
  html = html.replace(/(<link rel="alternate" hreflang="(?:en-IN|x-default)" href=")[^"]*(")/g, `$1${url}$2`);
  setTag(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`, 'og:url');
  setTag(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escAttr(route.title)}">`, 'og:title');
  setTag(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escAttr(route.desc)}">`, 'og:description');
  setTag(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${escAttr(route.title)}">`, 'twitter:title');
  setTag(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${escAttr(route.desc)}">`, 'twitter:description');
  if (route.product) {
    const ld = JSON.stringify(productSchema(route.product));
    setTag(/<script type="application\/ld\+json" id="ld">[\s\S]*?<\/script>/,
      `<script type="application/ld+json" id="ld">${ld}</script>`, 'product schema');
  }
  // Breadcrumb schema (extra block; app JS does not touch it)
  html = html.replace('</head>',
    `<script type="application/ld+json" id="breadcrumb-schema">${JSON.stringify(breadcrumb(route))}</script>\n</head>`);
  // Static content inside <main>: replaces the generic <noscript> block.
  // render() overwrites #main innerHTML on load, so the SPA is unchanged.
  setTag(/<main id="main" tabindex="-1">[\s\S]*?<\/noscript>/,
    `<main id="main" tabindex="-1">\n${route.body}\n<noscript><p>CHEATCODE healthy protein ice cream in Ahmedabad — enable JavaScript to order, or email hello@houseofcheatcode.com.</p></noscript>`,
    'main static content');
  const outPath = join(dist, route.out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, html);
  written++;
  console.log(`prerender ${route.path} -> dist/${route.out}`);
}
console.log(`prerender: ${written} routes written`);
