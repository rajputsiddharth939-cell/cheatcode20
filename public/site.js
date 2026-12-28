
const ART = {"family": window.CC_ASSETS[0], "b1": window.CC_ASSETS[1], "hero1d": window.CC_ASSETS[2], "b2": window.CC_ASSETS[3], "s2": window.CC_ASSETS[4], "b3": window.CC_ASSETS[5], "hero1m": window.CC_ASSETS[6], "hero2d": window.CC_ASSETS[7], "ph_guava-chilli": window.CC_ASSETS[8], "ph_midnight-cookies": window.CC_ASSETS[9], "ph_belgian-chocolate": window.CC_ASSETS[10], "hero2m": window.CC_ASSETS[11], "ph_vanilla-crunch": window.CC_ASSETS[12], "ph_blueberry-cheesecake": window.CC_ASSETS[13], "hero3d": window.CC_ASSETS[21], "hero3m": window.CC_ASSETS[22], "red_vanilla-crunch": window.CC_ASSETS[23], "red_belgian-chocolate": window.CC_ASSETS[24], "red_guava-chilli": window.CC_ASSETS[25], "red_midnight-cookies": window.CC_ASSETS[26], "red_blueberry-cheesecake": window.CC_ASSETS[27], "zip_vanilla-crunch": window.CC_ASSETS[28], "zip_belgian-chocolate": window.CC_ASSETS[29], "zip_guava-chilli": window.CC_ASSETS[30], "zip_midnight-cookies": window.CC_ASSETS[31], "zip_blueberry-cheesecake": window.CC_ASSETS[32], "redgal_vanilla-crunch": window.CC_ASSETS[33], "redgal_belgian-chocolate": window.CC_ASSETS[34], "redgal_guava-chilli": window.CC_ASSETS[35], "redgal_midnight-cookies": window.CC_ASSETS[36], "redgal_blueberry-cheesecake": window.CC_ASSETS[37]};
/* =========================================================
   CHEATCODE - product + store config
   Everything product-related lives here. To add a flavour,
   append one object to PRODUCTS (and its image to IMG).
   ========================================================= */
const CONFIG = {
  currency: 'INR', locale: 'en-IN',
  packSizes: [3, 6, 9, 12], deliveryFee: 60, freeDeliveryFrom: 9,
  instagram: '@houseofcheatcode',
  instagramUrl: 'https://www.instagram.com/houseofcheatcode/', email: 'hello@houseofcheatcode.com',
  phone: '+91 79844 92735', whatsappUrl: '/whatsapp'
};
const deliveryForTubs = tubs => tubs <= 0 ? 0 : (tubs >= CONFIG.freeDeliveryFrom ? 0 : CONFIG.deliveryFee);
const deliveryLabel = tubs => deliveryForTubs(tubs) ? money(deliveryForTubs(tubs)) : 'FREE';
/* Per-flavour per-tub pricing (founder-confirmed 2026-12-23, no offer).
   Single-flavour pack = flavour price x tubs. Mixed box = sum of tubs. */
const priceOf = slug => (PRODUCTS.find(p => p.slug === slug) || {}).price || 0;
const packPrice = (slug, tubs) => priceOf(slug) * tubs;
const boxPrice = items => Object.entries(items || {}).reduce((a, [slug, n]) => a + priceOf(slug) * n, 0);
const deliveredPrice = (slug, tubs) => packPrice(slug, tubs) + deliveryForTubs(tubs);

/* Founder-confirmed facts: 8-10g protein, 100 ml, 3-5g fibre,
   zero added sugar. Unverified nutrition values are left null and
   are not shown on the site rather than being invented.
   stock: 'out' blocks buying the flavour, 'limited' shows a low-stock tag. */
const PRODUCTS = [
  {
    slug: 'vanilla-crunch',
    price: 139,
    stock: 'limited',
    name: 'Vanilla Crunch',
    short: 'Creamy vanilla with a buttery, golden crunch.',
    desc: 'The classic, upgraded. Smooth vanilla ice cream folded through with crunchy golden bits in every spoon.',
    mood: 'Something classic',
    tint: '#EADCC3', ink: '#62390E',
    nutrition: { protein: '8-10 g', size: '100 ml', fiber: '3-5 g', addedSugar: '0 g', energy: null, carbs: null, fat: null },
    ingredients: null
  },
  {
    slug: 'belgian-chocolate',
    price: 149,
    stock: 'limited',
    name: 'Belgian Chocolate',
    short: 'Deep, dark and properly chocolatey.',
    desc: 'Rich chocolate ice cream for people who take chocolate seriously. Dense, dark, zero apologies.',
    mood: 'Something dark',
    tint: '#CDB3A8', ink: '#3A1410',
    nutrition: { protein: '8-10 g', size: '100 ml', fiber: '3-5 g', addedSugar: '0 g', energy: null, carbs: null, fat: null },
    ingredients: null
  },
  {
    slug: 'guava-chilli',
    price: 99,
    stock: 'in',
    name: 'Guava Chilli',
    short: 'Pink guava with a slow chilli kick.',
    desc: 'Sweet, fruity guava with a hit of chilli that shows up late and stays.',
    mood: 'Something spicy',
    tint: '#F5C0CB', ink: '#99253E',
    nutrition: { protein: '8-10 g', size: '100 ml', fiber: '3-5 g', addedSugar: '0 g', energy: null, carbs: null, fat: null },
    ingredients: null
  },
  {
    slug: 'midnight-cookies',
    price: 129,
    stock: 'in',
    name: 'Midnight Cookies',
    short: 'Cookies and cream for after hours.',
    desc: 'Creamy base loaded with dark cookie pieces. Built for 1 a.m. and every hour around it.',
    mood: 'Something late-night',
    tint: '#D9D2C8', ink: '#291B12',
    nutrition: { protein: '8-10 g', size: '100 ml', fiber: '3-5 g', addedSugar: '0 g', energy: null, carbs: null, fat: null },
    ingredients: null
  },
  {
    slug: 'blueberry-cheesecake',
    price: 119,
    stock: 'in',
    name: 'Blueberry Cheesecake',
    short: 'Tangy cheesecake, blueberry swirl, biscuit bits.',
    desc: 'Cheesecake ice cream rippled with blueberry and crumbly biscuit. Dessert inside a dessert.',
    mood: 'Something tangy',
    tint: '#DCCDE3', ink: '#3E1650',
    nutrition: { protein: '8-10 g', size: '100 ml', fiber: '3-5 g', addedSugar: '0 g', energy: null, carbs: null, fat: null },
    ingredients: null
  }
];

/* =========================================================
   HERO SLIDER
   desktop = landscape banner, mobile = portrait banner (never cropped
   from desktop). theme = colour of header + controls over the slide:
   'light' (white UI on dark imagery) or 'dark' (black UI on light).
   ========================================================= */
const HERO = { interval: 6000 };
const HERO_SLIDES = [
  { desktop: ART.hero1d, mobile: ART.hero1m, theme: 'light', href: '/shop', focus: '50% 50%', alt: 'Indulgence without the guilt. CHEATCODE high protein ice cream with zero added sugar.' },
  { desktop: ART.hero2d, mobile: ART.hero2m, theme: 'dark', href: '/cheaters-club', focus: '50% 50%', alt: 'Every cheater deserves a little extra. Join Cheaters Club and get your CHEATCODE loyalty card.' },
  { desktop: ART.hero3d, mobile: ART.hero3m, theme: 'light', href: '/shop', focus: '50% 50%', alt: 'Cheat without regret. Buffu with five CHEATCODE high protein ice cream flavours, zero added sugar.' }
];

const IMG = {
 "vanilla-crunch": "/images/vanilla-crunch-buffu.svg?v=20261225-scenes1",
 "belgian-chocolate": "/images/belgian-chocolate-buffu.svg?v=20261225-scenes1",
 "guava-chilli": "/images/guava-chilli-buffu.svg?v=20261225-scenes1",
 "midnight-cookies": "/images/midnight-cookies-buffu.svg?v=20261225-scenes1",
 "blueberry-cheesecake": "/images/blueberry-cheesecake-buffu.svg?v=20261225-scenes1"
};
/* =========================================================
   CHEATCODE - app
   utils → state (cart / box) → components → pages → router → interactions
   ========================================================= */
