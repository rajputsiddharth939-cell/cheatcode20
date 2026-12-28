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
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const shellPath = join(dist, 'index.html');
if (!existsSync(shellPath)) {
  console.error('prerender: dist/index.html not found - run vite build first');
  process.exit(1);
}
const shell = readFileSync(shellPath, 'utf8');
const SITE = 'https://houseofcheatcode.com';

const FLAVOURS = [
  { slug: 'belgian-chocolate', name: 'Belgian Chocolate', price: 149, stock: 'limited', short: 'Deep, dark and properly chocolatey.', desc: 'Rich chocolate ice cream for people who take chocolate seriously. Dense, dark, zero apologies.' },
  { slug: 'vanilla-crunch', name: 'Vanilla Crunch', price: 139, stock: 'limited', short: 'Creamy vanilla with a buttery, golden crunch.', desc: 'The classic, upgraded. Smooth vanilla ice cream folded through with crunchy golden bits in every spoon.' },
  { slug: 'guava-chilli', name: 'Guava Chilli', price: 99, stock: 'in', short: 'Pink guava with a slow chilli kick.', desc: 'Sweet, fruity guava with a hit of chilli that shows up late and stays.' },
  { slug: 'blueberry-cheesecake', name: 'Blueberry Cheesecake', price: 119, stock: 'in', short: 'Tangy cheesecake, blueberry swirl, biscuit bits.', desc: 'Cheesecake ice cream rippled with blueberry and crumbly biscuit. Dessert inside a dessert.' },
  { slug: 'midnight-cookies', name: 'Midnight Cookies', price: 129, stock: 'in', short: 'Cookies and cream for after hours.', desc: 'Creamy base loaded with dark cookie pieces. Built for 1 a.m. and every hour around it.' },
];

const facts = `<p><strong>In every tub:</strong> 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. Real ice cream made with milk and whey protein concentrate, real milk and butter, and no palm or vegetable oil.</p>
<p><strong>Price per 100 ml tub:</strong> Vanilla Crunch ₹139, Belgian Chocolate ₹149, Blueberry Cheesecake ₹119, Guava Chilli ₹99, Midnight Cookies ₹129. Packs and boxes of 3, 6, 9 or 12 tubs; a mixed box is priced as the sum of the tubs you pick.</p>
<p><strong>Delivery:</strong> Ahmedabad only. Get your ice cream in 30 minutes. Delivery is ₹60 for 3-tub and 6-tub orders and free for 9-tub and 12-tub orders. UPI, cards and other online payment methods accepted. COD is not available. WhatsApp support: <a href="/whatsapp">+91 79844 92735</a>. If your order arrives damaged or melted, send us an unboxing video for a same-day return/refund.</p>`;

const flavourLinks = `<h2>CHEATCODE flavours</h2><ul>${FLAVOURS.map(f =>
  `<li><a href="/flavour/${f.slug}">${f.name} protein ice cream</a> - ${f.short}</li>`).join('')}</ul>`;

const keyLinks = `<nav aria-label="Explore CHEATCODE"><p><a href="/shop">Shop healthy protein ice cream in Ahmedabad</a> · <a href="/build">Build your own protein ice cream box</a> · <a href="/reviews">Watch real customer review videos</a> · <a href="/team">Meet the CHEATCODE team</a> · <a href="/about">About CHEATCODE</a> · <a href="/faq">Protein ice cream FAQ</a> · <a href="/contact">Contact CHEATCODE</a> · <a href="/guides/protein-ice-cream">What is protein ice cream?</a> · <a href="/guides/no-added-sugar-ice-cream">No added sugar ice cream guide</a> · <a href="/guides/healthy-dessert-ahmedabad">Healthy dessert in Ahmedabad</a> · <a href="/guides/protein-dessert-after-gym">Protein dessert after gym</a> · <a href="/guides/protein-ice-cream-label-india">Protein ice cream label guide India</a> · <a href="/guides">All CHEATCODE guides</a> · <a href="/guides/healthy-ice-cream-ahmedabad">Healthy ice cream in Ahmedabad</a></p></nav>`;


const FAQ_QA = [
  ['What is CHEATCODE?', 'CHEATCODE is a better indulgence brand, starting with premium high protein ice cream. Each 100 ml tub has 8-10g protein, 3-5g fibre and zero added sugar.'],
  ['How much protein and fibre is in one tub?', 'Every 100 ml CHEATCODE tub contains 8-10g protein and 3-5g fibre.'],
  ['Does CHEATCODE contain added sugar?', 'No sugar is added during making. Every 100 ml tub is zero added sugar, with 8-10g protein and 3-5g fibre. Because the tubs are milk based, they naturally contain some milk sugar, and we say so plainly.'],
  ['How big is one tub?', 'Each CHEATCODE tub is 100 ml.'],
  ['How much does CHEATCODE cost?', 'Prices are per 100 ml tub: Vanilla Crunch ₹139, Belgian Chocolate ₹149, Blueberry Cheesecake ₹119, Guava Chilli ₹99 and Midnight Cookies ₹129. A single-flavour pack costs the tub price multiplied by 3, 6, 9 or 12. A mixed box costs the sum of the tubs you pick. Delivery is ₹60 on 3 and 6 tub boxes and free on 9 and 12 tub boxes.'],
  ['What pack sizes are available?', 'You can order CHEATCODE in packs and boxes of 3, 6, 9 or 12 tubs.'],
  ['Can I mix flavours in one box?', 'Yes. Build Your Box lets you mix flavours while keeping the selected box size at 3, 6, 9 or 12 tubs. The box price is the sum of the tubs you pick.'],
  ['What flavours are available?', 'The current range includes Vanilla Crunch, Belgian Chocolate, Guava Chilli, Blueberry Cheesecake and Midnight Cookies.'],
  ['Where do you deliver, and how fast?', 'Ahmedabad only. Get your ice cream in 30 minutes. We are open 7:00 AM to 8:00 PM, every day.'],
  ['How much is delivery?', 'Delivery is ₹60 for 3-tub and 6-tub orders and FREE for 9-tub and 12-tub orders, within Ahmedabad.'],
  ['How should I store CHEATCODE?', 'Keep CHEATCODE frozen and move it to a freezer promptly after delivery.'],
  ['How do I pay? Is COD available?', 'UPI, cards and other online payment methods are accepted, processed securely through Razorpay. COD is not available. An order is confirmed only after successful payment verification.'],
  ['Can I return CHEATCODE?', 'CHEATCODE does not accept normal returns or exchanges because it is a frozen food product. If your order arrives damaged or melted, send us an unboxing video for a same-day return/refund.'],
  ['What if my order arrives damaged or melted?', 'Send us an unboxing video on WhatsApp at +91 79844 92735, or email hello@houseofcheatcode.com with your order details, for a same-day return/refund.'],
  ['Who leads CHEATCODE?', 'Siddharth Singh Rajput is Founder and CMO and the final decision-maker. Karan Singh Pawar is Co-Founder and CEO. Jignesh Kanubhai Salvi is Chief Brand Officer, Mahek Agrawal is Growth and Community Lead, and Ritika Trivedi is Creative Director.'],
  ["Is CHEATCODE sugar free?", "CHEATCODE is zero added sugar, which is not the same claim as sugar free. No sugar is added during making. The tubs are milk based, and milk naturally contains lactose, a milk sugar, so total sugar on a nutrition panel can still show a number. We state zero added sugar plainly rather than implying there is no sugar of any kind."],
  ["What is CHEATCODE ice cream made from?", "CHEATCODE is milk based with whey protein concentrate, made with real milk and butter. There is no palm or vegetable oil, and no added artificial colours or preservatives per the current formulation. Each 100 ml tub has 8-10g protein, 3-5g fibre and zero added sugar."],
  ["Does CHEATCODE deliver outside Ahmedabad?", "No. CHEATCODE delivers in Ahmedabad only, in 30 minutes, between 7 AM and 8 PM every day. If you are outside Ahmedabad, we cannot deliver to you yet. Ahmedabad first, then national."],
  ["Who is Buffu?", "Buffu is the white polar bear mascot of CHEATCODE, wearing a red scarf, black sunglasses and red shoes. He is not a panda. Buff stands for strength, muscle and a gaming power up, and the u gives him an apna Indian nickname feel. Meet Buffu at houseofcheatcode.com/buffu."],
  ["Who founded CHEATCODE?", "CHEATCODE was founded in Ahmedabad by Siddharth Singh Rajput, Founder and CMO, and Karan Singh Pawar, Co-Founder and CEO. The team also includes Jignesh Kanubhai Salvi, Chief Brand Officer, Mahek Agrawal, Growth and Community Lead, and Ritika Trivedi, Creative Director."],
  ["What is Cheaters Club?", "Cheaters Club is the free CHEATCODE loyalty programme on this website. Join free, and every successful paid order adds one tick to your member card. Five ticks unlock one free 100 ml tub with your next paid order in Ahmedabad. Join at houseofcheatcode.com/cheaters-club."],
  ["Is CHEATCODE a healthy ice cream or a protein supplement?", "CHEATCODE is ice cream first. It is built to taste like a proper cheat, with 8-10g protein, 3-5g fibre and zero added sugar in every 100 ml tub. It is dessert that fits a better routine, not a meal replacement or a full protein plan."],
  ["Which CHEATCODE flavour should I try first?", "Start with contrast. Guava Chilli at Rs 99 is bright and tangy with a chilli kick. Belgian Chocolate at Rs 149 is deep and dark. Vanilla Crunch at Rs 139 is creamy with a golden crunch. A mixed box of 3, 6, 9 or 12 tubs lets you taste across flavours, priced as the sum of the tubs you pick."],
  ['How can I contact CHEATCODE?', 'WhatsApp us on +91 79844 92735, email hello@houseofcheatcode.com, or follow @houseofcheatcode on Instagram.'],
];
const faqBody = FAQ_QA.map(([q, a]) => `<h2>${q}</h2><p>${a}</p>`).join('\n');
const directAnswers = `<h2>CHEATCODE in short</h2><p>CHEATCODE is Better Indulgence, starting with high protein ice cream. Every 100 ml tub has 8-10g protein, 3-5g fibre and zero added sugar. Prices per tub are Vanilla Crunch ₹139, Belgian Chocolate ₹149, Blueberry Cheesecake ₹119, Guava Chilli ₹99 and Midnight Cookies ₹129. Delivery is Ahmedabad only in 30 minutes between 7 AM and 8 PM, ₹60 for 3 or 6 tubs and free for 9 or 12 tubs. UPI, cards and other online payments are accepted. COD is not available. Buffu, the white polar bear mascot, guards every box.</p>`;