(() => {
'use strict';

/* ---------------- utils ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const PACKS = CONFIG.packSizes;
const MAX = PACKS[PACKS.length - 1];
/* Merchant listing schema (Search Console 2026-12-26): shipping and
   return details on every pack offer. Delivery Ahmedabad only, about
   30 minutes, Rs 60 on 3/6 tub boxes, free on 9/12. Return rule locked
   by Siddharth 2026-12-26: same-day return/refund only for damaged or
   melted orders with an unboxing video, merchantReturnDays 0. */
const merchantReturnPolicy = () => ({ '@type': 'MerchantReturnPolicy', applicableCountry: 'IN',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 0,
  merchantReturnLink: 'https://houseofcheatcode.com/returns', returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/FreeReturn',
  description: 'Same-day return or refund only if the order arrives damaged or melted and the customer sends an unboxing video. Normal returns are not accepted for frozen food.' });
const shippingDetails = tubs => ({ '@type': 'OfferShippingDetails',
  shippingRate: { '@type': 'MonetaryAmount', value: deliveryForTubs(tubs), currency: CONFIG.currency },
  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN', addressRegion: 'Ahmedabad, Gujarat' },
  deliveryTime: { '@type': 'ShippingDeliveryTime',
    handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
    transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' } } });
const packOffers = (slug, availability) => {
  const unit = PRODUCTS.find(p => p.slug === slug).price;
  const offer = (name, price, tubs) => ({ '@type': 'Offer', name, price, priceCurrency: CONFIG.currency,
    availability, url: `https://houseofcheatcode.com/flavour/${slug}`,
    shippingDetails: shippingDetails(tubs), hasMerchantReturnPolicy: merchantReturnPolicy() });
  return [offer('1 x 100 ml tub, sold in packs of 3, 6, 9 or 12', unit, 3),
    ...PACKS.map(tubs => offer(`Pack of ${tubs} x 100 ml tubs`, packPrice(slug, tubs), tubs))];
};
const money = n => new Intl.NumberFormat(CONFIG.locale, { style: 'currency', currency: CONFIG.currency, maximumFractionDigits: 0 }).format(n);
const deliveredNote = (slug, tubs) => { const d = deliveryForTubs(tubs); return `${money(packPrice(slug, tubs))} + ${d ? money(d) + ' delivery' : 'FREE delivery'} = ${money(deliveredPrice(slug, tubs))} total, Ahmedabad in 30 min`; };
const trustHTML = () => `<div class="trust-strip" aria-label="Delivery, payment and support">
  <div class="ts"><b>Ahmedabad only</b>Get your ice cream in 30 minutes. Delivery ₹60 for 3/6 tubs, FREE for 9/12 tubs.</div>
  <div class="ts"><b>Payment</b>UPI, cards and other online payment methods accepted. COD is not available.</div>
  <div class="ts"><b>WhatsApp support</b><a href="${CONFIG.whatsappUrl}" target="_blank" rel="noopener">Chat on WhatsApp: ${CONFIG.phone}</a></div>
  <div class="ts"><b>Damaged or melted?</b>Send us an unboxing video for a same-day return/refund.</div>
</div>`;
const P = slug => PRODUCTS.find(p => p.slug === slug);
const soldOut = slug => P(slug)?.stock === 'out';
const IN_STOCK = PRODUCTS.filter(p => p.stock !== 'out');
const stockTag = p => p.stock === 'out' ? '<span class="stock-tag out">Out of stock</span>'
  : p.stock === 'limited' ? '<span class="stock-tag">Limited stock available</span>' : '';

/* Calm addons: delivery check, flavour finder and repeat order.
   PIN logic is deliberately honest. There is no verified serviceable
   PIN list in the code, so known Ahmedabad city PINs are only shown as
   likely serviceable, subject to checkout confirmation. */
const AHMEDABAD_CITY_PINS = new Set(['380001','380002','380003','380004','380005','380006','380007','380008','380009','380013','380014','380015','380016','380018','380019','380021','380022','380023','380024','380026','380027','380028','380049','380050','380051','380052','380054','380055','380061','380063','382330','382340','382345','382350','382405','382415','382424','382430','382440','382443','382470','382475','382480','382481']);
const pinCheckHTML = id => `<form class="pin-form" data-pin-form novalidate>
  <label class="sr" for="${id}">Enter your PIN code</label>
  <input id="${id}" name="pin" inputmode="numeric" autocomplete="postal-code" maxlength="6" pattern="[0-9]{6}" placeholder="Enter PIN code" aria-describedby="${id}-result">
  <button type="submit">Check</button>
</form><p class="pin-result" id="${id}-result" data-pin-result aria-live="polite">Ahmedabad only. Delivery in 30 minutes, confirmed at checkout.</p>`;
const utilityHTML = () => `<div class="utility" aria-label="Delivery check and flavour help">
  <div class="utility-cell">
    <p class="utility-k">Delivery check</p>
    <h2>Can we reach you in 30 minutes?</h2>
    <p>Enter your PIN code for a quick Ahmedabad delivery check.</p>
    ${pinCheckHTML('shop-pin')}
  </div>
  <div class="utility-cell">
    <p class="utility-k">Not sure where to start?</p>
    <h3>Find your flavour.</h3>
    <p>Answer three quick choices and we will point you to one tub.</p>
    <div class="utility-actions"><button class="utility-btn red" type="button" data-action="finder-open">Start flavour finder</button></div>
    <div class="reorder-slot" data-reorder-slot></div>
  </div>
</div>`;
const cleanBoxItems = items => {
  const clean = {};
  if (!items || typeof items !== 'object') return clean;
  Object.entries(items).forEach(([slug, qty]) => {
    const n = Math.floor(Number(qty));
    if (P(slug) && !soldOut(slug) && n > 0) clean[slug] = n;
  });
  return PACKS.includes(sum(clean)) ? clean : {};
};
const rememberBox = items => {
  const clean = cleanBoxItems(items);
  if (sum(clean)) store.set('cc_last_box', { items: clean, savedAt: Date.now() });
};
const lastBox = () => cleanBoxItems((store.get('cc_last_box', {}) || {}).items);
const boxSummary = items => Object.entries(items).map(([slug, qty]) => `${P(slug).name} x ${qty}`).join(', ');
function mountAddons() {
  $$('[data-pin-form]').forEach(form => {
    if (form.dataset.mounted) return; form.dataset.mounted = '1';
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = $('input[name="pin"]', form), result = form.parentElement.querySelector('[data-pin-result]');
      const pin = input.value.replace(/\D/g, '').slice(0, 6); input.value = pin;
      if (!/^\d{6}$/.test(pin)) { result.innerHTML = '<strong>Enter a 6-digit PIN code.</strong> We deliver in Ahmedabad only.'; input.focus(); return; }
      if (AHMEDABAD_CITY_PINS.has(pin)) {
        result.innerHTML = `<strong>${pin} looks like Ahmedabad.</strong> Delivery in 30 minutes is likely, subject to checkout confirmation.`;
      } else if (/^38[02]/.test(pin)) {
        result.innerHTML = `<strong>${pin} may be outside our current delivery area.</strong> Please confirm on <a class="link" href="${CONFIG.whatsappUrl}" target="_blank" rel="noopener">WhatsApp</a> before ordering.`;
      } else {
        result.innerHTML = `<strong>We are not delivering to ${pin} yet.</strong> CHEATCODE is Ahmedabad only for now. <a class="link" href="${CONFIG.whatsappUrl}" target="_blank" rel="noopener">Ask us on WhatsApp</a>.`;
      }
    });
  });
  const saved = lastBox(), total = sum(saved);
  $$('[data-reorder-slot]').forEach(slot => {
    slot.innerHTML = total ? `<p class="reorder-note">Your last box: ${esc(boxSummary(saved))}.</p><div class="utility-actions"><button class="utility-btn" type="button" data-action="reorder">Repeat last box</button></div>` : '';
  });
}
const FINDER_Q = [
  { q: 'What are you craving?', opts: [
    ['Classic and creamy', { 'vanilla-crunch': 4, 'midnight-cookies': 1 }],
    ['Dark and chocolatey', { 'belgian-chocolate': 4, 'midnight-cookies': 1 }],
    ['Fruity with a kick', { 'guava-chilli': 4, 'blueberry-cheesecake': 1 }],
    ['Cookies after hours', { 'midnight-cookies': 4, 'belgian-chocolate': 1 }],
    ['Tangy dessert', { 'blueberry-cheesecake': 4, 'guava-chilli': 1 }]
  ]},
  { q: 'How bold should it be?', opts: [
    ['Comfort first', { 'vanilla-crunch': 2, 'midnight-cookies': 1 }],
    ['Rich and intense', { 'belgian-chocolate': 2, 'blueberry-cheesecake': 1 }],
    ['Fresh and surprising', { 'guava-chilli': 2, 'blueberry-cheesecake': 1 }]
  ]},
  { q: 'When is this tub for?', opts: [
    ['A quiet solo cheat', { 'belgian-chocolate': 1, 'vanilla-crunch': 1 }],
    ['Sharing with people', { 'blueberry-cheesecake': 1, 'guava-chilli': 1 }],
    ['Late-night cravings', { 'midnight-cookies': 3 }]
  ]}
];
let finderStep = 0, finderScores = {};
function renderFinder() {
  const body = $('#finder-body'); if (!body) return;
  if (finderStep < FINDER_Q.length) {
    const item = FINDER_Q[finderStep];
    body.innerHTML = `<div class="finder-progress" aria-hidden="true"><i style="width:${(finderStep / FINDER_Q.length) * 100}%"></i></div>
      <p class="finder-q">${item.q}</p>
      <div class="finder-opts">${item.opts.map(([label], i) => `<button class="finder-opt" type="button" data-action="finder-opt" data-i="${i}"><span>${label}</span><span aria-hidden="true">→</span></button>`).join('')}</div>`;
    return;
  }
  const slug = PRODUCTS.map(p => p.slug).sort((a, b) => (finderScores[b] || 0) - (finderScores[a] || 0))[0];
  const p = P(slug);
  body.innerHTML = `<div class="finder-progress" aria-hidden="true"><i style="width:100%"></i></div>
    <div class="finder-result"><img src="${ART['red_' + slug] || photo(slug)}" alt="${esc(p.name)} CHEATCODE tub with Buffu logo">
      <div><p class="utility-k">Start here</p><h3>${esc(p.name)}</h3><p class="t-muted">${esc(p.short)} ${money(p.price)} per 100 ml tub, 8-10g protein and 3-5g fibre.</p></div>
    </div>
    <div class="utility-actions" style="margin-top:24px">
      <a class="btn btn-red" href="/flavour/${slug}" data-action="close"><span>Shop ${esc(p.name)}</span></a>
      <a class="btn btn-line" href="/build" data-action="finder-build" data-slug="${slug}"><span>Build a box</span></a>
      <button class="txt-btn" type="button" data-action="finder-restart">Start again</button>
    </div>`;
}
function openFinder() { finderStep = 0; finderScores = {}; renderFinder(); openLayer($('#finder')); }

const soldOutBtn = (cls = '') => `<button class="btn ${cls}" type="button" disabled><span>Out of stock</span></button>`;
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tubsWord = n => `${n} tub${n === 1 ? '' : 's'}`;
const img = slug => IMG[slug];
const store = {
  get(k, f, s = localStorage) { try { const v = s.getItem(k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
  set(k, v, s = localStorage) { try { s.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------------- quantity rules ---------------- */
const Rules = {
  isValid: t => PACKS.includes(t),
  nextSize: t => PACKS.find(p => p >= Math.max(t, 1)) || MAX,
  missing: t => (Rules.nextSize(t) - t),
  // copy for an incomplete total, e.g. 7 → "ADD 2 MORE TUBS"
  addMsg: t => { const m = Rules.missing(t); return `Add ${m} more tub${m === 1 ? '' : 's'}`; }
};

/* ---------------- cart state ---------------- */
const listeners = new Set();
const emit = () => listeners.forEach(fn => fn());
const Cart = {
  items: [],
  load() {
    const raw = store.get('cc_cart', []);
    this.items = (Array.isArray(raw) ? raw : []).filter(i => {
      if (i.type === 'pack') return !!P(i.slug) && !soldOut(i.slug);
      if (i.type === 'box' && i.items) { Object.keys(i.items).forEach(k => { if (!P(k) || soldOut(k) || !(i.items[k] > 0)) delete i.items[k]; }); return sum(i.items) > 0; }
      return false;
    });
  },
  save() {
    store.set('cc_cart', this.items);
    const aggregate = {};
    this.items.forEach(line => {
      if (line.type === 'pack') aggregate[line.slug] = (aggregate[line.slug] || 0) + line.qty;
      else Object.entries(line.items).forEach(([slug, qty]) => aggregate[slug] = (aggregate[slug] || 0) + qty);
    });
    rememberBox(aggregate);
    emit();
  },
  tubs: i => i.type === 'pack' ? i.qty : sum(i.items),
  lineTotal(i) { return i.type === 'pack' ? packPrice(i.slug, i.qty) : boxPrice(i.items); },
  count() { return this.items.reduce((a, i) => a + this.tubs(i), 0); },
  subtotal() { return this.items.reduce((a, i) => a + this.lineTotal(i), 0); },
  invalid() { return this.items.filter(i => !Rules.isValid(this.tubs(i))); },
  addPack(slug, qty) {
    if (!P(slug) || soldOut(slug) || !Rules.isValid(qty)) return null;
    const ex = this.items.find(i => i.type === 'pack' && i.slug === slug && i.qty + qty <= MAX);
    if (ex) { ex.qty += qty; this.save(); return ex.id; }
    const line = { id: uid(), type: 'pack', slug, qty };
    this.items.push(line); this.save(); return line.id;
  },
  addBox(items, replaceId) {
    const clean = {}; Object.entries(items).forEach(([k, v]) => { if (P(k) && !soldOut(k) && v > 0) clean[k] = v; });
    if (!Rules.isValid(sum(clean))) return null;
    const idx = replaceId ? this.items.findIndex(i => i.id === replaceId) : -1;
    const line = { id: replaceId && idx > -1 ? replaceId : uid(), type: 'box', items: clean };
    if (idx > -1) this.items[idx] = line; else this.items.push(line);
    this.save(); return line.id;
  },
  setQty(id, qty) { const i = this.items.find(x => x.id === id); if (i && Rules.isValid(qty)) { i.qty = qty; this.save(); } },
  remove(id) { this.items = this.items.filter(i => i.id !== id); this.save(); },
  clear() { this.items = []; this.save(); }
};
Cart.load();

/* ---------------- custom box state ----------------
   Flow: pick flavours → choose size (3/6/9/12) → fill → add to cart.
   The box can never exceed its chosen size; sizes below the current
   count are disabled so the user is never surprised. */
const Box = {
  items: store.get('cc_box', {}, sessionStorage) || {},
  size: store.get('cc_box_size', PACKS[0], sessionStorage),
  editing: store.get('cc_box_edit', null, sessionStorage),
  last: null,
  save() { store.set('cc_box', this.items, sessionStorage); store.set('cc_box_size', this.size, sessionStorage); store.set('cc_box_edit', this.editing, sessionStorage); },
  total() { return sum(this.items); },
  full() { return this.total() >= this.size; },
  ready() { return this.total() === this.size && Rules.isValid(this.total()); },
  inc(slug) { if (this.full() || soldOut(slug)) return false; this.items[slug] = (this.items[slug] || 0) + 1; this.last = slug; this.save(); return true; },
  dec(slug) { if (!this.items[slug]) return; this.items[slug]--; if (!this.items[slug]) delete this.items[slug]; this.last = null; this.save(); },
  setSize(n) { if (!Rules.isValid(n) || n < this.total()) return false; this.size = n; this.save(); return true; },
  clear() { this.items = {}; this.editing = null; this.last = null; this.save(); },
  fill() { while (!this.full()) { const p = IN_STOCK[Math.floor(Math.random() * IN_STOCK.length)].slug; this.items[p] = (this.items[p] || 0) + 1; } this.last = null; this.save(); }
};
Object.keys(Box.items).forEach(k => { if (!P(k) || soldOut(k)) delete Box.items[k]; });
if (!Rules.isValid(Box.size)) Box.size = PACKS[0];
if (Box.total() > Box.size) Box.size = Rules.nextSize(Box.total());

const selQty = {};
const getSel = slug => selQty[slug] || PACKS[0];
const photo = slug => ART['ph_' + slug] || IMG[slug];

/* ---------------- icons ---------------- */
const I = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="5" height="16"/><rect x="14" y="4" width="5" height="16"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4l14 8-14 8z"/></svg>'
};

/* ---------------- shared components ---------------- */
function qtyHTML(slug, sel, { lg = false, label = 'Pack size' } = {}) {
  const i = PACKS.indexOf(sel);
  return `<div class="qty${lg ? ' lg' : ''}" role="radiogroup" aria-label="${esc(label)}" data-slug="${slug}">
    <span class="qty-ind" style="transform:translateX(${i * 100}%);${i < 0 ? 'opacity:0' : ''}"></span>
    ${PACKS.map(q => `<button type="button" role="radio" aria-checked="${q === sel}" tabindex="${q === sel || (i < 0 && q === PACKS[0]) ? 0 : -1}" data-action="qty" data-qty="${q}" data-slug="${slug}">${q}<small>tubs</small>${lg ? `<span class="pp">${money(packPrice(slug, q))}</span>` : ''}</button>`).join('')}
  </div>`;
}

function cardHTML(p) {
  const q = getSel(p.slug);
  return `<article class="card" style="--tint:${p.tint}">
    <a class="card-media photo" href="/flavour/${p.slug}" aria-label="View ${esc(p.name)}">
      <img src="${ART['zip_' + p.slug] || photo(p.slug)}" alt="${esc(p.name)} CHEATCODE tub with ${esc(p.name.toLowerCase())} ice cream" loading="lazy" decoding="async" width="900" height="900">
    </a>
    <div class="card-body">
      <h3 class="card-name"><a href="/flavour/${p.slug}">${esc(p.name)}</a></h3>
      ${stockTag(p)}
      <p class="card-desc">${esc(p.short)}</p>
      <div class="card-macros"><span class="chip">100 ml tub</span><span class="chip">8-10g protein</span><span class="chip">No added sugar</span><span class="chip">3-5g fibre</span></div>
      ${qtyHTML(p.slug, q, { label: `Pack size for ${p.name}` })}
      <div class="card-buy">
        <span class="card-price" data-price="${p.slug}"><strong>${money(packPrice(p.slug, q))}</strong><span class="card-delivered" data-delivered="${p.slug}">${deliveredNote(p.slug, q)}</span></span>
        ${soldOut(p.slug) ? soldOutBtn() : `<button class="btn btn-red" data-action="add-pack" data-slug="${p.slug}"><span>Add ${q} tubs</span></button>`}
      </div>
    </div>
  </article>`;
}

const secHead = (title, side = '', { h = 'h2', id = '' } = {}) =>
  `<div class="sec-head reveal"><${h}${id ? ` id="${id}"` : ''} class="t-dl">${title}</${h}>${side}</div>`;

/* ---------------- builder ---------------- */
function builderHTML() {
  return `<div class="builder" id="builder">
    <div class="b-pick">
      <p class="step"><span>1</span>Pick your flavours</p>
      <ul class="b-list">
        ${PRODUCTS.map(p => `<li class="b-row${soldOut(p.slug) ? ' is-out' : ''}" style="--tint:${p.tint}" data-brow="${p.slug}">
          <img class="b-thumb" src="${ART['red_' + p.slug] || photo(p.slug)}" alt="${esc(p.name)} CHEATCODE protein ice cream tub with Buffu logo" loading="lazy" width="96" height="96">
          <div><span class="b-name">${esc(p.name)}</span>${stockTag(p)}<span class="b-note">${esc(p.short)}</span><span class="b-price">${money(p.price)} per 100 ml tub</span></div>
          <div class="stepper">
            <button type="button" data-action="box-dec" data-slug="${p.slug}" aria-label="Remove one ${esc(p.name)}">${I.minus}</button>
            <output class="b-count" data-bcount="${p.slug}" aria-label="${esc(p.name)} in box">0</output>
            <button type="button" class="inc" data-action="box-inc" data-slug="${p.slug}" aria-label="Add one ${esc(p.name)}">${I.plus}</button>
          </div>
        </li>`).join('')}
      </ul>
      <div class="b-tools">
        <button type="button" class="txt-btn" data-action="box-fill">Fill the rest for me</button>
        <button type="button" class="txt-btn" data-action="box-clear">Empty box</button>
      </div>
    </div>
    <aside class="b-card" aria-label="Your box">
      <div>
        <p class="step" id="bsize-l"><span>2</span>Choose your box size</p>
        <div class="b-sizes" role="radiogroup" aria-labelledby="bsize-l">
          ${PACKS.map(n => `<button type="button" class="b-size" role="radio" data-action="box-size" data-size="${n}">${n}<small>tubs</small></button>`).join('')}
        </div>
      </div>
      <div>
        <div class="b-boxhead"><p class="step"><span>3</span>Your box</p><span class="b-tally" aria-live="polite"></span></div>
        <div class="b-slots" aria-hidden="true"></div>
        <ul class="b-summary"></ul>
      </div>
      <div>
        <p class="step"><span>4</span>Add to cart</p>
        <p class="b-status" aria-live="polite"></p>
        <p class="b-sub"></p>
        <button type="button" class="btn btn-ink b-cta" data-action="box-add"></button>
      </div>
    </aside>
  </div>`;
}

function boxCopy() {
  const t = Box.total(), s = Box.size, m = s - t;
  if (t === 0) return { status: `Pick ${s} to start`, sub: `Tap + on any flavour. Mix them however you like.`, cta: `Pick ${s} to start` };
  if (m > 0) return { status: `Add ${m} more tub${m === 1 ? '' : 's'}`, sub: `${t} of ${s} picked.`, cta: `Add ${m} more tub${m === 1 ? '' : 's'}` };
  const sub = boxPrice(Box.items), del = deliveryForTubs(t);
  return { status: 'Your box is ready', sub: `${money(sub)} + ${del ? money(del) + ' delivery' : 'FREE delivery'} = ${money(sub + del)} delivered in Ahmedabad in 30 min. UPI, cards and other online payments accepted. COD is not available.`, cta: `${Box.editing ? 'Update box' : 'Add box to cart'}: ${money(sub)}` };
}

function updateBuilder() {
  const root = $('#builder'); if (!root) { updateSticky(); return; }
  const t = Box.total(), s = Box.size, ready = Box.ready(), full = Box.full();
  PRODUCTS.forEach(p => {
    const n = Box.items[p.slug] || 0, out = $(`[data-bcount="${p.slug}"]`, root);
    if (out.textContent !== String(n)) { out.textContent = n; out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump'); }
    $(`[data-brow="${p.slug}"]`, root).classList.toggle('has', n > 0);
    $(`[data-action="box-dec"][data-slug="${p.slug}"]`, root).disabled = n === 0;
    $(`[data-action="box-inc"][data-slug="${p.slug}"]`, root).disabled = full || soldOut(p.slug);
  });
  $$('.b-size', root).forEach(b => {
    const n = +b.dataset.size, on = n === s;
    b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1;
    b.disabled = n < t;
    b.title = n < t ? `Remove ${t - n} tub${t - n === 1 ? '' : 's'} to pick ${n}` : '';
  });
  const fill = []; PRODUCTS.forEach(p => { for (let k = 0; k < (Box.items[p.slug] || 0); k++) fill.push(p); });
  let lastIdx = -1; if (Box.last) fill.forEach((p, i) => { if (p.slug === Box.last) lastIdx = i; });
  $('.b-slots', root).style.setProperty('--cols', s === 3 ? 3 : 6);
  $('.b-slots', root).innerHTML = Array.from({ length: s }, (_, i) => {
    const p = fill[i];
    return p ? `<div class="slot full${i === lastIdx ? ' pop' : ''}" style="--tint:${p.tint}"><img src="${ART['red_' + p.slug] || photo(p.slug)}" alt="${esc(p.name)} CHEATCODE tub with Buffu logo"></div>` : `<div class="slot">${I.plus}</div>`;
  }).join('');
  Box.last = null;
  const list = PRODUCTS.filter(p => Box.items[p.slug]);
  $('.b-summary', root).innerHTML = list.length ? list.map(p => `<li><span>${esc(p.name)} (${money(p.price)}/tub)</span><span>\u00d7 ${Box.items[p.slug]} = ${money(p.price * Box.items[p.slug])}</span></li>`).join('') : '<li class="empty">No flavours yet.</li>';
  $('.b-tally', root).innerHTML = `${t} <span class="of">/ ${s}</span>`;
  const c = boxCopy();
  $('.b-status', root).textContent = c.status;
  $('.b-sub', root).textContent = c.sub;
  const cta = $('.b-cta', root);
  cta.disabled = !ready;
  cta.innerHTML = `<span>${c.cta}</span>`;
  updateSticky();
}

/* ---------------- logo ---------------- */
const logo = (label = 'CHEATCODE') => `<img src="/logo.svg" alt="${label}" style="display:block;width:100%;height:auto">`;

/* ---------------- hero slider ----------------
   Full-bleed campaign banners. Desktop banner in landscape, mobile
   banner in portrait. Each slide declares whether the header/UI should
   be light or dark over it. */
function slideHTML(s, i) {
  const ext = `<div class="slide-ext" aria-hidden="true" style="background-image:url('${s.mobile}')"></div>`;
  // Pick portrait/landscape banner directly. Never put a data URI in
  // a source set, its comma breaks candidate parsing and renders black.
  const src = matchMedia('(orientation: portrait)').matches ? s.mobile : s.desktop;
  return `<div class="slide${i === 0 ? ' is-active' : ''}" data-theme="${s.theme}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${HERO_SLIDES.length}" ${i ? 'aria-hidden="true"' : ''}>
    ${ext}
    <a class="slide-link" href="${s.href}" draggable="false" ${i ? 'tabindex="-1"' : ''}>
      <span class="sr">${esc(s.alt)} Shop CHEATCODE.</span>
      <span class="slide-media"><img src="${src}" alt="" ${i === 0 ? 'fetchpriority="high"' : ''} decoding="async" draggable="false" onload="this.closest('.slide').classList.add('img-ready')" onerror="this.closest('.slide').classList.remove('img-ready');this.style.display='none'" style="object-position:${s.focus || '0% 50%'}"></span>
    </a>
  </div>`;
}

function heroHTML() {
  const n = HERO_SLIDES.length;
  return `<section class="hero" id="hero" aria-roledescription="carousel" aria-label="CHEATCODE campaign" data-theme="${HERO_SLIDES[0].theme}" style="--dur:${HERO.interval}ms">
  <h1 class="sr">CHEATCODE, healthy protein ice cream in Ahmedabad. Better Indulgence, cheat without regret.</h1>
  <div class="hero-fallback" aria-hidden="true"><div class="hf-copy"><p class="hf-k">Better Indulgence</p><p class="hf-h">Cheat without regret.</p><p class="hf-p">High protein, high fibre, zero added sugar in every 100 ml tub. Ahmedabad only, delivered in 30 minutes.</p></div><div class="hf-tubs"><img src="${photo('belgian-chocolate')}" alt=""><img src="${photo('vanilla-crunch')}" alt=""><img src="${photo('guava-chilli')}" alt=""></div></div>
  <div class="hero-vp" role="group" tabindex="0" aria-label="Slides. Use left and right arrow keys to change.">
    ${HERO_SLIDES.map(slideHTML).join('')}
  </div>
  <div class="hero-ui">
    <div class="wrap hero-ui-in">
      <div class="hero-ctrl">
        <div class="hero-dots">${HERO_SLIDES.map((s, i) => `<button class="hero-dot${i === 0 ? ' is-active' : ''}" data-action="hero-go" data-i="${i}" aria-label="Show slide ${i + 1}" ${i === 0 ? 'aria-current="true"' : ''}><i></i></button>`).join('')}</div>
        <span class="hero-count" aria-hidden="true">01 / ${String(n).padStart(2, '0')}</span>
        <button class="hero-pp" data-action="hero-pp" aria-label="Pause slideshow">${I.pause}</button>
      </div>
      <div class="btn-row hero-ctas"><a class="btn btn-red" href="/shop"><span>Shop CHEATCODE</span></a><a class="btn btn-ghost" href="/build"><span>Build your box</span></a></div>
    </div>
  </div>
</section>
<div class="hero-ctas-m wrap"><a class="btn btn-red" href="/shop"><span>Shop CHEATCODE</span></a><a class="btn btn-line" href="/build"><span>Build your box</span></a></div>`;
}

/* ---------------- page sections ---------------- */

/* Section 2 - scroll-driven statement + supplied square image.
   Words go from outline to filled as the section scrolls. */
const S2_LINES = [
  [['Ice cream was never']], [['the problem.']], [['The sugar was.', 'r']],
  [['We took it out,']], [['put'], ['protein', 'r'], ['in,']], [['and didn\u2019t touch']], [['the taste.']]
];
function s2HTML() {
  const words = (txt, cls) => txt.split(' ').filter(Boolean).map(w => `<span class="fw${cls ? ' ' + cls : ''}">${esc(w)}</span>`).join(' ');
  const lines = S2_LINES.map(l => `<span class="s2-line">${l.map(([t, c]) => words(t, c)).join(' ')}</span>`).join(' ');
  return `<section class="s2" id="s2" aria-label="Why CHEATCODE exists">
  <div class="s2-pin">
    <div class="s2-grid">
      <div class="s2-text">
        <p class="s2-statement" data-fill>${lines}</p>
        <div class="s2-foot"><p class="t-bm t-muted">Five flavours. One rule: if it doesn\u2019t taste like proper ice cream, it doesn\u2019t ship.</p><a class="link" href="/why">Why CHEATCODE</a></div>
      </div>
      <figure class="s2-fig"><img src="${ART.s2}" alt="Sugar cubes being tipped into a bin beside a tub of CHEATCODE Midnight Cookies" loading="lazy" decoding="async" width="1000" height="1000"></figure>
    </div>
  </div>
</section>`;
}

const benefitsHTML = (gramFree = false) => `
<section class="sec ben-sec" aria-labelledby="ben-h">
  <div class="wrap">
    ${secHead('Three things in every tub.', '', { id: 'ben-h' })}
    <div class="ben">
      ${gramFree ? `<div class="ben-row"><span class="ben-num">01</span><p class="ben-title"><span class="big">High</span><span>protein</span></p><p class="ben-copy t-bm">Made with real milk and whey protein in every 100 ml tub.</p></div>
      <div class="ben-row"><span class="ben-num">02</span><p class="ben-title"><span class="big">Zero</span><span>added sugar</span></p><p class="ben-copy t-bm">Zero added sugar. Not less. Zero.</p></div>
      <div class="ben-row"><span class="ben-num">03</span><p class="ben-title"><span class="big">High</span><span>fibre</span></p><p class="ben-copy t-bm">Fibre in every 100 ml tub, so the cheat feels complete.</p></div>` : `<div class="ben-row"><span class="ben-num">01</span><p class="ben-title"><span class="big">8-10G</span><span>High protein</span></p><p class="ben-copy t-bm">8-10g of protein in every 100 ml tub.</p></div>
      <div class="ben-row"><span class="ben-num">02</span><p class="ben-title"><span class="big">0G</span><span>Added sugar</span></p><p class="ben-copy t-bm">Zero added sugar. Not less. Zero.</p></div>
      <div class="ben-row"><span class="ben-num">03</span><p class="ben-title"><span class="big">3-5G</span><span>Fibre</span></p><p class="ben-copy t-bm">3-5g of fibre in every 100 ml tub.</p></div>`}
    </div>
  </div>
</section>`;

/* Full-bleed image moment with a scroll-linked mask reveal */
const scoopHTML = () => `
<section class="scoop" aria-label="Taste first">
  <h2 class="scoop-h t-dxl"><span>Taste</span> <span>first.</span></h2>
  <figure class="scoop-fig" data-mask><img src="${ART.b2}" alt="Buffu running with a tub of CHEATCODE Belgian Chocolate, ice cream delivery in Ahmedabad" loading="lazy" decoding="async" width="2000" height="1126"></figure>
</section>`;

const whyHTML = (slug = 'belgian-chocolate') => `
<section class="sec sec-soft" aria-labelledby="why-h2">
  <div class="wrap">
    ${secHead('Read the label.', '<p class="t-bl t-muted">Everything that matters is printed right on the pack.</p>', { id: 'why-h2' })}
    <div class="anat-stage">
      <div class="anat-col l">
        <div class="co"><strong>8-10g protein</strong><span>Per 100 ml tub. Front and centre, where it belongs.</span></div>
        <div class="co"><strong>3-5g fibre</strong><span>Per 100 ml tub, in every flavour.</span></div>
      </div>
      <div class="anat-tub"><img src="${photo(slug)}" alt="${esc(P(slug).name)} CHEATCODE tub with 8-10g protein, 3-5g fibre and zero added sugar" loading="lazy" width="641" height="800"></div>
      <div class="anat-col r">
        <div class="co"><strong>Zero added sugar</strong><span>It says zero because it means zero.</span></div>
        <div class="co"><strong>100 ml tub</strong><span>Every flavour, one CHEATCODE size.</span></div>
      </div>
    </div>
  </div>
</section>`;

/* Flavour panels: pinned horizontal scroll on desktop, swipe on mobile */
function panelHTML(p, i) {
  const q = getSel(p.slug);
  return `<article class="fp" style="--tint:${p.tint}" aria-label="${esc(p.name)}">
    <a class="fp-media" href="/flavour/${p.slug}" aria-label="View ${esc(p.name)}" draggable="false">
      <span class="fp-idx" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <img src="${ART['zip_' + p.slug] || photo(p.slug)}" alt="${esc(p.name)} CHEATCODE tub with ${esc(p.name.toLowerCase())} ice cream" loading="lazy" decoding="async" width="900" height="900" draggable="false">
    </a>
    <div class="fp-body">
      <h3 class="fp-name"><a href="/flavour/${p.slug}">${esc(p.name)}</a></h3>
      ${stockTag(p)}
      <p class="fp-desc">${esc(p.short)}</p>
      ${qtyHTML(p.slug, q, { label: `Pack size for ${p.name}` })}
      <div class="card-buy">
        <span class="card-price" data-price="${p.slug}"><strong>${money(packPrice(p.slug, q))}</strong><span class="card-delivered" data-delivered="${p.slug}">${deliveredNote(p.slug, q)}</span></span>
        ${soldOut(p.slug) ? soldOutBtn() : `<button class="btn btn-red" data-action="add-pack" data-slug="${p.slug}"><span>Add ${q} tubs</span></button>`}
      </div>
    </div>
  </article>`;
}
const flavoursHTML = () => `
<section class="fl" id="flavours" aria-labelledby="fl-h">
  <div class="wrap fl-head"><h2 id="fl-h" class="t-dl">Meet your new obsession.</h2><p class="t-bl t-muted">${PRODUCTS.length} flavours. Packs of 3, 6, 9 or 12. Swipe to see them all.</p></div>
  <div class="fl-pin">
    <div class="fl-track" tabindex="-1">
      <div class="fl-intro">
        <p class="t-dxl" aria-hidden="true">Meet your new obsession.</p>
        <p class="t-bl t-muted">${PRODUCTS.length} flavours. Packs of 3, 6, 9 or 12.</p>
        <a class="link" href="/shop">Shop all flavours</a><br><button class="txt-btn" type="button" data-action="finder-open">Not sure? Find your flavour</button>
      </div>
      ${PRODUCTS.map(panelHTML).join('')}
    </div>
    <div class="wrap fl-progress" aria-hidden="true"><span><i></i></span></div>
  </div>
</section>`;

const railHTML = (exclude, title = 'Meet your new obsession.') => {
  const list = PRODUCTS.filter(p => p.slug !== exclude);
  return `<section class="sec" aria-labelledby="rail-h" style="overflow:hidden">
  <div class="wrap">
    ${secHead(title, `<div style="display:flex;align-items:center;gap:var(--s4);flex-wrap:wrap"><p class="t-bl t-muted">${list.length} flavours. Packs of 3, 6, 9 or 12.</p>
      <div class="rail-ctrl"><button class="round" data-action="rail" data-dir="-1" aria-label="Previous flavours">${I.left}</button><button class="round" data-action="rail" data-dir="1" aria-label="Next flavours">${I.right}</button></div></div>`, { id: 'rail-h' })}
  </div>
  <div class="rail" data-rail tabindex="0" aria-label="Flavours, scroll horizontally">${list.map(cardHTML).join('')}</div>
</section>`;
};

const buildSecHTML = (h = 'h2', pageTop = false) => `
<section class="sec build-sec${pageTop ? ' page-top' : ''}" id="build" aria-labelledby="build-h">
  <div class="wrap">
    ${secHead('Your craving. Your rules.', '<p class="t-bl t-muted">Mix any flavours into one box of 3, 6, 9 or 12 tubs of 100 ml. Your box is priced as the sum of the tubs you pick.</p>', { h, id: 'build-h' })}
    ${builderHTML()}
    ${pageTop ? trustHTML() : ''}
  </div>
</section>`;

/* Flavour spotlight with the cookies & cream scoop image */
function spotlightHTML(slug = 'midnight-cookies') {
  const p = P(slug), q = getSel(slug);
  return `<section class="sec spot" aria-labelledby="spot-h">
  <div class="wrap spot-grid">
    <figure class="spot-fig" data-reveal-img><img src="${ART.b1}" alt="A spoon of CHEATCODE Midnight Cookies high protein ice cream with zero added sugar" loading="lazy" decoding="async" width="1200" height="1200"></figure>
    <div class="spot-body" style="--tint:${p.tint}">
      <h2 id="spot-h" class="t-dxl reveal">Built for 1&nbsp;a.m.</h2>
      <div class="spot-prod">
        <img src="${ART['redgal_' + slug] || photo(slug)}" alt="${esc(p.name)} tub" loading="lazy" width="641" height="800">
        <div><p class="t-dm">${esc(p.name)}</p>${stockTag(p)}<p class="t-bm t-muted">${esc(p.short)}</p></div>
      </div>
      ${qtyHTML(slug, q, { label: `Pack size for ${p.name}` })}
      <div class="card-buy">
        <span class="card-price" data-price="${slug}"><strong>${money(packPrice(slug, q))}</strong><span class="card-delivered" data-delivered="${slug}">${deliveredNote(slug, q)}</span></span>
        ${soldOut(slug) ? soldOutBtn() : `<button class="btn btn-red" data-action="add-pack" data-slug="${slug}"><span>Add ${q} tubs</span></button>`}
      </div>
    </div>
  </div>
</section>`;
}

const socialHTML = () => `
<section class="sec social" aria-labelledby="ugc-h">
  <div class="wrap">
    ${secHead('Post your cheat.', `<p class="t-bl t-muted">Tag <b style="color:var(--ink)">${CONFIG.instagram}</b>. The best posts end up here.</p>`, { id: 'ugc-h' })}
    <!-- Lifestyle grid: swap in real customer posts as they come in -->
    <div class="ugc2">
      <a class="ug" style="--ar:1100/1031" href="/shop" data-reveal-img aria-label="Friends sharing CHEATCODE tubs. Shop CHEATCODE"><img src="${ART.b3}" alt="" loading="lazy" decoding="async"><span class="ugc-cap"><span>${CONFIG.instagram}</span></span></a>
      <a class="ug" style="--ar:1738/905" href="/shop" data-reveal-img aria-label="A family sharing CHEATCODE. Shop CHEATCODE"><img src="${ART.family}" alt="" loading="lazy" decoding="async"><span class="ugc-cap"><span>${CONFIG.instagram}</span></span></a>
    </div>
  </div>
</section>`;


/* Real customer review videos from the @houseofcheatcode Instagram
   highlights, identified from the story archive on 2026-12-23.
   Video data is lazy-loaded from separate /reviews/review-*.js chunks (base64 MP4)
   because the GitHub connector cannot push binary files. */
const REVIEWS = [
  { id: 'review-26', poster: window.CC_ASSETS[14] },
  { id: 'review-32', poster: window.CC_ASSETS[15] },
  { id: 'review-33', poster: window.CC_ASSETS[16] },
  { id: 'review-34', poster: window.CC_ASSETS[17] },
  { id: 'review-35', poster: window.CC_ASSETS[18] },
  { id: 'review-44', poster: window.CC_ASSETS[19] },
  { id: 'review-45', poster: window.CC_ASSETS[20] }
];
const reviewsHTML = (withHead = true, all = false) => `
<section class="sec" id="reviews" aria-labelledby="${withHead ? 'rev-h' : 'reviews-h'}">
  <div class="wrap">
    ${withHead ? secHead('Ahmedabad tried it first.', '<p class="t-bl t-muted">Real customer review videos from our Instagram highlights. No scripts, no ratings we made up.</p>', { id: 'rev-h' }) : ''}
    <div class="rev-grid">
      ${(all ? REVIEWS : REVIEWS.slice(0, 4)).map((r, i) => `<figure class="rev-card"><div class="rev-media"><video playsinline webkit-playsinline preload="none" poster="${r.poster}" data-review="${r.id}" aria-label="Customer review video ${i + 1} from CHEATCODE Instagram highlights"></video><span class="rev-tag">Real customer review</span><button class="rev-play" type="button" data-review-play="${r.id}" aria-label="Play customer review video ${i + 1}"><span></span></button></div><figcaption class="rev-cap">Real customer review<span class="rev-theme">${['Street tasting in Ahmedabad, on camera.','First taste, on camera. From our Instagram highlights.','Street tasting in Ahmedabad. Watch the first reaction.','A real customer moment, shared with CHEATCODE.','Another first taste from the Reviews highlight.','Customer feedback we live for.','A customer moment shared with CHEATCODE.'][i]}</span></figcaption></figure>`).join('')}
    </div>
  </div>
</section>`;
let reviewsLoaded = false, reviewsLoading = false, reviewObjectUrls = [];
function reviewBlobUrl(dataUri) {
  const comma = dataUri.indexOf(',');
  if (comma < 0) return dataUri;
  const meta = dataUri.slice(0, comma);
  const mime = (meta.match(/data:([^;]+)/) || [])[1] || 'video/mp4';
  const binary = atob(dataUri.slice(comma + 1));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
  reviewObjectUrls.push(url);
  return url;
}
function mountReviews() {
  if (route.name === 'home') return;
  const sec = $('#reviews'); if (!sec) return;
  const videos = $$('video[data-review]', sec);
  const setState = (state, label) => videos.forEach(v => {
    const card = v.closest('.rev-card');
    if (!card) return;
    card.classList.toggle('loading', state === 'loading');
    card.classList.toggle('ready', state === 'ready');
    const tag = card.querySelector('.rev-tag');
    if (tag && label) tag.textContent = label;
  });
  const assignVideos = () => {
    const vids = window.CC_REVIEW_VIDEOS || {};
    let assigned = 0;
    videos.forEach(v => {
      const dataUri = vids[v.dataset.review];
      if (!dataUri || v.dataset.reviewReady === '1') return;
      try {
        v.src = reviewBlobUrl(dataUri);
      } catch (err) {
        v.src = dataUri;
      }
      v.preload = 'metadata';
      v.controls = false;
      v.dataset.reviewReady = '1';
      v.load();
      assigned++;
    });
    if (assigned) setState('ready', 'Real customer review');
    return assigned > 0;
  };
  const load = id => { load.current = id;
    if (reviewsLoading) return;
    if (window.CC_REVIEW_VIDEOS && assignVideos()) return;
    reviewsLoading = true;
    setState('loading', 'Loading review');
    const sc = document.createElement('script');
    sc.src = '/reviews/' + (load.current || 'videos') + '.js';
    sc.async = true;
    sc.onload = () => {
      reviewsLoading = false;
      if (!assignVideos()) setState('error', 'Tap video controls');
    };
    sc.onerror = () => {
      reviewsLoading = false;
      setState('error', 'Tap video controls');
      videos.forEach(v => { v.controls = true; });
    };
    document.head.appendChild(sc);
  };
  videos.forEach(v => {
    const card = v.closest('.rev-card');
    v.addEventListener('playing', () => { v.controls = true; card && card.classList.add('playing'); });
    v.addEventListener('play', () => { v.controls = true; card && card.classList.add('playing'); });
    v.addEventListener('pause', () => { if (!v.ended) v.controls = false; card && card.classList.remove('playing'); });
    v.addEventListener('ended', () => { v.controls = false; card && card.classList.remove('playing'); try { v.currentTime = 0; v.load(); } catch (err) {} const tag = card && card.querySelector('.rev-tag'); if (tag) tag.textContent = 'Real customer review'; });
    v.addEventListener('error', () => {
      if (card) card.classList.remove('playing');
      const tag = card && card.querySelector('.rev-tag');
      if (tag) tag.textContent = 'Tap video controls';
    }, true);
  });
  $$('[data-review-play]', sec).forEach(btn => btn.addEventListener('click', event => {
    event.preventDefault();
    const v = $(`video[data-review="${btn.dataset.reviewPlay}"]`, sec);
    if (!v) return;
    if (v.dataset.reviewReady === '1' && v.src) {
      const attempt = v.play();
      if (attempt && attempt.catch) attempt.catch(() => {
        v.controls = true;
        const card = v.closest('.rev-card');
        const tag = card && card.querySelector('.rev-tag');
        if (tag) tag.textContent = 'Tap video controls';
      });
      return;
    }
    load(btn.dataset.reviewPlay);
    const card = v.closest('.rev-card');
    const tag = card && card.querySelector('.rev-tag');
    if (tag) tag.textContent = 'Loading, tap again';
  }));
  /* Posters only on initial render. Each video chunk loads on tap. */
}

const finalHTML = () => `
<section class="sec final" aria-labelledby="final-h">
  <div class="wrap">
    <h2 id="final-h" class="t-dxl reveal">Ready to cheat?</h2>
    <p class="t-bl">Cheat without regret.</p>
    <div class="btn-row"><a class="btn btn-white" href="/shop"><span>Shop now</span></a><a class="btn btn-line on-red" href="/build"><span>Build your box</span></a></div>
    <div class="final-tubs" aria-hidden="true">${PRODUCTS.map(p => `<img src="${photo(p.slug)}" alt="" loading="lazy" width="641" height="800">`).join('')}</div>
  </div>
</section>`;

const marqueeHTML = words => `<div class="marquee" aria-hidden="true"><div class="marquee-track">${Array(2).fill(words.map(w => `<span>${w}<i>/</i></span>`).join('')).join('')}</div></div>`;

const Pages = {
  home() {
    return {
      title: 'CHEATCODE | Protein Ice Cream in Ahmedabad, Better Indulgence',
      desc: 'CHEATCODE is a better indulgence brand, starting with real ice cream: 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. Five flavours from ₹99 to ₹149 per tub. Ahmedabad only, get your ice cream in 30 minutes. Packs of 3, 6, 9 or 12, or build your own box.',
      hero: true,
      html: `${heroHTML()}
${s2HTML()}
${benefitsHTML(true)}
${scoopHTML()}
${flavoursHTML()}
${marqueeHTML(['Cheat without regret', 'Better Indulgence', 'High protein', 'No added sugar', 'High fibre', 'Ahmedabad in 30 minutes'])}
${buildSecHTML()}
${spotlightHTML()}
${finalHTML()}`
    };
  },

  shop() {
    return {
      title: 'Buy Healthy Protein Ice Cream in Ahmedabad | CHEATCODE',
      desc: 'Order CHEATCODE healthy protein ice cream in Ahmedabad: five flavours, 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. Vanilla Crunch ₹139, Belgian Chocolate ₹149, Blueberry Cheesecake ₹119, Guava Chilli ₹99, Midnight Cookies ₹129 per tub. Ahmedabad only, delivered in 30 minutes.',
      html: `<section class="sec page-top" aria-labelledby="shop-h"><div class="wrap">
    ${secHead('Shop protein ice cream', '<p class="shop-rule"><b>3 / 6 / 9 / 12</b>Every flavour comes in packs of 3, 6, 9 or 12 tubs of 100 ml. Prices per tub: Vanilla Crunch ₹139, Belgian Chocolate ₹149, Blueberry Cheesecake ₹119, Guava Chilli ₹99, Midnight Cookies ₹129. Ahmedabad only, get your ice cream in 30 minutes.</p>', { h: 'h1', id: 'shop-h' })}
    ${utilityHTML()}
    <div class="grid-cards">${PRODUCTS.map(cardHTML).join('')}
      <div class="box-banner"><div><h2 class="t-dm">Can\u2019t pick one?</h2><p class="t-bl">Mix any flavours into one box of 3, 6, 9 or 12. Priced as the sum of the tubs you pick.</p></div><a class="btn btn-white" href="/build"><span>Build your box</span></a></div>
    </div></div></section>
${reviewsHTML()}`
    };
  },

  product(slug) {
    const p = P(slug); if (!p) return Pages.notfound();
    const q = getSel(slug), n = p.nutrition;
    const row = (k, v) => v ? `<tr><th scope="row">${k}</th><td>${v}</td></tr>` : '';
    return {
      title: `${p.name} Protein Ice Cream - 8-10g Protein, No Added Sugar | CHEATCODE`,
      desc: `${p.name} protein ice cream by CHEATCODE: ${p.short} 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. ${money(p.price)} per tub, packs of 3, 6, 9 or 12. Ahmedabad only, get your ice cream in 30 minutes.`,
      ld: { '@context': 'https://schema.org', '@type': 'Product', name: `CHEATCODE ${p.name}`, description: p.desc, image: [`https://houseofcheatcode.com/images/${slug}.webp`], sku: slug, brand: { '@type': 'Brand', name: 'CHEATCODE' }, size: '100 ml',
        offers: packOffers(slug, p.stock === 'out' ? 'https://schema.org/OutOfStock' : p.stock === 'limited' ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/InStock') },
      bar: 'pdp', slug,
      html: `<section class="page-top" style="padding-bottom:var(--sec)">
  <div class="wrap pdp" style="--tint:${p.tint}">
    <div class="pdp-gal">
      <div class="pdp-media" data-gal aria-roledescription="gallery" aria-label="${esc(p.name)} images">
        <figure class="gal-slide is-on photo"><img src="${ART['zip_' + slug] || photo(slug)}" alt="${esc(p.name)} CHEATCODE tub surrounded by ${esc(p.name.toLowerCase())} ingredients" width="900" height="900" fetchpriority="high"></figure>
        <figure class="gal-slide photo" aria-hidden="true"><img src="${ART['redgal_' + slug] || photo(slug)}" alt="${esc(p.name)} CHEATCODE ice cream tub, 100 ml, 8-10g protein" width="641" height="800" loading="lazy"></figure>
      </div>
      <div class="gal-thumbs" role="group" aria-label="Choose image">
        <button class="gal-th photo" data-action="gal" data-i="0" aria-label="Show photo with ingredients" aria-pressed="true"><img src="${ART['zip_' + slug] || photo(slug)}" alt=""></button>
        <button class="gal-th photo" data-action="gal" data-i="1" aria-label="Show tub" aria-pressed="false"><img src="${ART['redgal_' + slug] || photo(slug)}" alt=""></button>
      </div>
    </div>
    <div>
      <p class="crumb"><a href="/shop">Shop</a> / ${esc(p.name)}</p>
      <h1 class="t-dl">${esc(p.name)}</h1>
      ${stockTag(p)}
      <p class="pdp-desc t-bl t-muted">${esc(p.desc)}</p>
      <div class="pdp-trio" aria-label="In every tub"><div><strong>8-10G</strong><span>Protein per 100 ml tub</span></div><div><strong>0G</strong><span>Added sugar</span></div><div><strong>3-5G</strong><span>Fibre per 100 ml tub</span></div></div>
      <div class="pdp-price"><span class="t-dm" data-price="${slug}">${money(packPrice(slug, q))}</span><span class="t-bs t-muted" data-pricenote="${slug}">${money(p.price)} per 100 ml tub. ${deliveredNote(slug, q)}.</span></div>
      <div class="pdp-buy" id="pdp-buy">
        <p class="qty-hint">Choose your pack of 100 ml tubs. Minimum 3 tubs. Ahmedabad only, get your ice cream in 30 minutes. Delivery ₹60 for 3/6 tubs, FREE for 9/12 tubs.</p>
        ${qtyHTML(slug, q, { lg: true, label: `Pack size for ${p.name}` })}
        ${soldOut(slug) ? soldOutBtn('btn-block') : `<button class="btn btn-red btn-block" data-action="add-pack" data-slug="${slug}"><span>Add ${q} tubs to cart</span></button>`}
      </div>
      ${soldOut(slug) ? '' : `<a class="box-link" href="/build" data-action="box-seed" data-slug="${slug}"><span>Want to mix flavours? Start a box with ${esc(p.name)}.</span>${I.arrow}</a>`}
      <div class="pin-inline"><p class="utility-k">Delivery check</p><p class="t-bs t-muted">Check your Ahmedabad PIN before you order.</p>${pinCheckHTML('pdp-pin')}</div>
      ${trustHTML()}
      <div class="acc-group">
        <details class="acc" open><summary>Nutrition<i></i></summary><div class="acc-body">
          <table class="ntable"><caption class="sr">Nutrition per tub</caption><tbody>
          ${row('Tub size', n.size)}${row('Protein', n.protein)}${row('Added sugar', n.addedSugar)}${row('Dietary fibre', n.fiber)}${row('Energy', n.energy)}${row('Carbohydrates', n.carbs)}${row('Fat', n.fat)}
          </tbody></table></div></details>
        <details class="acc"><summary>Ingredients<i></i></summary><div class="acc-body"><p>${p.ingredients ? esc(p.ingredients) : 'Full ingredient and allergen details are printed on the pack. If you need anything specific before ordering, email ' + CONFIG.email + ' and we will help.'}</p></div></details>
        <details class="acc"><summary>Storage<i></i></summary><div class="acc-body"><p>Keep frozen. Let it sit for a couple of minutes before the first scoop.</p></div></details>
      </div>
    </div>
  </div>
</section>
${reviewsHTML()}
${railHTML(slug, 'You might also cheat with')}
<section class="sec sec-red sec-tight"><div class="wrap" style="display:flex;justify-content:space-between;align-items:flex-end;gap:var(--s4);flex-wrap:wrap">
  <h2 class="t-dl" style="max-width:12ch">Mix it up. Build your box.</h2><a class="btn btn-white" href="/build"><span>Build your box</span></a></div></section>`
    };
  },

  build() {
    return {
      title: 'Build Your Own Protein Ice Cream Box | CHEATCODE',
      desc: 'Mix any CHEATCODE flavours into one box of 3, 6, 9 or 12 tubs, priced as the sum of the tubs you pick. 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. Ahmedabad only, delivered in 30 minutes.',
      bar: 'build',
      html: buildSecHTML('h1', true)
    };
  },

  why() {
    return {
      title: 'Why CHEATCODE | Healthy Ice Cream, Better Indulgence',
      desc: 'Why CHEATCODE: Better Indulgence, starting with ice cream. 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. Real ice cream with nothing to talk yourself out of.',
      html: `<section class="sec page-top" aria-labelledby="why-h" style="padding-bottom:0"><div class="wrap">
        <h1 id="why-h" class="t-dxl reveal" style="max-width:10ch">Why <span class="t-red">CHEATCODE</span></h1>
        <p class="t-bl t-muted measure" style="margin-top:var(--s4)">Most \u201chealthy\u201d desserts taste like a lecture. We started from ice cream and worked backwards.</p></div></section>
        ${benefitsHTML()}${whyHTML('guava-chilli')}${finalHTML()}`
    };
  },

  about() {
    return {
      title: 'About CHEATCODE | Better Indulgence Brand from Ahmedabad',
      desc: 'CHEATCODE is a better indulgence brand, starting with ice cream. 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar, and no boring compromises.',
      html: `<section class="sec page-top" aria-labelledby="about-h"><div class="wrap story">
        <div>
          <h1 id="about-h" class="t-dxl reveal">No more negotiating.</h1>
          <p class="t-bl t-muted">Every scoop used to come with a deal. Just one bite. Fine, half the tub. Then the regret.</p>
          <p class="t-bl t-muted">CHEATCODE ends the negotiation. Better Indulgence, starting with real ice cream: 8-10g of protein and 3-5g of fibre per 100 ml tub, and zero added sugar.</p>
          <p class="t-dm punch">Nothing to talk yourself out of.</p>
          <div class="btn-row" style="margin-top:var(--s5)"><a class="btn btn-red" href="/shop"><span>Shop CHEATCODE</span></a><a class="btn btn-line" href="/team"><span>Meet the team</span></a></div>
        </div>
        <div class="story-img"><img src="${photo('midnight-cookies')}" alt="Midnight Cookies CHEATCODE tub" width="641" height="800" loading="lazy" decoding="async"></div>
      </div></section>
      ${marqueeHTML(['Better Indulgence', 'Cheat without regret'])}
      ${finalHTML()}`
    };
  },


  team() {
    const lead = [
      { name: 'Siddharth Singh Rajput', role: 'Founder & CMO',
        bio: [
          'Siddharth is the Founder and CMO of CHEATCODE and the final decision-maker on where the brand goes. He launched CHEATCODE in Ahmedabad in October 2026 with one conviction: healthy ice cream should taste like ice cream first, and the nutrition should make it better, not make excuses for it.',
          'A BBA student at Ahmedabad University, he brings 3 years of digital marketing experience to his first venture. That mix shows in how CHEATCODE is built: premium, minimal and bold, with trust and taste ahead of shortcuts.',
          'His focus is leadership, vision, finance, brand strategy, marketing, creative direction, growth, product vision, customer acquisition and partnerships. Siddharth sets the vision, brand and growth direction and leads key finance and partnership decisions, while Karan runs finance, operations and execution. The goal is not a small niche health-food label. It is to build CHEATCODE into a major Indian better-for-you indulgence and FMCG brand, Ahmedabad first, then national.'
        ],
        focus: ['Leadership', 'Vision', 'Finance', 'Brand strategy', 'Marketing', 'Creative direction', 'Growth', 'Product vision', 'Customer acquisition', 'Partnerships'] },
      { name: 'Karan Singh Pawar', role: 'Co-Founder & CEO',
        bio: [
          'Karan Singh Pawar is Co-Founder and CEO of CHEATCODE. He leads the business engine behind the brand: finance, operations, manufacturing and supply chain. His focus is production planning, cold chain discipline, stock management, delivery readiness and cost control, the systems that decide whether a bold idea becomes a working company.',
          'While Siddharth sets the vision and growth direction, Karan owns execution on the ground, making sure every tub reaches the customer exactly as promised.',
          'His goal is clear: build an operating backbone strong enough to scale CHEATCODE beyond Ahmedabad without ever breaking quality or trust.'
        ],
        focus: ['Finance', 'Operations', 'Manufacturing', 'Supply chain', 'Business development', 'Execution'] },
      { name: 'Jignesh Salvi', role: 'Chief Brand Officer',
        bio: [
          'Jignesh Kanubhai Salvi is Chief Brand Officer of CHEATCODE. He leads branding, brand strategy, creative direction and identity for the company.',
          'His focus is guarding the premium red, black and white system and the taste-first Better Indulgence positioning across every touchpoint, from social media and packaging-facing creative to campaigns and the website. Jignesh makes sure CHEATCODE always feels premium, bold and unmistakable, never like a generic health-food label or a discount page.',
          'His goal is to build a brand people recognise instantly, even before they see the logo.'
        ],
        focus: ['Branding', 'Brand strategy', 'Creative direction', 'Identity'] }
    ];
    const team = [
      { name: 'Mahek Agrawal', role: 'Growth & Community Lead',
        bio: [
          'Mahek Agrawal is Growth and Community Lead at CHEATCODE. She leads growth experiments, community building, founding customers, sampling and feedback loops for the brand.',
          'Her focus is the full journey from first taste to repeat order: finding new customers, listening to what they love and what they question, and turning that feedback into better growth decisions. Mahek builds the community that does not just buy CHEATCODE, but talks about it, recommends it and brings others in.',
          'Her goal is an Ahmedabad community strong enough to grow the brand by word of mouth.'
        ],
        focus: ['Growth experiments', 'Community', 'Sampling', 'Feedback loops', 'Repeat customers'] },
      { name: 'Ritika Trivedi', role: 'Creative Director',
        bio: [
          'Ritika Trivedi is Creative Director at CHEATCODE. She directs creative across campaigns, content, packaging-facing creative and visual storytelling.',
          'Her focus is how the brand looks, moves and speaks, from reels and carousels to shoots, launches and every visual asset that leaves the building. Ritika keeps every piece of creative premium, bold and unmistakably CHEATCODE, with a standard that never settles for ordinary.',
          'Her goal is creative that stops the scroll, stays in memory and makes people want their first tub.'
        ],
        focus: ['Campaigns', 'Content', 'Visual storytelling', 'Packaging-facing creative'] }
    ];
    const card = (m, cls) => `<article class="team-card ${cls}">
      <div class="team-card-top"><span class="team-mark" aria-hidden="true"></span></div>
      <h2 class="team-name">${m.name}</h2>
      <p class="team-role">${m.role}</p>
      <div class="team-rule"></div>
      ${m.bio.map(b => `<p class="team-bio">${b}</p>`).join('')}
      <div class="team-focus">${m.focus.map(f => `<span class="chip">${f}</span>`).join('')}</div>
    </article>`;
    return {
      title: 'CHEATCODE Team | Siddharth Singh Rajput, Karan Singh Pawar and Team',
      desc: 'Meet the CHEATCODE team: Siddharth Singh Rajput, Founder and CMO; Karan Singh Pawar, Co-Founder and CEO; Jignesh Salvi, Chief Brand Officer; Mahek Agrawal, Growth and Community Lead; Ritika Trivedi, Creative Director. Building a better-for-you indulgence brand from Ahmedabad.',
      html: `<section class="sec team-first" aria-labelledby="team-h"><div class="wrap">
        <p class="eyebrow">THE PEOPLE</p>
        <h1 id="team-h" class="t-dxl reveal" style="max-width:12ch">Small team. Big cheat.</h1>
        <p class="t-bl t-muted measure" style="margin:var(--s4) 0 var(--s6)">CHEATCODE is built by a small founding team in Ahmedabad, with one rule across every role: taste first, premium always, no shortcuts that break trust.</p>
        <div class="team-lead">${card(lead[0], 'lead primary')}${card(lead[1], 'lead secondary')}${card(lead[2], 'lead secondary')}</div>
        <div class="team-grid">${team.map(m => card(m, '')).join('')}</div>
      </div></section>
      ${finalHTML()}`
    };
  },

  reviews() {
    return {
      title: 'Customer Reviews | CHEATCODE',
      desc: 'Real CHEATCODE customer review videos from the @houseofcheatcode Instagram highlights. No scripts, no ratings we made up. High protein ice cream in Ahmedabad, delivered in 30 minutes.',
      html: `<section class="sec page-top" aria-labelledby="reviews-h" style="padding-bottom:0"><div class="wrap">
        <p class="eyebrow">CUSTOMER REVIEWS</p>
        <h1 id="reviews-h" class="t-dxl reveal" style="max-width:14ch">Ahmedabad tried it first.</h1>
        <p class="t-bl t-muted measure" style="margin:var(--s4) 0 var(--s5)">Real customer review videos from our Instagram highlights. No scripts, no ratings we made up.</p>
        <div class="btn-row"><a class="btn btn-red" href="/shop"><span>Shop CHEATCODE</span></a><a class="btn btn-line" href="https://www.instagram.com/houseofcheatcode/" target="_blank" rel="noopener"><span>@houseofcheatcode</span></a></div>
      </div></section>
      ${reviewsHTML(false, true)}
      ${finalHTML()}`
    };
  },

  cart() {
    return { title: 'Your cart | CHEATCODE', desc: 'Your CHEATCODE cart.',
      html: `<section class="sec page-top"><div class="wrap"><div class="cart-wrap"><h1 class="t-dl" style="margin-bottom:var(--s5)">Your cart</h1><div id="cart-page"></div></div></div></section>` };
  },

  checkout() {
    if (!Cart.items.length) return { redirect: '/cart' };
    const f = (id, label, type = 'text', ac = '', full = false, extra = '', msg = '') => `<div class="field${full ? ' full' : ''}"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" autocomplete="${ac}" required ${extra}><p class="msg" id="${id}-m">${msg || `Enter your ${label.toLowerCase()}.`}</p></div>`;
    return {
      title: 'Checkout | CHEATCODE', desc: 'Checkout.',
      html: `<section class="sec page-top"><div class="wrap">
      <h1 class="t-dl" style="margin-bottom:var(--s6)">Checkout</h1>
      <div class="co-grid">
        <form id="co-form" novalidate>
          <fieldset class="fs"><legend><span>1</span>Contact</legend><div class="fgrid">
            ${f('email', 'Email', 'email', 'email', true, '', 'Enter a valid email address.')}${f('phone', 'Phone', 'tel', 'tel', true, 'inputmode="tel" pattern="[0-9+ ]{10,15}"', 'Enter a 10-digit phone number.')}
          </div></fieldset>
          <fieldset class="fs"><legend><span>2</span>Delivery</legend><div class="fgrid">
            ${f('fname', 'First name', 'text', 'given-name')}${f('lname', 'Last name', 'text', 'family-name')}
            ${f('addr', 'Address', 'text', 'street-address', true)}
            ${f('city', 'City', 'text', 'address-level2')}${f('pin', 'PIN code', 'text', 'postal-code', false, 'inputmode="numeric" pattern="[0-9]{6}" maxlength="6"', 'Enter a 6-digit PIN code.')}
          </div><p class="t-bs t-muted" style="margin-top:var(--s2)">Ahmedabad only. Get your ice cream in 30 minutes. Delivery is ₹60 for 3/6 tubs and FREE for 9/12 tubs. If your order arrives damaged or melted, send us an unboxing video on <a class="link" href="/whatsapp" target="_blank" rel="noopener">WhatsApp</a> for a same-day return/refund.</p></fieldset>
          <fieldset class="fs"><legend><span>3</span>Payment</legend>
            <div class="pay">
              <label><input type="radio" name="pay" value="upi" checked>UPI<small>GPay, PhonePe, Paytm</small></label>
              <label><input type="radio" name="pay" value="card">Card<small>Credit or debit</small></label>
            </div>
            <p class="t-bs t-muted" style="margin-top:var(--s2)">UPI, cards and other online payment methods accepted, processed securely by Razorpay. COD is not available. Need help? <a class="link" href="/whatsapp" target="_blank" rel="noopener">WhatsApp us on +91 79844 92735</a>.</p>
          </fieldset>
          <div id="co-err"></div>
          <button class="btn btn-red btn-block" type="submit" id="co-submit" style="min-height:64px;font-size:21px"><span>Place order - ${money(Cart.subtotal() + deliveryForTubs(Cart.count()))}</span></button>
        </form>
        <aside class="co-sum" aria-label="Order summary"><h2>Your order</h2><div id="co-lines"></div></aside>
      </div></div></section>`
    };
  },

  success() {
    const o = store.get('cc_last_order', null, sessionStorage);
    if (!o) return { redirect: '/' };
    return {
      title: 'Order placed | CHEATCODE', desc: 'Order confirmed.',
      html: `<section class="sec page-top success-wrap"><div class="wrap">
        <h1 class="t-dxl t-red reveal">Order placed.</h1>
        <p class="t-dm" style="margin-top:var(--s3)">Cheat without regret.</p>
        <div class="order-card">
          <p class="t-bs t-muted">Order ${esc(o.id)}</p>
          <p style="margin:var(--s1) 0 var(--s3);font-weight:600">${tubsWord(o.tubs)} on the way to ${esc(o.name)}, ${esc(o.city)}. Confirmation sent to ${esc(o.email)}.</p>
          ${o.lines.map(l => `<div class="sum-row" style="font-weight:500;padding:4px 0"><span>${esc(l.label)}</span><span>${money(l.total)}</span></div>`).join('')}
          <div class="sum-row total" style="margin-top:var(--s2);border-top:1px solid var(--line);padding-top:var(--s2)"><span>Total</span><span>${money(o.total)}</span></div>
        </div>
        <div class="btn-row" style="margin-top:var(--s5)"><a class="btn btn-red" href="/shop"><span>Keep shopping</span></a><a class="btn btn-line" href="/build"><span>Build another box</span></a></div>
      </div></section>`
    };
  },

  faq() {
    const qa = [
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
      ['How can I contact CHEATCODE?', 'WhatsApp us on +91 79844 92735, email hello@houseofcheatcode.com, or follow @houseofcheatcode on Instagram.']
    ];
    return {
      title: 'Protein Ice Cream FAQ | CHEATCODE',
      desc: 'CHEATCODE FAQ: Better Indulgence, 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar, per-flavour prices, Ahmedabad delivery in 30 minutes, payments, COD and returns.',
      ld: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: qa.map(x => ({
          '@type': 'Question',
          name: x[0],
          acceptedAnswer: { '@type': 'Answer', text: x[1] }
        }))
      },
      html: `<section class="sec page-top" aria-labelledby="faq-h"><div class="wrap"><div class="faq-wrap">
      <p class="eyebrow">HELP / ANSWERS</p>
      <h1 id="faq-h" class="t-dl reveal" style="margin-bottom:var(--s4)">Protein ice cream FAQ</h1>
      <p class="t-bl t-muted measure" style="margin-bottom:var(--s6)">Straight answers about our high protein ice cream, flavours, packs, pricing, delivery and ordering.</p>
      <div style="border-top:1px solid var(--line)">${qa.map((x, i) => `<details class="acc"${i === 0 ? ' open' : ''}><summary>${x[0]}<i></i></summary><div class="acc-body"><p>${x[1]}</p></div></details>`).join('')}</div>
      <p style="margin-top:var(--s5)">Still stuck? <a class="link" href="/whatsapp" target="_blank" rel="noopener">WhatsApp us on +91 79844 92735</a>, <a class="link" href="/contact">contact us</a> or email <a class="link" href="mailto:hello@houseofcheatcode.com">hello@houseofcheatcode.com</a>.</p></div></div></section>`
    };
  },

  contact() {
    return {
      title: 'Contact | CHEATCODE', desc: 'Contact CHEATCODE for orders, collabs and stockists. Healthy protein ice cream, Ahmedabad only, delivered in 30 minutes. WhatsApp +91 79844 92735.',
      html: `<section class="sec page-top"><div class="wrap contact-grid">
        <div><h1 class="t-dxl reveal">Say hello.</h1>
          <p class="t-bl t-muted measure" style="margin-top:var(--s4)">Orders, collabs, stockists, or just a strong opinion about Guava Chilli.</p>
          <p style="margin-top:var(--s4);font-weight:600"><a class="link" href="/whatsapp" target="_blank" rel="noopener">WhatsApp +91 79844 92735</a><br><a class="link" href="tel:+917984492735">Call +91 79844 92735</a><br><a class="link" href="mailto:${CONFIG.email}">${CONFIG.email}</a><br><a class="link" href="${CONFIG.instagramUrl}" target="_blank" rel="noopener">Instagram ${CONFIG.instagram}</a></p><p class="t-bs t-muted" style="margin-top:var(--s4)"><strong>Cheatcode Healthy Ice Creams</strong><br>Ahmedabad only. Get your ice cream in 30 minutes.<br>Open 7:00 AM–8:00 PM, every day</p></div>
        <form id="ct-form" novalidate>
          <div class="fgrid">
            <div class="field full"><label for="cn">Name</label><input id="cn" autocomplete="name" required><p class="msg">Enter your name.</p></div>
            <div class="field full"><label for="ce">Email</label><input id="ce" type="email" autocomplete="email" required><p class="msg">Enter a valid email address.</p></div>
            <div class="field full"><label for="cm">Message</label><textarea id="cm" required></textarea><p class="msg">Write a message.</p></div>
          </div>
          <button class="btn btn-red btn-block" style="margin-top:var(--s3)" type="submit"><span>Send message</span></button>
          <div id="ct-ok" aria-live="polite"></div>
        </form></div></section>`
    };
  },

  privacy() { return { title: 'Privacy Policy | CHEATCODE', desc: 'CHEATCODE privacy policy.', html: `<section class="sec page-top policy"><div class="wrap policy-wrap"><p class="eyebrow">LEGAL</p><h1 class="t-dxl">Privacy Policy</h1><p class="t-bl t-muted policy-lead">Your data should help us serve your order, not become a product.</p><h2>What we collect</h2><p>When you place an order or contact us, we may collect your name, email address, phone number, delivery address and order/payment references needed to process and support your purchase.</p><h2>Payments</h2><p>Payments are processed by Razorpay. CHEATCODE does not receive or store your complete card, UPI or banking credentials.</p><h2>How we use information</h2><p>We use information to process orders, arrange delivery, provide customer support, prevent fraud, and communicate important order updates. We do not sell your personal information.</p><h2>Cookies &amp; storage</h2><p>Our storefront may use browser storage for cart and checkout convenience. Third-party services may use their own cookies or technologies according to their policies.</p><h2>Contact</h2><p>For privacy questions, corrections or requests, contact <a class="link" href="mailto:${CONFIG.email}">${CONFIG.email}</a>.</p><p class="policy-date">Last updated: 4 October 2026</p></div></section>` }; },
  terms() { return { title: 'Terms & Conditions | CHEATCODE', desc: 'CHEATCODE terms and conditions.', html: `<section class="sec page-top policy"><div class="wrap policy-wrap"><p class="eyebrow">LEGAL</p><h1 class="t-dxl">Terms &amp; Conditions</h1><p class="t-bl t-muted policy-lead">A few simple rules so every CHEATCODE order stays clear and fair.</p><h2>Orders &amp; pricing</h2><p>Prices are in Indian Rupees, per 100 ml tub: Vanilla Crunch ₹139, Belgian Chocolate ₹149, Blueberry Cheesecake ₹119, Guava Chilli ₹99 and Midnight Cookies ₹129. Single-flavour packs of 3, 6, 9 or 12 tubs cost the tub price multiplied by the number of tubs. Mixed boxes cost the sum of the tubs selected. The total shown at checkout is the amount payable.</p><h2>Delivery</h2><p>Delivery is available in Ahmedabad only. Get your ice cream in 30 minutes. Delivery is ₹60 for 3-tub and 6-tub orders and FREE for 9-tub and 12-tub orders. We are open 7:00 AM to 8:00 PM, every day.</p><h2>Payment</h2><p>UPI, cards and other online payment methods are accepted, processed through Razorpay. COD is not available. An order is confirmed only after successful payment verification.</p><h2>Damaged or melted orders</h2><p>If your order arrives damaged or melted, send us an unboxing video on WhatsApp at +91 79844 92735 for a same-day return/refund.</p><h2>Product &amp; storage</h2><p>CHEATCODE ice cream is a frozen product. Customers are responsible for providing a reachable delivery address and storing the product in a freezer promptly after delivery.</p><h2>Changes</h2><p>We may update product availability, pricing, delivery coverage or these terms when necessary. The version published on this website applies to new orders.</p><p class="policy-date">Last updated: 23 December 2026</p></div></section>` }; },
  returns() { return { title: 'No Return Policy | CHEATCODE', desc: 'CHEATCODE no return policy.', html: `<section class="sec page-top policy"><div class="wrap policy-wrap"><p class="eyebrow">LEGAL</p><h1 class="t-dxl">No Return Policy</h1><p class="t-bl t-muted policy-lead">Because frozen food and returns are a bad combination.</p><h2>No returns</h2><p>Because CHEATCODE is a frozen food product, we do not accept returns or exchanges after delivery.</p><h2>Damaged or melted orders</h2><p>If your order arrives damaged or melted, send us an unboxing video on <a class="link" href="/whatsapp" target="_blank" rel="noopener">WhatsApp at +91 79844 92735</a> for a same-day return/refund. You can also email <a class="link" href="mailto:${CONFIG.email}">${CONFIG.email}</a> with your order details and the unboxing video.</p><h2>Customer responsibility</h2><p>Please ensure someone is available to receive the order and that the product can be moved to a freezer promptly. We cannot accept claims caused by an unavailable recipient, incorrect address, refusal to receive the order, or improper storage after delivery.</p><h2>Order cancellations</h2><p>If you need to request a cancellation before your order has entered fulfilment, contact us immediately. Approval depends on order status and is not guaranteed once processing has begun.</p><p class="policy-date">Last updated: 4 October 2026</p></div></section>` }; },
  notfound() {
    return { title: 'Not found | CHEATCODE', desc: '', html: `<section class="sec page-top success-wrap"><div class="wrap"><h1 class="t-dxl">Wrong code.</h1><p class="t-bl t-muted" style="margin:var(--s3) 0 var(--s5)">That page doesn\u2019t exist.</p><a class="btn btn-red" href="/shop"><span>Shop flavours</span></a></div></section>` };
  }
};
/* ---------------- cart rendering ---------------- */
function lineHTML(l, { editable = true, enter = false } = {}) {
  const t = Cart.tubs(l), bad = !Rules.isValid(t);
  if (l.type === 'pack') {
    const p = P(l.slug);
    return `<div class="line${enter ? ' enter' : ''}" style="--tint:${p.tint}">
      <div class="line-img photo"><img src="${ART['red_' + p.slug] || photo(p.slug)}" alt="${esc(p.name)} CHEATCODE protein ice cream tub with Buffu logo" loading="lazy"></div>
      <div><div class="line-top"><p class="line-name">${esc(p.name)}</p><span class="line-price">${money(Cart.lineTotal(l))}</span></div>
        <p class="line-meta">${tubsWord(t)} of 100 ml, ${money(p.price)} per tub</p>
        ${bad ? `<p class="line-warn">Packs come in 3, 6, 9 or 12. Pick a pack size below.</p>` : ''}
        ${editable ? `${qtyHTML('line:' + l.id, PACKS.includes(t) ? t : 0, { label: `Pack size for ${p.name}` })}<div class="line-actions" style="margin-top:8px"><button class="txt-btn" data-action="remove" data-id="${l.id}">Remove</button></div>` : ''}
      </div></div>`;
  }
  const list = Object.entries(l.items);
  const minis = list.flatMap(([s, n]) => Array(n).fill(P(s).tint)).slice(0, 12);
  return `<div class="line${enter ? ' enter' : ''}">
    <div class="line-img box"><div class="mini">${minis.map(c => `<i style="--tint:${c}"></i>`).join('')}</div></div>
    <div><div class="line-top"><p class="line-name">Your CHEATCODE box</p><span class="line-price">${money(Cart.lineTotal(l))}</span></div>
      <ul class="line-break">${list.map(([s, n]) => `<li><span>${esc(P(s).name)} (${money(P(s).price)}/tub)</span><span>× ${n} = ${money(P(s).price * n)}</span></li>`).join('')}</ul>
      <p class="line-meta" style="margin-top:0;font-weight:700;color:var(--ink)">Total: ${tubsWord(t)}</p>
      ${bad ? `<p class="line-warn">${Rules.addMsg(t)} to complete a ${Rules.nextSize(t)}-pack. Edit the box to fix it.</p>` : ''}
      ${editable ? `<div class="line-actions"><button class="txt-btn" data-action="edit-box" data-id="${l.id}">Edit box</button><button class="txt-btn" data-action="remove" data-id="${l.id}">Remove</button></div>` : ''}
    </div></div>`;
}

function emptyHTML() {
  return `<div class="empty-cart"><p class="t-dm">Nothing here yet.</p><p>Start with a 3-pack of one flavour, or mix them all in a box.</p>
    <div class="btns"><a class="btn btn-red" href="/shop" data-action="close-cart"><span>Shop flavours</span></a><a class="btn btn-line" href="/build" data-action="close-cart"><span>Build your box</span></a></div><div class="reorder-slot" data-reorder-slot></div></div>`;
}

function totalsHTML() {
  const bad = Cart.invalid(), tubs = Cart.count(), delivery = deliveryForTubs(tubs), total = Cart.subtotal() + delivery;
  return `${bad.length ? `<p class="notice err" role="alert">One item isn\u2019t a valid pack size. Fix it to check out.</p>` : ''}
    <div class="sum-row"><span>Subtotal (${tubsWord(tubs)})</span><span>${money(Cart.subtotal())}</span></div>
    <div class="sum-row"><span>Delivery</span><span>${delivery ? money(delivery) : '<strong>FREE</strong>'}</span></div>
    ${tubs > 0 ? `<div class="free-progress" role="status" aria-label="${tubs >= CONFIG.freeDeliveryFrom ? 'Free delivery unlocked' : `${CONFIG.freeDeliveryFrom - tubs} more tubs for free delivery`}">
      <div class="free-progress-top"><strong>${tubs >= CONFIG.freeDeliveryFrom ? 'Free delivery unlocked' : `${CONFIG.freeDeliveryFrom - tubs} more tub${CONFIG.freeDeliveryFrom - tubs === 1 ? '' : 's'} for free delivery`}</strong><span>${Math.min(tubs, CONFIG.freeDeliveryFrom)} / ${CONFIG.freeDeliveryFrom} tubs</span></div>
      <div class="free-progress-track" aria-hidden="true"><i style="width:${Math.min(100, tubs / CONFIG.freeDeliveryFrom * 100)}%"></i></div>
      <small>${tubs >= CONFIG.freeDeliveryFrom ? 'Delivery is free on this order.' : 'Delivery is ₹60 below 9 tubs and free at 9 or 12 tubs.'}</small>
    </div>` : ''}
    <div class="sum-row total"><span>Total delivered</span><span>${money(total)}</span></div>
    <p class="delivery-note">Ahmedabad only, in 30 minutes. UPI, cards and other online payments accepted. COD is not available.</p>`;
}

let newLineId = null;
function renderCart() {
  const has = Cart.items.length > 0, bad = Cart.invalid().length > 0;
  $('#dr-body').innerHTML = has ? Cart.items.map(l => lineHTML(l, { enter: l.id === newLineId })).join('') : emptyHTML();
  $('#dr-foot').innerHTML = has ? `${totalsHTML()}
    <a class="btn btn-red btn-block" href="/checkout" data-action="close-cart" ${bad ? 'aria-disabled="true" tabindex="-1" data-blocked="1"' : ''}><span>${bad ? 'Fix cart to check out' : 'Checkout'}</span></a>
    <button class="btn btn-line btn-block" data-action="close-cart">Continue shopping</button>
    <p class="dr-macros">Every 100 ml tub: 8-10g protein / 3-5g fibre / No added sugar. <a href="/whatsapp" target="_blank" rel="noopener">WhatsApp support</a></p>` : '';
  $('#dr-foot').hidden = !has;
  newLineId = null;
  const n = Cart.count();
  $$('[data-cartcount]').forEach(el => { if (el.textContent !== String(n)) { el.textContent = n; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } });
  $('#cart-btn').setAttribute('aria-label', `Cart, ${tubsWord(n)}`);
  $('#dr-n').textContent = n ? tubsWord(n) : '';
  $('#dr-n').hidden = !n;
  const cp = $('#cart-page');
  if (cp) cp.innerHTML = has ? `${Cart.items.map(l => lineHTML(l)).join('')}<div style="display:grid;gap:var(--s2);margin-top:var(--s5);max-width:420px;margin-left:auto">${totalsHTML()}<a class="btn btn-red btn-block" href="/checkout" ${bad ? 'aria-disabled="true" data-blocked="1"' : ''}><span>${bad ? 'Fix cart to check out' : 'Checkout'}</span></a></div>` : emptyHTML();
  const cl = $('#co-lines');
  if (cl) cl.innerHTML = Cart.items.map(l => lineHTML(l, { editable: false })).join('') + `<div class="sums">${totalsHTML()}</div><p class="t-bs t-muted" style="margin-top:var(--s3)">Every 100 ml tub: 8-10g protein, 3-5g fibre, no added sugar. Damaged or melted? Send an unboxing video on WhatsApp for a same-day return/refund.</p>`;
  mountAddons();
  updateSticky();
}
listeners.add(renderCart);

/* ---------------- drawer / menus ---------------- */
let lastFocus = null;
function openLayer(el) {
  lastFocus = document.activeElement;
  el.classList.add('open'); el.removeAttribute('inert');
  if (el.id === 'drawer' || el.id === 'finder') $('#scrim').classList.add('open');
  document.body.classList.add('layer-open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => { const f = el.querySelector('input, button, a[href]'); f && f.focus({ preventScroll: true }); }, 60);
}
function closeLayers() {
  $$('.drawer.open, .mmenu.open, .search.open, .finder.open').forEach(el => { el.classList.remove('open'); el.setAttribute('inert', ''); });
  $('#scrim').classList.remove('open');
  document.body.style.overflow = '';
  document.body.classList.remove('layer-open');
  $('#menu-btn').setAttribute('aria-expanded', 'false');
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}
const openCart = () => openLayer($('#drawer'));

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------------- sticky bars ---------------- */
let route = { name: 'home' }, pdpVisible = true, heroGone = false, builderVisible = false;
function updateSticky() {
  const bar = $('#mbar'), fc = $('#fcart'), n = Cart.count();
  if (!bar) return;
  let html = '', show = false;
  if (route.bar === 'pdp') {
    const p = P(route.slug), q = getSel(route.slug);
    html = `<div class="mbar-info"><b>${esc(p.name)}</b><span>${q} tubs, ${deliveredNote(p.slug, q)}</span></div>${soldOut(p.slug) ? soldOutBtn() : `<button class="btn btn-red" data-action="add-pack" data-slug="${p.slug}"><span>Add ${q} tubs</span></button>`}`;
    show = !pdpVisible;
  } else if (route.bar === 'build' || builderVisible) {
    const t = Box.total(), c = boxCopy(), ok = Box.ready();
    html = `<div class="mbar-info"><b>Your box ${t} / ${Box.size}</b><span>${ok ? money(boxPrice(Box.items)) + ' + ' + (deliveryForTubs(t) ? money(deliveryForTubs(t)) + ' delivery' : 'FREE delivery') + ' = ' + money(boxPrice(Box.items) + deliveryForTubs(t)) + ' total' : c.status}</span></div><button class="btn ${ok ? 'btn-red' : 'btn-line'}" data-action="box-add" ${ok ? '' : 'disabled'}><span>${ok ? 'Add box' : c.cta}</span></button>`;
    show = true;
  } else if (n > 0 && !['checkout', 'cart', 'success'].includes(route.name)) {
    html = `<div class="mbar-info"><b>${tubsWord(n)} in cart</b><span>${money(Cart.subtotal())} + ${deliveryForTubs(n) ? money(deliveryForTubs(n)) + ' delivery' : 'FREE delivery'} = ${money(Cart.subtotal() + deliveryForTubs(n))} total</span></div><button class="btn btn-red" data-action="open-cart"><span>View cart</span></button>`;
    show = route.name !== 'home' || heroGone;
  }
  if (bar.dataset.h !== html) { bar.innerHTML = html; bar.dataset.h = html; }
  bar.classList.toggle('show', show && !!html);
  document.body.classList.toggle('has-bar', show && !!html);
  const fshow = false; // header keeps the cart visible instead of a floating button
  $('[data-fcount]').textContent = n;
  $('#fcart .p').textContent = money(Cart.subtotal());
  fc.classList.toggle('show', fshow);
  fc.tabIndex = fshow ? 0 : -1; fc.setAttribute('aria-hidden', String(!fshow));
}

/* ---------------- router ---------------- */
const ROUTES = { '': 'home', shop: 'shop', flavour: 'product', build: 'build', why: 'why', about: 'about', team: 'team', reviews: 'reviews', cart: 'cart', checkout: 'checkout', success: 'success', faq: 'faq', contact: 'contact', privacy: 'privacy', terms: 'terms', returns: 'returns' };
let firstRender = true, pageObservers = [], pageCleanups = [];
function normalizeUrl() {
  // Legacy hash links (#/team) and the old /why-cheatcode alias are rewritten
  // to clean paths in place, so the visible URL never duplicates path + hash.
  let clean = null;
  if (location.hash.startsWith('#/')) clean = '/' + location.hash.replace(/^#\/?/, '');
  else if (location.pathname === '/why-cheatcode' || location.pathname === '/why-cheatcode/') clean = '/why';
  if (clean && clean !== location.pathname) history.replaceState(null, '', clean);
}
function parse() {
  normalizeUrl();
  const raw = location.pathname.replace(/^\//, '').replace(/\/$/, '');
  const parts = raw.split('/').filter(Boolean);
  const key = parts[0] || '';
  return { key, arg: parts[1] };
}
function navigate(path, replace = false) {
  if (location.pathname === path && !location.hash) { closeLayers(); window.scrollTo(0, 0); return; }
  history[replace ? 'replaceState' : 'pushState'](null, '', path);
  render();
}
const CLEAN_PATHS = { home: '/', shop: '/shop', build: '/build', why: '/why', about: '/about', team: '/team', reviews: '/reviews', faq: '/faq', contact: '/contact', privacy: '/privacy', terms: '/terms', returns: '/returns' };
function canonicalPath() {
  const { key, arg } = parse();
  const routeName = ROUTES[key] || 'notfound';
  if (routeName === 'product' && arg) return '/flavour/' + arg;
  return CLEAN_PATHS[routeName] || null;
}
function setMeta(page) {
  document.title = page.title;
  const set = (sel, v) => { const m = $(sel); if (m && v != null) m.setAttribute('content', v); };
  const path = canonicalPath();
  const canonicalUrl = path ? 'https://houseofcheatcode.com' + path : null;
  set('meta[name="description"]', page.desc || '');
  set('meta[property="og:title"]', page.title);
  set('meta[property="og:description"]', page.desc || '');
  set('meta[property="og:url"]', canonicalUrl || 'https://houseofcheatcode.com/');
  set('meta[name="twitter:title"]', page.title);
  set('meta[name="twitter:description"]', page.desc || '');
  const canonical = $('link[rel="canonical"]');
  if (canonical && canonicalUrl) canonical.href = canonicalUrl;
  const robots = $('meta[name="robots"]');
  // Cart, checkout, success and unknown views are not search content.
  if (robots) robots.content = canonicalUrl
    ? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'
    : 'noindex,follow';
  const isFaq = page.ld && page.ld['@type'] === 'FAQPage';
  $('#ld').textContent = JSON.stringify(page.ld && !isFaq ? page.ld : baseSiteGraph(path === '/' || path === '/shop'));
  // FAQPage schema only on /faq, where the questions are visible. Remove it
  // on every other view; recreate it when navigating back to the FAQ.
  let faqSchema = $('#site-faq-schema');
  if (isFaq) {
    if (!faqSchema) {
      faqSchema = document.createElement('script');
      faqSchema.type = 'application/ld+json';
      faqSchema.id = 'site-faq-schema';
      document.head.appendChild(faqSchema);
    }
    faqSchema.textContent = JSON.stringify(page.ld);
  } else if (faqSchema) {
    faqSchema.remove();
  }
}
function baseSiteGraph(includeItemList) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': 'https://houseofcheatcode.com/#organization', name: 'CHEATCODE', legalName: 'Cheatcode Healthy Ice Creams', url: 'https://houseofcheatcode.com/', logo: 'https://houseofcheatcode.com/favicon.svg', slogan: 'Cheat Without Regret',
        description: 'CHEATCODE is a better-for-you indulgence brand (Better Indulgence), starting with high protein ice cream: 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. Ahmedabad only, delivered in 30 minutes.',
        email: CONFIG.email, telephone: '+91-7984492735', openingHours: 'Mo-Su 07:00-20:00', areaServed: { '@type': 'City', name: 'Ahmedabad' },
        brand: { '@type': 'Brand', name: 'CHEATCODE', slogan: 'Cheat Without Regret' },
        sameAs: [CONFIG.instagramUrl],
        contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', telephone: '+91-7984492735', email: CONFIG.email, areaServed: 'IN', availableLanguage: ['en-IN'], hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], opens: '07:00', closes: '20:00' } }] },
      { '@type': 'LocalBusiness', '@id': 'https://houseofcheatcode.com/#localbusiness', name: 'Cheatcode Healthy Ice Creams', alternateName: 'CHEATCODE', url: 'https://houseofcheatcode.com/', logo: 'https://houseofcheatcode.com/favicon.svg',
        description: 'Healthy protein ice cream delivered in Ahmedabad in 30 minutes: 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar.',
        telephone: '+91-7984492735', email: CONFIG.email, openingHours: 'Mo-Su 07:00-20:00', areaServed: { '@type': 'City', name: 'Ahmedabad' }, sameAs: [CONFIG.instagramUrl],
        parentOrganization: { '@id': 'https://houseofcheatcode.com/#organization' } },
      { '@type': 'WebSite', '@id': 'https://houseofcheatcode.com/#website', url: 'https://houseofcheatcode.com/', name: 'CHEATCODE', publisher: { '@id': 'https://houseofcheatcode.com/#organization' }, inLanguage: 'en-IN' },
      ...(includeItemList ? [{ '@type': 'ItemList', '@id': 'https://houseofcheatcode.com/#flavours', name: 'CHEATCODE ice cream flavours', itemListOrder: 'https://schema.org/ItemListUnordered', numberOfItems: PRODUCTS.length,
        itemListElement: PRODUCTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: {
          '@type': 'Product', '@id': `https://houseofcheatcode.com/flavour/${p.slug}#product`,
          name: `CHEATCODE ${p.name}`,
          description: `${p.name} high protein ice cream. 8-10g protein and 3-5g fibre per 100 ml tub, zero added sugar. ${money(p.price)} per tub.`,
          image: `https://houseofcheatcode.com/images/${p.slug}.webp`, sku: p.slug, size: '100 ml',
          brand: { '@type': 'Brand', name: 'CHEATCODE' },
          offers: packOffers(p.slug, p.stock === 'limited' ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/InStock')
        } })) }] : [])
    ]
  };
}
function render() {
  const { key, arg } = parse();
  const name = ROUTES[key] || 'notfound';
  const page = name === 'product' ? Pages.product(arg) : (Pages[name] || Pages.notfound)();
  if (page.redirect) { history.replaceState(null, '', page.redirect); render(); return; }
  pageObservers.forEach(o => o.disconnect()); pageObservers = [];
  pageCleanups.forEach(fn => fn()); pageCleanups = [];
  closeLayers(true);
  route = { name, bar: page.bar, slug: page.slug };
  document.body.dataset.route = name;
  const main = $('#main');
  main.className = page.hero ? 'has-hero' : '';
  document.body.classList.toggle('home', !!page.hero);
  main.innerHTML = page.html;
  if (!firstRender && !RM) { void main.offsetWidth; main.classList.add('enter'); }
  window.scrollTo(0, 0);
  setMeta(page);
  $$('[data-navlink]').forEach(a => { if (a.dataset.navlink === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  heroGone = false; pdpVisible = true; builderVisible = false;
  mountPage();
  renderCart();
  onScroll();
  if (!firstRender) main.focus({ preventScroll: true });
  firstRender = false;
}

/* ---------------- page mounting ---------------- */
function mountPage() {
  updateBuilder();
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el)); pageObservers.push(io);
  const buy = $('#pdp-buy');
  if (buy) { const o = new IntersectionObserver(([e]) => { pdpVisible = e.isIntersecting || e.boundingClientRect.top > innerHeight; updateSticky(); }); o.observe(buy); pageObservers.push(o); }
  const bl = $('#builder');
  if (bl && route.name === 'home') { const o = new IntersectionObserver(([e]) => { builderVisible = e.isIntersecting; updateSticky(); }, { rootMargin: '-25% 0px -25% 0px' }); o.observe(bl); pageObservers.push(o); }
  $$('[data-rail]').forEach(mountRail);
  mountReviews();
  mountAddons();
  mountHero();
  mountScrollMoments();
  const gal = $('[data-gal]');
  if (gal) { let sx = null; gal.addEventListener('pointerdown', e => { sx = e.clientX; }); gal.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { const cur = $$('.gal-slide', gal).findIndex(s => s.classList.contains('is-on')); const n = (cur + (dx < 0 ? 1 : -1) + 2) % 2; $(`.gal-th[data-i="${n}"]`).click(); } }); }
  mountCheckout(); mountContact();
}

function mountRail(rail) {
  const sec = rail.closest('section');
  const upd = () => { const max = rail.scrollWidth - rail.clientWidth - 2; $$('[data-action="rail"]', sec).forEach(b => { b.disabled = +b.dataset.dir < 0 ? rail.scrollLeft <= 2 : rail.scrollLeft >= max; }); };
  rail.addEventListener('scroll', upd, { passive: true }); upd();
  rail.addEventListener('keydown', e => { if (e.target !== rail) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const w = rail.firstElementChild.offsetWidth + 24; rail.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * w, behavior: RM ? 'auto' : 'smooth' }); } });
}

/* ---------------- hero slider ----------------
   Crossfade + slight horizontal drift (~900ms). The progress line is the
   timer: when it finishes, the next slide shows, so pausing the line
   pauses autoplay. */
let Hero = null;
function mountHero() {
  const root = $('#hero'); Hero = null; if (!root) return;
  const vp = $('.hero-vp', root), slides = $$('.slide', root), dots = $$('.hero-dot', root), n = slides.length;
  const pp = $('.hero-pp', root), count = $('.hero-count', root);
  const orient = matchMedia('(orientation: portrait)');
  const syncSrc = () => slides.forEach((s, k) => {
    const im = $('.slide-media img', s); if (!im) return;
    const want = orient.matches ? HERO_SLIDES[k].mobile : HERO_SLIDES[k].desktop;
    if (im.getAttribute('src') !== want) { s.classList.remove('img-ready'); im.style.display = ''; im.src = want; }
    else if (im.complete && im.naturalWidth > 0) s.classList.add('img-ready');
  });
  syncSrc();
  const onOrient = () => syncSrc();
  if (orient.addEventListener) { orient.addEventListener('change', onOrient); pageCleanups.push(() => orient.removeEventListener('change', onOrient)); }
  const h = { i: 0, user: RM, hover: false, focus: false, hidden: false, intro: !!$('#intro') && !document.documentElement.classList.contains('no-intro') };
  const paused = () => h.user || h.hover || h.focus || h.hidden || h.intro;
  const sync = () => {
    root.classList.toggle('paused', paused()); root.classList.toggle('static', RM || n < 2);
    if (pp) { pp.innerHTML = h.user ? I.play : I.pause; pp.setAttribute('aria-label', h.user ? 'Play slideshow' : 'Pause slideshow'); }
  };
  function go(i, dir) {
    const prev = h.i; h.i = (i + n) % n;
    const d = dir || (h.i >= prev ? 1 : -1);
    root.style.setProperty('--dir', d);
    slides.forEach((s, k) => {
      s.style.transform = '';
      s.classList.toggle('is-active', k === h.i);
      s.classList.toggle('is-leaving', k === prev && k !== h.i);
      s.setAttribute('aria-hidden', String(k !== h.i));
      $$('a, button', s).forEach(x => x.tabIndex = k === h.i ? 0 : -1);
    });
    dots.forEach((dt, k) => {
      dt.classList.toggle('done', k < h.i);
      dt.classList.remove('is-active'); dt.removeAttribute('aria-current');
      if (k === h.i) { void dt.offsetWidth; dt.classList.add('is-active'); dt.setAttribute('aria-current', 'true'); }
    });
    root.dataset.theme = slides[h.i].dataset.theme;
    if (count) count.textContent = `${String(h.i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    sync(); onScroll();
  }
  dots.forEach(dt => dt.querySelector('i').addEventListener('animationend', () => { if (!paused() && !RM) go(h.i + 1, 1); }));
  h.go = go;
  h.toggle = () => { h.user = !h.user; sync(); };
  h.release = () => { h.intro = false; go(h.i); };
  if (FINE) { vp.addEventListener('pointerenter', () => { h.hover = true; sync(); }); vp.addEventListener('pointerleave', () => { h.hover = false; sync(); }); }
  root.addEventListener('focusin', () => { h.focus = true; sync(); });
  root.addEventListener('focusout', () => { h.focus = false; sync(); });
  const vis = () => { h.hidden = document.hidden; sync(); };
  document.addEventListener('visibilitychange', vis); pageCleanups.push(() => document.removeEventListener('visibilitychange', vis));
  vp.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(h.i + 1, 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(h.i - 1, -1); } });
  // swipe / drag: the active slide follows the finger slightly, then commits
  let sx = 0, sy = 0, dx = 0, drag = false, axis = null, moved = false;
  vp.addEventListener('pointerdown', e => { if (n < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return; drag = true; axis = null; moved = false; sx = e.clientX; sy = e.clientY; dx = 0; });
  vp.addEventListener('pointermove', e => {
    if (!drag) return; dx = e.clientX - sx; const dy = e.clientY - sy;
    if (!axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) { axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; if (axis === 'x') vp.setPointerCapture(e.pointerId); }
    if (axis === 'x') { slides[h.i].style.transition = 'none'; slides[h.i].style.transform = `translateX(${dx * .25}px)`; }
  });
  const end = () => {
    if (!drag) return; drag = false; const s = slides[h.i]; s.style.transition = '';
    moved = axis === 'x' && Math.abs(dx) > 6;
    if (axis === 'x' && Math.abs(dx) > Math.min(90, vp.offsetWidth * .12)) go(h.i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); else s.style.transform = '';
    axis = null;
  };
  vp.addEventListener('pointerup', end); vp.addEventListener('pointercancel', end);
  vp.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  vp.addEventListener('dragstart', e => e.preventDefault());
  if (RM && pp) pp.hidden = true;
  Hero = h; go(0);
}

/* ---------------- scroll-driven moments ----------------
   One rAF loop. Each moment is measured once per frame and only writes
   transform / opacity / clip-path / a class. */
const Scroll = { fill: [], s2: null, s2Img: null, mask: null, pin: null };
function mountScrollMoments() {
  Scroll.fill = $$('[data-fill] .fw'); Scroll.s2 = $('#s2'); Scroll.s2Img = $('.s2-fig img');
  Scroll.mask = $('[data-mask]');
  const fl = $('#flavours');
  Scroll.pin = null;
  if (fl) {
    const track = $('.fl-track', fl), bar = $('.fl-progress i', fl);
    const pin = { fl, track, bar, dist: 0, on: false };
    pin.measure = () => {
      pin.on = innerWidth >= 1024 && !RM && matchMedia('(orientation: landscape)').matches;
      fl.classList.toggle('pinned', pin.on);
      track.style.transform = '';
      if (!pin.on) { fl.style.height = ''; return; }
      pin.dist = Math.max(0, track.scrollWidth - innerWidth);
      const cs = getComputedStyle(fl);
      fl.style.height = `${pin.dist + innerHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)}px`;
    };
    pin.measure();
    // keep keyboard focus visible inside the pinned track
    track.addEventListener('focusin', e => {
      if (!pin.on) return; const panel = e.target.closest('.fp, .fl-intro'); if (!panel) return;
      $('.fl-pin', fl).scrollLeft = 0;
      const want = Math.min(pin.dist, Math.max(0, panel.offsetLeft - innerWidth * .25));
      const top = fl.getBoundingClientRect().top + scrollY;
      window.scrollTo({ top: top + want, behavior: 'auto' });
    });
    Scroll.pin = pin;
  }
  const rs = () => { Scroll.pin && Scroll.pin.measure(); onScroll(); };
  addEventListener('resize', rs); pageCleanups.push(() => removeEventListener('resize', rs));
  // image reveals (one-shot, not scroll-linked)
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-reveal-img]').forEach(el => io.observe(el)); pageObservers.push(io);
}
const clamp01 = v => Math.max(0, Math.min(1, v));
function runMoments() {
  const vh = innerHeight;
  // Section 2: fill words with scroll
  if (Scroll.s2 && Scroll.fill.length) {
    let p;
    const r = Scroll.s2.getBoundingClientRect();
    if (getComputedStyle(Scroll.s2).getPropertyValue('--pinned').trim() === '1') p = clamp01(-r.top / Math.max(1, r.height - vh) * 1.12);
    else { const t = $('[data-fill]').getBoundingClientRect(); p = clamp01((vh * .85 - t.top) / (t.height + vh * .3)); }
    const lit = RM ? Scroll.fill.length : Math.round(p * Scroll.fill.length);
    Scroll.fill.forEach((w, i) => { const on = i < lit; if (w._on !== on) { w._on = on; w.classList.toggle('on', on); } });
  }
  // Full-bleed scoop: mask opens as it enters
  if (Scroll.mask && !RM) {
    const r = Scroll.mask.getBoundingClientRect();
    const p = clamp01((vh - r.top) / (vh * .9));
    const ix = (1 - p) * 7, iy = (1 - p) * 9, rad = (1 - p) * 28;
    Scroll.mask.style.clipPath = `inset(${iy.toFixed(2)}% ${ix.toFixed(2)}% round ${rad.toFixed(1)}px)`;
    const im = Scroll.mask.firstElementChild; im.style.transform = `scale(${(1.12 - p * .12).toFixed(4)})`;
  }
  // Flavours: vertical scroll drives horizontal movement
  const pin = Scroll.pin;
  if (pin && pin.on) {
    const r = $('.fl-pin', pin.fl).getBoundingClientRect(), top = pin.fl.getBoundingClientRect().top + parseFloat(getComputedStyle(pin.fl).paddingTop);
    const p = clamp01(-top / Math.max(1, pin.dist));
    pin.track.style.transform = `translate3d(${(-p * pin.dist).toFixed(1)}px,0,0)`;
    pin.bar.style.transform = `scaleX(${p.toFixed(4)})`;
  }
}

/* ---------------- forms ---------------- */
function validateForm(form) {
  let first = null;
  $$('input[required], textarea[required]', form).forEach(inp => {
    const ok = inp.checkValidity() && inp.value.trim() !== '';
    const field = inp.closest('.field'); field.classList.toggle('err', !ok);
    inp.setAttribute('aria-invalid', String(!ok));
    const m = $('.msg', field); if (m) { m.id = m.id || inp.id + '-m'; inp.setAttribute('aria-describedby', m.id); }
    if (!ok && !first) first = inp;
  });
  if (first) first.focus();
  return !first;
}
function clearOnFix(form) {
  form.addEventListener('input', e => { const f = e.target.closest('.field'); if (f && f.classList.contains('err') && e.target.checkValidity() && e.target.value.trim()) { f.classList.remove('err'); e.target.setAttribute('aria-invalid', 'false'); } });
}
let razorpayLoad = null;
function loadRazorpay() {
  if (typeof Razorpay !== 'undefined') return Promise.resolve();
  if (!razorpayLoad) {
    razorpayLoad = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = () => resolve();
      s.onerror = () => { razorpayLoad = null; s.remove(); reject(new Error('Razorpay failed to load')); };
      document.head.appendChild(s);
    });
  }
  return razorpayLoad;
}
async function mountCheckout() {
  const form = $('#co-form'); if (!form) return;
  // Lazy: Razorpay loads only on the checkout page, not sitewide.
  loadRazorpay().catch(() => {});
  clearOnFix(form);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('#co-err');
    if (Cart.invalid().length) { err.innerHTML = '<p class="notice err" role="alert" style="margin-bottom:var(--s3)">Your cart has an item that isn\u2019t 3, 6, 9 or 12 tubs. Fix it in the cart first.</p>'; return; }
    if (!Cart.items.length) { navigate('/cart'); return; }
    if (!validateForm(form)) { err.innerHTML = '<p class="notice err" role="alert" style="margin-bottom:var(--s3)">Some details are missing. They\u2019re marked in red.</p>'; return; }
    try { await loadRazorpay(); } catch (e) { /* handled below */ }
    if (typeof Razorpay === 'undefined') {
      err.innerHTML = '<p class="notice err" role="alert" style="margin-bottom:var(--s3)">Secure checkout could not load. Please refresh and try again.</p>';
      return;
    }

    err.innerHTML = '';
    const btn = $('#co-submit');
    btn.classList.add('loading');
    btn.disabled = true;
    btn.innerHTML = '<span class="spin" aria-hidden="true"></span><span>Opening secure checkout...</span>';

    const resetButton = () => {
      btn.classList.remove('loading');
      btn.disabled = false;
      btn.innerHTML = '<span>Pay securely</span>';
    };

    try {
      const configRes = await fetch('/api/razorpay-config', { method: 'GET', headers: { 'Accept': 'application/json' } });
      const config = await configRes.json().catch(() => ({}));
      if (!configRes.ok || !config.key_id) throw new Error(config.error || 'Razorpay is not configured.');

      const amount = Math.round((Cart.subtotal() + deliveryForTubs(Cart.count())) * 100);
      if (!Number.isInteger(amount) || amount < 100) throw new Error('Order amount must be at least ₹1.');

      const createRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          amount,
          currency: CONFIG.currency,
          receipt: 'cheatcode-' + Date.now(),
          customer: {
            name: `${$('#fname').value.trim()} ${$('#lname').value.trim()}`.trim(),
            phone: ($('#phone')?.value || '').trim(),
            email: $('#email').value.trim(),
            address: $('#addr').value.trim(),
            city: $('#city').value.trim(),
            state: '',
            pincode: $('#pin').value.trim()
          },
          items: Cart.items.map(l => ({
            id: l.id,
            type: l.type,
            slug: l.slug || null,
            name: l.type === 'pack' ? P(l.slug).name : 'Custom Box',
            quantity: l.type === 'pack' ? l.qty : Cart.tubs(l),
            tubs: Cart.tubs(l),
            total: Cart.lineTotal(l),
            items: l.items || null
          })),
          subtotal: Cart.subtotal(),
          discount: 0,
          delivery_charge: deliveryForTubs(Cart.count()),
          total_amount: Cart.subtotal() + deliveryForTubs(Cart.count())
        })
      });
      const createData = await createRes.json().catch(() => ({}));
      if (!createRes.ok || !createData.order_id) throw new Error(createData.error || 'Unable to create payment order.');

      const customer = {
        name: $('#fname').value.trim(),
        email: $('#email').value.trim(),
        contact: ($('#phone')?.value || '').trim()
      };

      const options = {
        key: config.key_id,
        amount: createData.amount,
        currency: createData.currency || CONFIG.currency,
        name: 'CHEATCODE',
        description: 'CHEATCODE Ice Cream Order',
        order_id: createData.order_id,
        prefill: customer,
        notes: { source: 'cheatcode-web-checkout' },
        theme: { color: '#FF0000' },
        modal: {
          ondismiss: () => {
            resetButton();
            err.innerHTML = '<p class="notice" role="status" style="margin-bottom:var(--s3)">Payment cancelled. Your cart is still saved.</p>';
          }
        },
        handler: async function(response) {
          try {
            btn.innerHTML = '<span class="spin" aria-hidden="true"></span><span>Verifying payment...</span>';
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                order_data: {
                  cheaters_club_code: (() => { try { return JSON.parse(localStorage.getItem('cc_og_login') || 'null')?.memberCode || null; } catch { return null; } })(),
                  customer: {
                    name: `${$('#fname').value.trim()} ${$('#lname').value.trim()}`.trim(),
                    phone: ($('#phone')?.value || '').trim(),
                    email: $('#email').value.trim(),
                    address: $('#addr').value.trim(),
                    city: $('#city').value.trim(),
                    state: '',
                    pincode: $('#pin').value.trim()
                  },
                  items: Cart.items.map(l => ({
                    id: l.id,
                    type: l.type,
                    slug: l.slug || null,
                    name: l.type === 'pack' ? P(l.slug).name : 'Custom Box',
                    quantity: l.type === 'pack' ? l.qty : Cart.tubs(l),
                    tubs: Cart.tubs(l),
                    total: Cart.lineTotal(l),
                    items: l.items || null
                  })),
                  subtotal: Cart.subtotal(),
                  discount: 0,
                  delivery_charge: deliveryForTubs(Cart.count()),
                  total_amount: Cart.subtotal() + deliveryForTubs(Cart.count())
                }
              })
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok || !verifyData.verified) throw new Error(verifyData.error || 'Payment verification failed.');

            const order = {
              id: verifyData.order_number || ('CC-' + Date.now().toString(36).toUpperCase().slice(-6)),
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              tubs: Cart.count(),
              total: Cart.subtotal() + deliveryForTubs(Cart.count()),
              name: customer.name,
              city: $('#city').value.trim(),
              email: customer.email,
              lines: Cart.items.map(l => ({ label: l.type === 'pack' ? `${P(l.slug).name} × ${l.qty}` : `Custom box × ${Cart.tubs(l)}`, total: Cart.lineTotal(l) }))
            };
            store.set('cc_last_order', order, sessionStorage);
            rememberBox(Cart.items.reduce((all, line) => { if (line.type === 'pack') all[line.slug] = (all[line.slug] || 0) + line.qty; else Object.entries(line.items).forEach(([slug, qty]) => all[slug] = (all[slug] || 0) + qty); return all; }, {}));
            Cart.clear();
            navigate('/success');
          } catch (verifyError) {
            resetButton();
            err.innerHTML = `<p class="notice err" role="alert" style="margin-bottom:var(--s3)">${verifyError.message || 'Payment verification failed. Please contact us if your account was charged.'}</p>`;
          }
        }
      };

      const razorpay = new Razorpay(options);
      razorpay.on('payment.failed', function(response) {
        resetButton();
        const description = response?.error?.description || 'Payment failed. Please try another payment method.';
        err.innerHTML = `<p class="notice err" role="alert" style="margin-bottom:var(--s3)">${description}</p>`;
      });
      razorpay.open();
    } catch (checkoutError) {
      resetButton();
      err.innerHTML = `<p class="notice err" role="alert" style="margin-bottom:var(--s3)">${checkoutError.message || 'Unable to start secure checkout. Please try again.'}</p>`;
    }
  });
}
function mountContact() {
  const form = $('#ct-form'); if (!form) return;
  clearOnFix(form);
  form.addEventListener('submit', e => { e.preventDefault(); if (!validateForm(form)) return; form.reset(); $('#ct-ok').innerHTML = '<p class="notice" style="margin-top:var(--s3)">Message sent. We\u2019ll reply by email.</p>'; });
}

/* ---------------- scroll: header + moments ---------------- */
let ticking = false, lastY = 0;
function onScroll() {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const y = scrollY, nav = $('#nav'), hero = $('#hero');
    const navH = nav.offsetHeight;
    const over = !!hero && y < hero.offsetHeight - navH;
    nav.classList.toggle('over-hero', over);
    nav.dataset.theme = over ? (hero.dataset.theme || 'dark') : 'dark';
    const layerOpen = !!$('.drawer.open, .mmenu.open, .search.open, .finder.open');
nav.classList.remove('hide');
    nav.classList.toggle('scrolled', !over && y > 8);
    lastY = y;
    if (route.name === 'home') { const g = y > innerHeight * .8; if (g !== heroGone) { heroGone = g; updateSticky(); } }
    runMoments();
  });
}
addEventListener('scroll', onScroll, { passive: true });

/* ---------------- actions ---------------- */
function setQtyUI(slug, q) {
  selQty[slug] = q;
  $$(`.qty[data-slug="${slug}"]`).forEach(g => {
    const ind = $('.qty-ind', g); ind.style.transform = `translateX(${PACKS.indexOf(q) * 100}%)`; ind.style.opacity = '';
    $$('[role="radio"]', g).forEach(b => { const on = +b.dataset.qty === q; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  });
  $$(`[data-price="${slug}"]`).forEach(el => {
    el.firstChild.textContent = money(packPrice(slug, q));
  });
  $$(`[data-delivered="${slug}"]`).forEach(el => el.textContent = deliveredNote(slug, q));
  $$(`[data-pricenote="${slug}"]`).forEach(el => el.textContent = `${money(priceOf(slug))} per 100 ml tub. ${deliveredNote(slug, q)}.`);
  $$(`main [data-action="add-pack"][data-slug="${slug}"] span`).forEach(s => s.textContent = s.closest('.pdp-buy') ? `Add ${q} tubs to cart` : `Add ${q} tubs`);
  updateSticky();
}
function pickQty(btn) {
  const slug = btn.dataset.slug, q = +btn.dataset.qty;
  if (slug.startsWith('line:')) { Cart.setQty(slug.slice(5), q); return; }
  setQtyUI(slug, q);
}
function confirmBtn(btn, after) {
  if (btn.dataset.busy) return; btn.dataset.busy = '1';
  const span = $('span', btn), old = span ? span.textContent : '';
  if (span) span.textContent = 'Added';
  btn.insertAdjacentHTML('afterbegin', `<span class="tick" aria-hidden="true">${I.check}</span>`);
  setTimeout(after, RM ? 0 : 350);
  setTimeout(() => { $('.tick', btn)?.remove(); if (span && span.textContent === 'Added') span.textContent = old; delete btn.dataset.busy; }, 900);
}

document.addEventListener('click', e => {
  if (e.target.closest('[data-blocked]')) { e.preventDefault(); toast('Fix the highlighted item first.'); return; }
  const t = e.target.closest('[data-action]'); if (!t) return;
  switch (t.dataset.action) {
    case 'qty': pickQty(t); break;
    case 'add-pack': { const slug = t.dataset.slug; if (soldOut(slug)) { toast(`${P(slug).name} is out of stock.`); break; } newLineId = Cart.addPack(slug, getSel(slug)); confirmBtn(t, openCart); break; }
    case 'box-inc': if (soldOut(t.dataset.slug)) { toast(`${P(t.dataset.slug).name} is out of stock.`); break; }
      if (!Box.inc(t.dataset.slug)) toast(Box.size < MAX ? 'Box is full. Choose a bigger size to add more.' : '12 is the biggest box.'); updateBuilder(); break;
    case 'box-dec': Box.dec(t.dataset.slug); updateBuilder(); break;
    case 'box-size': if (!Box.setSize(+t.dataset.size)) toast(`Remove ${Box.total() - +t.dataset.size} tub${Box.total() - +t.dataset.size === 1 ? '' : 's'} first.`); updateBuilder(); break;
    case 'box-clear': Box.clear(); updateBuilder(); break;
    case 'box-fill': if (Box.full()) toast('Box is already full.'); else Box.fill(); updateBuilder(); break;
    case 'box-seed': if (!Box.total() && !soldOut(t.dataset.slug)) { Box.items = { [t.dataset.slug]: 1 }; Box.save(); } break;
    case 'box-add': {
      if (!Box.ready()) { toast(boxCopy().status); break; }
      newLineId = Cart.addBox(Box.items, Box.editing);
      const wasEdit = !!Box.editing; Box.clear();
      const fire = () => { updateBuilder(); openCart(); if (wasEdit) toast('Box updated.'); };
      if (t.classList.contains('b-cta')) confirmBtn(t, fire); else fire();
      break;
    }
    case 'edit-box': {
      const l = Cart.items.find(i => i.id === t.dataset.id); if (!l) break;
      Box.items = { ...l.items }; Box.size = Cart.tubs(l); Box.editing = l.id; Box.save();
      e.preventDefault();
      if (location.pathname === '/build') { closeLayers(); updateBuilder(); } else navigate('/build');
      break;
    }
    case 'remove': Cart.remove(t.dataset.id); toast('Removed from cart.'); break;
    case 'open-cart': e.preventDefault(); openCart(); break;
    case 'close-cart': if (t.tagName === 'BUTTON' || t.getAttribute('href') === location.pathname) closeLayers(); break;
    case 'close': closeLayers(); break;
    case 'menu': $('#menu-btn').setAttribute('aria-expanded', 'true'); openLayer($('#mmenu')); break;
    case 'search': $('#search-in').value = ''; doSearch(''); openLayer($('#search')); break;
    case 'rail': { const r = t.closest('section').querySelector('[data-rail]'); r.scrollBy({ left: +t.dataset.dir * (r.firstElementChild.offsetWidth + 24), behavior: RM ? 'auto' : 'smooth' }); break; }
    case 'gal': {
      const i = +t.dataset.i, g = $('[data-gal]');
      $$('.gal-slide', g).forEach((s, k) => { s.classList.toggle('is-on', k === i); s.setAttribute('aria-hidden', String(k !== i)); });
      $$('.gal-th').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      break;
    }
    case 'hero-go': Hero && Hero.go(+t.dataset.i, true); break;
    case 'hero-pp': Hero && Hero.toggle(); break;
    case 'finder-open': openFinder(); break;
    case 'finder-opt': {
      const opt = FINDER_Q[finderStep]?.opts[+t.dataset.i];
      if (opt) Object.entries(opt[1]).forEach(([slug, score]) => finderScores[slug] = (finderScores[slug] || 0) + score);
      finderStep++; renderFinder();
      const first = $('#finder-body button, #finder-body a'); first && first.focus({ preventScroll: true });
      break;
    }
    case 'finder-restart': finderStep = 0; finderScores = {}; renderFinder(); break;
    case 'finder-build': Box.items = { [t.dataset.slug]: 1 }; Box.size = PACKS[0]; Box.editing = null; Box.save(); closeLayers(); break;
    case 'reorder': {
      const saved = lastBox();
      if (!sum(saved)) { toast('No saved box on this device yet.'); break; }
      newLineId = Cart.addBox(saved);
      if (newLineId) { toast('Your last box is back in the cart.'); openCart(); }
      break;
    }
    case 'skip': e.preventDefault(); $('#main').focus(); break;
  }
});
$('#scrim').addEventListener('click', () => closeLayers());
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLayers();
  const r = e.target.closest && e.target.closest('.qty [role="radio"], .b-sizes [role="radio"]');
  if (r && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault();
    const btns = $$('[role="radio"]:not([disabled])', r.parentElement);
    let i = btns.indexOf(r) + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1);
    i = (i + btns.length) % btns.length;
    btns[i].focus(); btns[i].click();
    if (r.dataset.slug && r.dataset.slug.startsWith('line:')) setTimeout(() => { const g = $(`.qty[data-slug="${r.dataset.slug}"] [aria-checked="true"]`); g && g.focus(); }, 0);
  }
  if (e.key === 'Tab') {
    const layer = $('.drawer.open, .mmenu.open, .search.open, .finder.open'); if (!layer) return;
    const f = $$('a[href], button:not([disabled]), input, [tabindex="0"]', layer).filter(x => x.offsetParent !== null);
    if (!f.length) return; const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ---------------- search ---------------- */
function doSearch(q) {
  const s = q.trim().toLowerCase();
  const res = PRODUCTS.filter(p => !s || (p.name + ' ' + p.short + ' ' + p.mood).toLowerCase().includes(s));
  $('#search-meta').textContent = s ? `${res.length} result${res.length === 1 ? '' : 's'} for \u201c${q.trim()}\u201d` : `All ${PRODUCTS.length} flavours`;
  $('#search-res').innerHTML = res.length
    ? res.map(p => `<li><a href="/flavour/${p.slug}" style="--tint:${p.tint}"><img src="${ART['red_' + p.slug] || photo(p.slug)}" alt="${esc(p.name)} CHEATCODE tub with Buffu logo"><span><span class="nm">${esc(p.name)}</span><span class="ds">${esc(p.short)}</span></span></a></li>`).join('')
    : `<li class="search-empty"><p class="t-dm">No flavour matches that.</p><p class="t-bl t-muted" style="margin:var(--s2) 0 var(--s4)">Try chocolate, cookies, guava or blueberry.</p><a class="btn btn-red" href="/shop"><span>See all flavours</span></a></li>`;
}
$('#search-in').addEventListener('input', e => doSearch(e.target.value));
$('#search-in').addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('#search-res a'); if (a) { e.preventDefault(); a.click(); } } });

/* ---------------- boot ---------------- */
$$('[data-logo]').forEach(el => el.innerHTML = logo());
document.documentElement.classList.add('js');
addEventListener('popstate', render);
addEventListener('hashchange', () => { if (location.hash.startsWith('#/')) render(); });
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.dataset.blocked) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  const parts = url.pathname.split('/').filter(Boolean);
  const key = parts[0] || '';
  if (!(key in ROUTES)) return; // static pages such as guides load normally
  e.preventDefault();
  navigate(url.pathname.replace(/\/$/, '') || '/');
});
render();
const intro = $('#intro');
if (intro && document.documentElement.classList.contains('no-intro')) intro.remove();
if (document.contains(intro || document.createElement('i')) && intro) {
  store.set('cc_intro', 1, sessionStorage);
  const total = RM ? 600 : 2250;
  setTimeout(() => intro.classList.add('out'), total);
  setTimeout(() => { intro.remove(); if (Hero) Hero.release(); }, total + (RM ? 50 : 500));
}
})();