/* Homepage snapshot is gram-free to match the visible homepage.
   Other routes keep the exact gram facts above. */
const homeFacts = `<p><strong>In every tub:</strong> high protein and high fibre in every 100 ml tub, zero added sugar. Real ice cream made with milk and whey protein concentrate, real milk and butter, and no palm or vegetable oil.</p>
<p><strong>Price per 100 ml tub:</strong> Vanilla Crunch ₹139, Belgian Chocolate ₹149, Blueberry Cheesecake ₹119, Guava Chilli ₹99, Midnight Cookies ₹129. Packs and boxes of 3, 6, 9 or 12 tubs; a mixed box is priced as the sum of the tubs you pick.</p>
<p><strong>Delivery:</strong> Ahmedabad only. Get your ice cream in 30 minutes. Delivery is ₹60 for 3-tub and 6-tub orders and free for 9-tub and 12-tub orders. UPI, cards and other online payment methods accepted. COD is not available. WhatsApp support: <a href="/whatsapp">+91 79844 92735</a>. If your order arrives damaged or melted, send us an unboxing video for a same-day return/refund.</p>`;
const homeDirectAnswers = `<h2>CHEATCODE in short</h2><p>CHEATCODE is Better Indulgence, starting with high protein ice cream. Every 100 ml tub is high in protein and fibre, with zero added sugar. Prices per tub are Vanilla Crunch ₹139, Belgian Chocolate ₹149, Blueberry Cheesecake ₹119, Guava Chilli ₹99 and Midnight Cookies ₹129. Delivery is Ahmedabad only in 30 minutes between 7 AM and 8 PM, ₹60 for 3 or 6 tubs and free for 9 or 12 tubs. UPI, cards and other online payments are accepted. COD is not available. Buffu, the white polar bear mascot, guards every box.</p>`;

/* Refresh fix: the static SEO snapshot must never flash on screen while the
   large app script parses. A branded boot loader covers the viewport and the
   snapshot stays visibility:hidden until render() replaces <main>. No-JS
   visitors and crawlers still get the full content via <noscript>. If the
   app script fails, CSS reveals the snapshot after 6 seconds. */
const bootLoader = `<div id="cc-boot" aria-hidden="true" style="position:fixed;inset:0;z-index:900;background:#fff;display:grid;place-items:center"><div style="display:grid;justify-items:center;gap:18px;width:min(62vw,340px)"><img src="/logo.svg" alt="" style="width:100%;height:auto;display:block"><div style="height:4px;width:100%;background:#FF0000;transform-origin:left;animation:ccBootBar .8s ease-in-out infinite alternate"></div><p style="margin:0;font-family:Anton,Impact,sans-serif;letter-spacing:.16em;text-transform:uppercase;font-size:15px">Cheat without <span style="color:#FF0000">regret</span></p></div></div><style>@keyframes ccBootBar{from{transform:scaleX(.25)}to{transform:scaleX(1)}}@keyframes ccBootHide{to{opacity:0;visibility:hidden}}@keyframes ccPreShow{to{visibility:visible}}#cc-boot{animation:ccBootHide .3s ease 6s forwards}.cc-prerender{visibility:hidden;animation:ccPreShow .1s ease 6s forwards}</style><noscript><style>#cc-boot{display:none!important}.cc-prerender{visibility:visible!important;animation:none!important}</style></noscript>`;
const wrap = inner => `${bootLoader}<section class="sec cc-prerender"><div class="wrap">${inner}</div></section>`;

const ROUTES = [
  {
    path: '/', out: 'index.html',
    title: 'CHEATCODE | Protein Ice Cream in Ahmedabad, Better Indulgence',
    desc: 'CHEATCODE is a better indulgence brand, starting with real ice cream: 8-10g protein per 100 ml tub, 3-5g fibre and zero added sugar. Five flavours, currently delivering in Ahmedabad. Packs of 3, 6, 9 or 12, or build your own box.',
    body: wrap(`<h1>CHEATCODE - healthy protein ice cream in Ahmedabad</h1>
<p>CHEATCODE is a better-for-you indulgence brand - Better Indulgence - starting with high protein ice cream that tastes like ice cream first. Cheat without regret.</p>
${homeDirectAnswers}${homeFacts}${flavourLinks}${keyLinks}`),
  },
  {
    path: '/shop', out: 'shop/index.html',
    title: 'Buy Healthy Protein Ice Cream in Ahmedabad | CHEATCODE',
    desc: 'Order CHEATCODE healthy protein ice cream in Ahmedabad: five flavours, 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. Vanilla Crunch ₹139, Belgian Chocolate ₹149, Blueberry Cheesecake ₹119, Guava Chilli ₹99, Midnight Cookies ₹129 per tub. Ahmedabad only, delivered in 30 minutes.',
    body: wrap(`<h1>Shop protein ice cream</h1>
<p>Order CHEATCODE healthy ice cream in Ahmedabad. Five flavours, each with 8-10g protein per 100 ml tub, 3-5g fibre and zero added sugar. Check your Ahmedabad PIN code for 30 minute delivery, use the flavour finder if you are not sure where to start, and repeat your last box from the same device when available.</p>
${facts}${flavourLinks}${keyLinks}`),
  },
  {
    path: '/build', out: 'build/index.html',
    title: 'Build Your Own Protein Ice Cream Box | CHEATCODE',
    desc: 'Mix any CHEATCODE flavours into one box of 3, 6, 9 or 12 tubs, priced as the sum of the tubs you pick. 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. Ahmedabad only, delivered in 30 minutes.',
    body: wrap(`<h1>Build your own protein ice cream box</h1>
<p>Mix any CHEATCODE flavours into one box of 3, 6, 9 or 12 tubs and have it delivered in Ahmedabad.</p>
${facts}${flavourLinks}${keyLinks}`),
  },
  {
    path: '/why', out: 'why/index.html',
    title: 'Why CHEATCODE | Healthy Ice Cream, Better Indulgence',
    desc: 'Why CHEATCODE: Better Indulgence, starting with ice cream. 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. Real ice cream with nothing to talk yourself out of.',
    body: wrap(`<h1>Why CHEATCODE</h1>
<p>Most “healthy” desserts taste like a compromise. CHEATCODE is Better Indulgence: real ice cream first, with 8-10g protein per 100 ml tub, zero added sugar and 3-5g fibre - nothing to talk yourself out of.</p>
${facts}${flavourLinks}${keyLinks}`),
  },
  {
    path: '/about', out: 'about/index.html',
    title: 'About CHEATCODE | Better Indulgence Brand from Ahmedabad',
    desc: 'CHEATCODE is a better indulgence brand, starting with ice cream. 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar, and no boring compromises.',
    body: wrap(`<h1>About CHEATCODE</h1>
<p>CHEATCODE is a better indulgence brand from Ahmedabad, starting with healthy protein ice cream. The philosophy is simple: you can cheat without regret.</p>
${facts}${flavourLinks}${keyLinks}`),
  },
  {
    path: '/team', out: 'team/index.html',
    title: 'CHEATCODE Team | Siddharth Singh Rajput, Karan Singh Pawar and Team',
    desc: 'Meet the CHEATCODE team: Siddharth Singh Rajput, Founder and CMO; Karan Singh Pawar, Co-Founder and CEO; Jignesh Salvi, Chief Brand Officer; Mahek Agrawal, Growth and Community Lead; Ritika Trivedi, Creative Director. Building a better-for-you indulgence brand from Ahmedabad.',
    body: wrap(`<h1>The people behind better indulgence</h1>
<p>A small Ahmedabad team building CHEATCODE with a simple order of priorities: taste first, premium always, and trust in every claim. Ahmedabad first, then national.</p>
<h2>Siddharth Singh Rajput, Founder &amp; CMO</h2>
<p>Siddharth is the Founder and CMO of CHEATCODE and the final decision-maker on where the brand goes. He launched CHEATCODE in Ahmedabad in October 2026. A BBA student at Ahmedabad University, he brings 3 years of digital marketing experience to his first venture. His focus is leadership, vision, finance, brand strategy, marketing, creative direction, growth, product vision, customer acquisition and partnerships. Siddharth sets the vision, brand and growth direction and leads key finance and partnership decisions, while Karan runs finance, operations and execution. The goal: build CHEATCODE into a major Indian better-for-you indulgence and FMCG brand, Ahmedabad first, then national.</p>
<h2>Karan Singh Pawar, Co-Founder &amp; CEO</h2>
<p>Karan Singh Pawar is Co-Founder and CEO of CHEATCODE. He leads the business engine behind the brand: finance, operations, manufacturing and supply chain. His focus is production planning, cold chain discipline, stock management, delivery readiness and cost control, the systems that decide whether a bold idea becomes a working company. While Siddharth sets the vision and growth direction, Karan owns execution on the ground, making sure every tub reaches the customer exactly as promised. His goal is clear: build an operating backbone strong enough to scale CHEATCODE beyond Ahmedabad without ever breaking quality or trust.</p>
<h2>Jignesh Salvi, Chief Brand Officer</h2>
<p>Jignesh Kanubhai Salvi is Chief Brand Officer of CHEATCODE. He leads branding, brand strategy, creative direction and identity for the company. His focus is guarding the premium red, black and white system and the taste-first Better Indulgence positioning across every touchpoint, from social media and packaging-facing creative to campaigns and the website. Jignesh makes sure CHEATCODE always feels premium, bold and unmistakable, never like a generic health-food label or a discount page. His goal is to build a brand people recognise instantly, even before they see the logo.</p>
<h2>Mahek Agrawal, Growth &amp; Community Lead</h2>
<p>Mahek Agrawal is Growth and Community Lead at CHEATCODE. She leads growth experiments, community building, founding customers, sampling and feedback loops for the brand. Her focus is the full journey from first taste to repeat order: finding new customers, listening to what they love and what they question, and turning that feedback into better growth decisions. Mahek builds the community that does not just buy CHEATCODE, but talks about it, recommends it and brings others in. Her goal is an Ahmedabad community strong enough to grow the brand by word of mouth.</p>
<h2>Ritika Trivedi, Creative Director</h2>
<p>Ritika Trivedi is Creative Director at CHEATCODE. She directs creative across campaigns, content, packaging-facing creative and visual storytelling. Her focus is how the brand looks, moves and speaks, from reels and carousels to shoots, launches and every visual asset that leaves the building. Ritika keeps every piece of creative premium, bold and unmistakably CHEATCODE, with a standard that never settles for ordinary. Her goal is creative that stops the scroll, stays in memory and makes people want their first tub.</p>
${keyLinks}`),
  },
  {
    path: '/reviews', out: 'reviews/index.html',
    title: 'Customer Reviews | CHEATCODE',
    desc: 'Real CHEATCODE customer review videos from the @houseofcheatcode Instagram highlights. No scripts, no ratings we made up. High protein ice cream in Ahmedabad, delivered in 30 minutes.',
    body: wrap(`<h1>Ahmedabad tried it first.</h1>
<p>Real customer review videos from the @houseofcheatcode Instagram highlights. No scripts, no ratings we made up.</p>
<p>Watch the real customer review videos on this page, including street tastings in Ahmedabad and a customer montage, or see more on Instagram at <a href="https://www.instagram.com/houseofcheatcode/">@houseofcheatcode</a>. No invented names, quotes or ratings.</p>
${directAnswers}${facts}${keyLinks}`),
  },
  {
    path: '/faq', out: 'faq/index.html',
    title: 'Protein Ice Cream FAQ | CHEATCODE',
    desc: 'CHEATCODE FAQ: Better Indulgence, 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar, per-flavour prices, Ahmedabad delivery in 30 minutes, payments, COD and returns.',
    body: wrap(`<h1>Protein ice cream FAQ</h1>
<p>Straight answers about CHEATCODE high protein ice cream: protein, added sugar, tub size, flavours, price, Ahmedabad delivery, storage, payments and returns.</p>
${faqBody}${flavourLinks}${keyLinks}`),
  },
  {
    path: '/contact', out: 'contact/index.html',
    title: 'Contact | CHEATCODE',
    desc: 'Contact CHEATCODE for orders, collabs and stockists. Healthy protein ice cream, Ahmedabad only, delivered in 30 minutes. WhatsApp +91 79844 92735.',
    body: wrap(`<h1>Contact CHEATCODE</h1>
<p>Orders, collabs, stockists, or just a strong opinion about Guava Chilli. WhatsApp <a href="/whatsapp">+91 79844 92735</a>, email <a href="mailto:hello@houseofcheatcode.com">hello@houseofcheatcode.com</a> or find us on Instagram <a href="https://www.instagram.com/houseofcheatcode/">@houseofcheatcode</a>. Ahmedabad only, get your ice cream in 30 minutes, open 7:00 AM to 8:00 PM every day.</p>
${keyLinks}`),
  },
  {
    path: '/privacy', out: 'privacy/index.html',
    title: 'Privacy Policy | CHEATCODE',
    desc: 'CHEATCODE privacy policy: how Cheatcode Healthy Ice Creams collects and uses customer data for orders, delivery and support in Ahmedabad.',
    body: wrap(`<h1>Privacy Policy</h1><p>How CHEATCODE collects and uses your data when you order healthy protein ice cream in Ahmedabad.</p>${keyLinks}`),
  },
  {
    path: '/terms', out: 'terms/index.html',
    title: 'Terms & Conditions | CHEATCODE',
    desc: 'CHEATCODE terms and conditions for ordering protein ice cream in Ahmedabad: per-flavour tub prices, 30 minute delivery, online payments, no COD, storage and damaged or melted orders.',
    body: wrap(`<h1>Terms &amp; Conditions</h1><p>The terms for ordering CHEATCODE ice cream: per-tub pricing (Vanilla Crunch ₹139, Belgian Chocolate ₹149, Blueberry Cheesecake ₹119, Guava Chilli ₹99, Midnight Cookies ₹129), Ahmedabad-only delivery in 30 minutes, online payments with no COD, and storage.</p>${keyLinks}`),
  },
  {
    path: '/returns', out: 'returns/index.html',
    title: 'No Return Policy | CHEATCODE',
    desc: 'CHEATCODE no return policy for frozen ice cream, with same-day return or refund for damaged or melted orders when the customer sends an unboxing video.',
    body: wrap(`<h1>No Return Policy</h1><p>Because CHEATCODE is a frozen food product, we do not accept normal returns or exchanges after delivery. If your order arrives damaged or melted, send us an unboxing video on WhatsApp at +91 79844 92735 for a same-day return/refund.</p>${keyLinks}`),
  },
  ...FLAVOURS.map(f => ({
    path: `/flavour/${f.slug}`, out: `flavour/${f.slug}/index.html`,
    title: `${f.name} Protein Ice Cream - 8-10g Protein, No Added Sugar | CHEATCODE`,
    desc: `${f.name} protein ice cream by CHEATCODE: ${f.short} 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. ₹${f.price} per tub, packs of 3, 6, 9 or 12. Ahmedabad only, get your ice cream in 30 minutes.`,
    body: wrap(`<p><a href="/shop">Shop</a> / ${f.name}</p>
<p>Read the <a href="/guides">CHEATCODE guides</a> for label checks, prices and Ahmedabad delivery answers.</p>
<h1>${f.name} protein ice cream</h1>
<p>${f.desc}</p>
${facts}
<h2>More flavours</h2><ul>${FLAVOURS.filter(o => o.slug !== f.slug).map(o =>
      `<li><a href="/flavour/${o.slug}">${o.name} protein ice cream</a> - ${o.short}</li>`).join('')}</ul>
${keyLinks}`),
    product: f,
  })),
];

const escAttr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Merchant listing schema (Search Console 2026-12-26), same facts as
// public/site.js packOffers: Rs 60 delivery on 3/6 tub boxes, free on
// 9/12, Ahmedabad only in about 30 minutes. Return rule locked by
// Siddharth 2026-12-26: same-day, damaged or melted, unboxing video.
const merchantReturnPolicy = () => ({
  '@type': 'MerchantReturnPolicy', applicableCountry: 'IN',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 0, merchantReturnLink: `${SITE}/returns`,
  returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/FreeReturn',
  description: 'Same-day return or refund only if the order arrives damaged or melted and the customer sends an unboxing video. Normal returns are not accepted for frozen food.',
});
const shippingDetails = tubs => ({
  '@type': 'OfferShippingDetails',
  shippingRate: { '@type': 'MonetaryAmount', value: tubs >= 9 ? 0 : 60, currency: 'INR' },
  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN', addressRegion: 'Ahmedabad, Gujarat' },
  deliveryTime: { '@type': 'ShippingDeliveryTime',
    handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
    transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' } },
});
const packOffers = f => {
  const offer = (name, price, tubs) => ({
    '@type': 'Offer', name, price, priceCurrency: 'INR',
    availability: f.stock === 'limited' ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/InStock',
    url: `${SITE}/flavour/${f.slug}`,
    shippingDetails: shippingDetails(tubs), hasMerchantReturnPolicy: merchantReturnPolicy(),
  });
  return [offer('1 x 100 ml tub, sold in packs of 3, 6, 9 or 12', f.price, 3),
    ...[3, 6, 9, 12].map(tubs => offer(`Pack of ${tubs} x 100 ml tubs`, f.price * tubs, tubs))];
};

function productSchema(f) {
  return {
    '@context': 'https://schema.org', '@type': 'Product',
    '@id': `${SITE}/flavour/${f.slug}#product`,
    name: `CHEATCODE ${f.name}`,
    description: `${f.name} protein ice cream. ${f.desc} 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. ₹${f.price} per tub.`,
    image: [`${SITE}/images/${f.slug}-buffu.svg`], sku: f.slug, size: '100 ml',
    brand: { '@type': 'Brand', name: 'CHEATCODE', logo: `${SITE}/logo.svg` },
    offers: packOffers(f),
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
  // Header/footer logo is normally injected by app JS at boot, which left an
  // empty/cut logo during refresh. Ship the real logo in the snapshot HTML.
  html = html.replace(/data-logo><\/a>/g, 'data-logo><img src="/logo.svg" alt="CHEATCODE" style="display:block;width:100%;height:auto"></a>');
  html = html.replace(/data-logo><\/div>/g, 'data-logo><img src="/logo.svg" alt="CHEATCODE" style="display:block;width:100%;height:auto"></div>');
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
  // FAQPage schema belongs only on /faq, where the questions are visible.
  // The shell carries it so the SPA can restore it on the FAQ view; strip
  // it from every other snapshot (home snapshot also serves cart, checkout
  // and success fallbacks).
  if (route.path !== '/faq') {
    html = html.replace(/<script type="application\/ld\+json" id="site-faq-schema">[\s\S]*?<\/script>\n?/, '');
    if (html.includes('id="site-faq-schema"')) throw new Error(`prerender ${route.path}: FAQ schema not stripped`);
  }
  if (route.path !== '/' && route.path !== '/shop' && !route.product) {
    const ldMatch = html.match(/<script type="application\/ld\+json" id="ld">([\s\S]*?)<\/script>/);
    if (ldMatch) {
      const graph = JSON.parse(ldMatch[1]);
      graph['@graph'] = graph['@graph'].filter(n => n['@type'] !== 'ItemList');
      html = html.replace(ldMatch[0], `<script type="application/ld+json" id="ld">${JSON.stringify(graph)}</script>`);
    }
    if (html.includes('"@type":"ItemList"')) throw new Error(`prerender ${route.path}: ItemList not stripped`);
  }
  if (route.product) {
    const ld = JSON.stringify(productSchema(route.product));
    setTag(/<script type="application\/ld\+json" id="ld">[\s\S]*?<\/script>/,
      `<script type="application/ld+json" id="ld">${ld}</script>`, 'product schema');
  }

  if (route.path === '/team') {
    const people = [
      ['Siddharth Singh Rajput', 'Founder & CMO'], ['Karan Singh Pawar', 'Co-Founder & CEO'],
      ['Jignesh Salvi', 'Chief Brand Officer'], ['Mahek Agrawal', 'Growth & Community Lead'],
      ['Ritika Trivedi', 'Creative Director'],
    ].map(([name, jobTitle]) => ({ '@type': 'Person', name, jobTitle, worksFor: { '@id': `${SITE}/#organization` } }));
    const ld = { '@context': 'https://schema.org', '@type': 'AboutPage', '@id': `${SITE}/team#webpage`, url: `${SITE}/team`, name: route.title, description: route.desc, about: { '@id': `${SITE}/#organization` }, mainEntity: people };
    html = html.replace('</head>', `<script type="application/ld+json" id="team-schema">${JSON.stringify(ld)}</script>\n</head>`);
  }
  if (route.path === '/reviews') {
    const ld = { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${SITE}/reviews#webpage`, url: `${SITE}/reviews`, name: route.title, description: route.desc, about: { '@id': `${SITE}/#organization` }, isPartOf: { '@id': `${SITE}/#website` } };
    html = html.replace('</head>', `<script type="application/ld+json" id="reviews-schema">${JSON.stringify(ld)}</script>\n</head>`);
  }
  // Vercel Web Analytics (free tier): pageviews for every route incl.
  // /cheaters-club via the shell fallback. Admin visits are not counted.
  if (!html.includes('/_vercel/insights/script.js')) {
    html = html.replace('</head>',
      `<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};if(!location.pathname.startsWith('/admin')){var s=document.createElement('script');s.defer=true;s.src='/_vercel/insights/script.js';document.head.appendChild(s);}</script>\n</head>`);
  }
  // Google Analytics 4: every route. Admin visits are not counted.
  if (!html.includes('G-502T1ZHXQQ')) {
    html = html.replace('</head>',
      `<script>if(!location.pathname.startsWith('/admin')){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','G-502T1ZHXQQ');var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id=G-502T1ZHXQQ';document.head.appendChild(g);}</script>\n</head>`);
  }
  // Breadcrumb schema (extra block; app JS does not touch it)
  html = html.replace('</head>',
    `<script type="application/ld+json" id="breadcrumb-schema">${JSON.stringify(breadcrumb(route))}</script>\n</head>`);
  // Static content inside <main>: replaces the generic <noscript> block.
  // render() overwrites #main innerHTML on load, so the SPA is unchanged.
  setTag(/<main id="main" tabindex="-1">[\s\S]*?<\/noscript>/,
    `<main id="main" tabindex="-1">\n${route.body}\n<noscript><p>CHEATCODE healthy protein ice cream in Ahmedabad - enable JavaScript to order, or email hello@houseofcheatcode.com.</p></noscript>`,
    'main static content');
  const outPath = join(dist, route.out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, html);
  written++;
  console.log(`prerender ${route.path} -> dist/${route.out}`);
}
console.log(`prerender: ${written} routes written`);

// Static guide pages (public/guides/**/index.html, copied to dist by Vite)
// do not pass through the route loop above, so inject the same analytics
// tags here. Future guide pages get tagged automatically at build time.
const GA_STATIC = `<!-- Google Analytics 4 -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-502T1ZHXQQ"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-502T1ZHXQQ');</script>`;
const VERCEL_STATIC = `<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script>\n<script defer src="/_vercel/insights/script.js"></script>`;
function injectAnalytics(file) {
  let page = readFileSync(file, 'utf8');
  let changed = false;
  if (!page.includes('/_vercel/insights/script.js') && page.includes('</head>')) {
    page = page.replace('</head>', `${VERCEL_STATIC}\n</head>`);
    changed = true;
  }
  if (!page.includes('G-502T1ZHXQQ') && page.includes('</head>')) {
    page = page.replace('</head>', `${GA_STATIC}\n</head>`);
    changed = true;
  }
  if (changed) writeFileSync(file, page);
  return changed;
}
function walkHtml(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walkHtml(p) : (name.endsWith('.html') ? [p] : []);
  });
}
let guidesTagged = 0;
for (const file of walkHtml(join(dist, 'guides'))) {
  if (injectAnalytics(file)) guidesTagged++;
}
console.log(`prerender: analytics injected into ${guidesTagged} guide pages`);
