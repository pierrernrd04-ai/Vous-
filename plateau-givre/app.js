import { STORE, AISLES, PRODUCTS, CHEESES, TASTING, RECIPES, PLANNING, FAMILIES, CATALOG } from './data.js';
import { dish, action, platter, ACTION_LABEL } from './illus.js';

// ───── Outils ─────
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const eur0 = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const KEY = 'plateau-givre-v3';
const MIN_G = 2, MAX_G = 40;
// Sur le site publié, on peut intégrer les vidéos YouTube ; dans un aperçu fermé, on ouvre YouTube à la place.
const EMBED = !!window.PG_EMBED;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const cheeseById = Object.fromEntries(CHEESES.map((c) => [c.id, c]));
const recipeById = Object.fromEntries(RECIPES.map((r) => [r.id, r]));
const recipesOf = (id) => RECIPES.filter((r) => r.cheese === id);
const NICK = {
  'truffe-pointes': 'Pointes de brie truffé', 'truffe-aumonieres': 'Aumônières truffées', 'truffe-nuages': 'Nuages de brie truffé',
  'comte-rosettes': 'Rosettes de comté', 'comte-fondue': 'Fondue de comté', 'comte-cremes': 'Crèmes brûlées au comté',
  'montdor-boite': 'Mont d’Or rôti', 'montdor-cuilleres': 'Cuillères de Mont d’Or', 'montdor-croquettes': 'Croquettes de Mont d’Or',
  'mimolette-eclats': 'Éclats de mimolette', 'mimolette-sucettes': 'Sucettes de mimolette', 'mimolette-grenailles': 'Grenailles à la mimolette',
  'roquefort-gelee': 'Roquefort et gelée de Layon', 'roquefort-endives': 'Endives au Roquefort', 'roquefort-seigle': 'Seigle et Roquefort fondu',
};
const TEMP = { chaud: 'Chaud', 'tiède': 'Tiède', froid: 'Froid', ambiant: 'Ambiant' };
const LEVEL = ['', 'Facile', 'Moyen', 'Délicat'];

const fresh = () => ({ guests: 8, sel: RECIPES.map((r) => r.id), got: {}, extras: {}, steps: {}, fam: 'all', q: '', cartView: 'rayon', hideInstall: false, cheese: TASTING[0], noSheep: false });
let S = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && Number.isFinite(s.guests)) return { ...fresh(), ...s, sel: (s.sel || []).filter((id) => recipeById[id]) };
  } catch { /* stockage indisponible */ }
  return fresh();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* stockage indisponible : l'appli marche quand même */ }
}

// Option sans brebis : la Fourme d'Ambert (vache) remplace le Roquefort dans les courses et les ingrédients.
const prod = (key) => (S.noSheep && key === 'roquefort' ? PRODUCTS.fourme : PRODUCTS[key]);
const blueName = () => (S.noSheep ? 'fourme d’Ambert' : 'Roquefort');
const cheeseLabel = (c) => (c.id === 'roquefort' && S.noSheep ? 'Fourme d’Ambert' : c.name);

// ───── Quantités ─────
const PL = { brin: 'brins', 'boîte': 'boîtes', gousse: 'gousses', feuille: 'feuilles', tranche: 'tranches', rouleau: 'rouleaux', botte: 'bottes', sachet: 'sachets', cube: 'cubes', barquette: 'barquettes', 'pincée': 'pincées', 'poignée': 'poignées' };
function nice(v) {
  if (v < 10) return Math.max(1, Math.round(v));
  if (v < 100) return Math.max(5, Math.round(v / 5) * 5);
  return Math.round(v / 10) * 10;
}
const made = (r, guests = S.guests) => (r.minBase ? Math.max(guests, r.base) : guests);
function qtyFor(ing, r, guests = S.guests) {
  if (ing.fixed) return ing.q;
  const q = (ing.q * made(r, guests)) / r.base;
  if (ing.r === 'int') return Math.max(1, Math.ceil(q - 1e-9));
  if (ing.r === 'half') return Math.max(0.5, Math.ceil(q * 2 - 1e-9) / 2);
  return nice(q);
}
const unitOf = (ing) => (ing.u !== undefined ? ing.u : ing.p ? PRODUCTS[ing.p].unit : '');
function num(q) {
  const w = Math.floor(q), h = q - w;
  if (Math.abs(h - 0.5) < 1e-6) return w ? `${w} ½` : '½';
  return nf.format(q);
}
function amount(v, unit) {
  if (unit === 'g') return v >= 1000 ? `${nf.format(v / 1000)} kg` : `${nf.format(v)} g`;
  if (unit === 'ml') return v >= 1000 ? `${nf.format(v / 1000)} L` : v >= 10 ? `${nf.format(v / 10)} cl` : `${nf.format(v)} ml`;
  if (!unit) return num(v);
  return `${num(v)} ${v > 1 ? PL[unit] || unit : unit}`;
}
const fmtQty = (ing, q) => amount(q, unitOf(ing));
const labelOf = (ing, q) => (ing.p === 'roquefort' && S.noSheep ? 'fourme d’Ambert' : q > 1 && ing.pl ? ing.pl : ing.label);
function inProductUnit(ing, q) {
  const P = PRODUCTS[ing.p], u = unitOf(ing);
  if (ing.g) return q * ing.g;
  if (u === P.unit || u === '') return q;
  return null;
}
function recipeCost(r) {
  let c = 0;
  for (const ing of r.ingredients) {
    if (!ing.p) continue;
    const P = prod(ing.p);
    if (P.pantry) continue;
    const a = inProductUnit(ing, qtyFor(ing, r));
    if (a == null) continue;
    c += P.coupe ? (P.coupe.kg * a) / 1000 : (P.price * a) / P.pack;
  }
  return c;
}
const productLink = (P) => P.url || `https://www.coursesu.com/recherche?q=${encodeURIComponent(P.name)}`;
const cheesePerGuest = () => RECIPES.filter((r) => S.sel.includes(r.id)).reduce((s, r) => s + r.cheeseG, 0);

// Ingrédients cités dans le texte d'une étape (pour les pastilles du mode pas à pas).
const STOP = new Set(['pour', 'avec', 'dans', 'bien', 'tres', 'frais', 'fraiche', 'entier', 'entiere', 'doux', 'froid', 'froide', 'sans', 'croute', 'petit', 'belle', 'belles', 'facultatif', 'noire', 'noires', 'liquide', 'decor', 'cassonade', 'chacun', 'possible']);
const norm = (t) => t.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[̀-ͯ]/g, '');
function stepIngredients(r, st) {
  const text = norm(st.t);
  return r.ingredients.filter((ing) => {
    const words = norm(ing.label).replace(/[()’'.,]/g, ' ').split(/\s+/).filter((w) => w.length >= 4 && !STOP.has(w));
    return words.some((w) => text.includes(w.slice(0, Math.min(w.length, 6))));
  });
}

// ───── Panier ─────
function computeCart() {
  const map = new Map();
  for (const r of RECIPES) {
    if (!S.sel.includes(r.id)) continue;
    for (const ing of r.ingredients) {
      if (!ing.p) continue;
      const P = prod(ing.p);
      const q = qtyFor(ing, r);
      let line = map.get(ing.p);
      if (!line) map.set(ing.p, (line = { key: ing.p, P, aisle: P.aisle, amt: 0, uses: [], loose: false }));
      if (!line.uses.includes(r.id)) line.uses.push(r.id);
      const a = inProductUnit(ing, q);
      if (a == null) line.loose = true; else line.amt += a;
    }
  }
  const lines = [...map.values()];
  for (const l of lines) {
    const P = l.P;
    l.name = P.name;
    if (P.pantry) {
      l.qty = (P.unit === 'g' || P.unit === 'ml') && l.amt ? `≈ ${amount(nice(l.amt), P.unit)}` : P.unit && l.amt && !l.loose ? amount(l.amt, P.unit) : '';
      l.price = 0;
    } else if (P.coupe) {
      const g = Math.max(P.coupe.step, Math.ceil(l.amt / P.coupe.step - 1e-9) * P.coupe.step);
      l.qty = `${g} g à la coupe`;
      l.price = (P.coupe.kg * g) / 1000;
      l.need = `il en faut ${amount(l.amt, 'g')}`;
    } else {
      const n = Math.max(1, Math.ceil(l.amt / P.pack - 1e-9));
      l.price = n * P.price;
      const piece = P.packLabel === 'à la pièce' || P.packLabel === 'en vrac';
      l.qty = piece ? `${n} pièce${n > 1 ? 's' : ''}` : `${n} × ${P.packLabel}`;
      if (!piece && l.amt) l.need = `il en faut ${amount(l.amt, P.unit)}`;
    }
  }
  for (const [name, n] of Object.entries(S.extras)) {
    const c = CATALOG.find((x) => x.n === name);
    if (!c || !n) continue;
    lines.push({ key: `x:${name}`, name, aisle: 'extra', extra: true, n, qty: `${n} × ${c.s === 'Coupe' ? 'part d’environ 200 g' : 'pièce ou portion'}`, priceText: c.p, price: 0, uses: [], url: c.url });
  }
  return lines;
}
function cartTotals(lines = computeCart()) {
  const buy = lines.filter((l) => l.aisle !== 'placard');
  const total = buy.reduce((s, l) => s + l.price, 0);
  const done = buy.filter((l) => S.got[l.key]).length;
  return { total, count: buy.length, done, perHead: total / S.guests };
}
const pieces = () => S.sel.length * S.guests;

// ───── Icônes ─────
const svg24 = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  board: svg24('<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4M12 12L4.6 16.8"/>'),
  wedge: svg24('<path d="M3 17 19 6l2 11Z"/><path d="M3 17v2h18v-2"/><circle cx="11" cy="14" r="1.2"/><circle cx="16" cy="12" r=".9"/>'),
  basket: svg24('<path d="M3 9h18l-2 11H5Z"/><path d="M8 9l4-6 4 6M9 13v4M15 13v4"/>'),
  shop: svg24('<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11Z"/><path d="M5 13v7h14v-7M10 20v-4h4v4"/>'),
  clock: svg24('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>'),
  play: svg24('<path d="M8 5v14l11-7Z" fill="currentColor"/>'),
  pause: svg24('<path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor"/>'),
  prev: svg24('<path d="M15 5l-7 7 7 7"/>'),
  next: svg24('<path d="M9 5l7 7-7 7"/>'),
  close: svg24('<path d="M6 6l12 12M18 6L6 18"/>'),
  back: svg24('<path d="M14 6l-6 6 6 6"/>'),
  voice: svg24('<path d="M4 10v4h4l5 4V6L8 10Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
  mute: svg24('<path d="M4 10v4h4l5 4V6L8 10Z"/><path d="M17 9l5 6M22 9l-5 6"/>'),
  video: svg24('<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M10 9.5v5l4.5-2.5Z" fill="currentColor"/>'),
  copy: svg24('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  check: svg24('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  plus: svg24('<path d="M12 5v14M5 12h14"/>'),
  minus: svg24('<path d="M5 12h14"/>'),
  ext: svg24('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  pin: svg24('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  flame: svg24('<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1.5 1.5 2 2 2 0-2.5-.5-4.5 1-7Z"/>'),
  flake: svg24('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>'),
  wine: svg24('<path d="M8 3h8l-.5 6a3.5 3.5 0 0 1-7 0Z"/><path d="M12 12.5V20M8.5 20h7"/>'),
  eye: svg24('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>'),
  warn: svg24('<path d="M12 4 2.8 19.5h18.4Z"/><path d="M12 10v4.5M12 17.2v.3"/>'),
  box: svg24('<path d="M3.5 8 12 4l8.5 4v8L12 20l-8.5-4Z"/><path d="M3.5 8 12 12l8.5-4M12 12v8"/>'),
  share: svg24('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>'),
  euro: svg24('<path d="M17.5 6.5A6.5 6.5 0 1 0 17.5 17.5"/><path d="M4 10.5h9M4 13.5h9"/>'),
  knife: svg24('<path d="M3 20 14.5 8.5a3 3 0 0 1 4.2 0l.8.8L8 21Z"/><path d="M14 9 19 4"/>'),
  thermo: svg24('<path d="M10 4a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0Z"/><path d="M12 9v7"/>'),
  milk: svg24('<path d="M8 3h8v3l2 4v11H6V10l2-4Z"/><path d="M6 13h12"/>'),
};
const tempIcon = (t) => (t === 'chaud' || t === 'tiède' ? IC.flame : IC.flake);
const force = (n, label = true) => `<span class="force" aria-label="Force ${n} sur 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}${label ? `<em>${['', 'Doux', 'Doux', 'Franc', 'Corsé', 'Puissant'][n]}</em>` : ''}</span>`;
const lum = (h) => { const n = parseInt(h.slice(1), 16); const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const tint = (c) => (c ? `--c:${c.color};--cs:${c.soft};--co:${lum(c.color) > 0.18 ? '#1C1A17' : '#FFFFFF'}` : '');
function snowLayer(n = 26) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = (i * 47) % 100, d = 7 + ((i * 13) % 9), dl = -((i * 7) % 11), sz = 2 + (i % 4);
    s += `<i style="left:${x}%;width:${sz}px;height:${sz}px;animation-duration:${d}s;animation-delay:${dl}s"></i>`;
  }
  return `<div class="snow" aria-hidden="true">${s}</div>`;
}

// ───── Navigation ─────
const TABS = [
  { id: 'plateau', label: 'Plateau', icon: IC.board },
  { id: 'fromages', label: 'Fromages', icon: IC.wedge },
  { id: 'panier', label: 'Courses', icon: IC.basket },
  { id: 'superu', label: 'Super U', icon: IC.shop },
];
function route() {
  const h = location.hash.replace('#', '');
  if (h.startsWith('r-') && recipeById[h.slice(2)]) return { tab: 'fromages', recipe: h.slice(2) };
  if (h.startsWith('f-') && cheeseById[h.slice(2)]) return { tab: 'fromages', cheese: h.slice(2) };
  if (h === 'fromages') return { tab: 'fromages', cheese: S.cheese };
  if (TABS.some((t) => t.id === h)) return { tab: h };
  return { tab: 'plateau' };
}

// ───── Rendu ─────
const main = $('#main');
let lastView = '';
function render() {
  const r = route();
  const view = r.recipe ? `r-${r.recipe}` : r.cheese ? `f-${r.cheese}` : r.tab;
  const changed = view !== lastView;
  if (r.cheese && S.cheese !== r.cheese) { S.cheese = r.cheese; save(); }
  main.innerHTML = r.recipe ? viewRecipe(recipeById[r.recipe]) : r.cheese ? viewCheese(cheeseById[r.cheese]) : { plateau: viewPlateau, panier: viewPanier, superu: viewSuperU }[r.tab]();
  const c = r.recipe ? cheeseById[recipeById[r.recipe].cheese] : r.cheese ? cheeseById[r.cheese] : null;
  document.documentElement.style.cssText = c ? tint(c) : '';
  $('#tabs').innerHTML = TABS.map((t) => `<a href="#${t.id}" class="tab${t.id === r.tab ? ' on' : ''}" ${t.id === r.tab ? 'aria-current="page"' : ''}>${t.icon}<span>${t.label}</span>${t.id === 'panier' ? cartBadge() : ''}</a>`).join('');
  $('#guests-n').textContent = S.guests;
  $('#guests-l').textContent = S.guests > 1 ? 'invités' : 'invité';
  if (changed) {
    window.scrollTo(0, 0);
    main.classList.remove('enter');
    void main.offsetWidth;
    main.classList.add('enter');
  }
  lastView = view;
  reveal(changed);
  renderTimers();
  renderInstall();
}
function cartBadge() {
  const t = cartTotals();
  return t.done ? `<b class="badge">${t.done}/${t.count}</b>` : '';
}
function rerender() {
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}

// Apparition au défilement et compteurs animés.
let io = null;
if ('IntersectionObserver' in window && !reduced) {
  document.documentElement.classList.add('js-rv');
  io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      io.unobserve(e.target);
      if (e.target.matches('[data-count]')) countUp(e.target);
      for (const c of $$('[data-count]', e.target)) countUp(c);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
}
function reveal(animate) {
  const els = $$('.rv', main);
  if (!io || !animate) { els.forEach((el) => el.classList.add('in')); $$('[data-count]', main).forEach((el) => { el.dataset.done = '1'; }); return; }
  els.forEach((el, i) => { el.style.setProperty('--d', `${Math.min(i % 6, 5) * 60}ms`); io.observe(el); });
}
function countUp(el) {
  if (el.dataset.done) return;
  el.dataset.done = '1';
  const to = +el.dataset.count, fmt = el.dataset.fmt === 'eur' ? (v) => eur0.format(v) : el.dataset.fmt === 'g' ? (v) => `${Math.round(v)} g` : (v) => Math.round(v).toString();
  const t0 = performance.now(), dur = 900;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - (1 - p) ** 3;
    el.textContent = fmt(to * e);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ───── Onglet Plateau ─────
function viewPlateau() {
  const t = cartTotals();
  const g = cheesePerGuest();
  return `
  <section class="hero">
    ${snowLayer(18)}
    <div class="hero-in">
      <div class="hero-text">
        <p class="kicker">Réveillon du 24 décembre · le plateau de fromages</p>
        <h1><span>Le fromage</span> <span>en bouchées</span></h1>
        <p class="lede">Cinq fromages de caractère, trois bouchées pour chacun. Dans chaque bouchée, c’est le fromage qu’on goûte d’abord : le reste ne fait que l’accompagner.</p>
        <dl class="stats">
          <div class="big"><dt>Fromage par invité</dt><dd data-count="${g}" data-fmt="g">${g} g</dd></div>
          <div><dt>Bouchées par invité</dt><dd data-count="${S.sel.length}">${S.sel.length}</dd></div>
          <div><dt>Pièces à préparer</dt><dd data-count="${pieces()}">${pieces()}</dd></div>
          <div><dt>Budget estimé</dt><dd data-count="${Math.round(t.total)}" data-fmt="eur">${eur0.format(t.total)}</dd></div>
        </dl>
        <div class="hero-cta">
          <a class="btn primary" href="#fromages">${IC.wedge}Les cinq fromages</a>
          <a class="btn ghost" href="#panier">${IC.basket}La liste de courses</a>
        </div>
      </div>
      <div class="hero-art">${platter()}</div>
    </div>
  </section>

  <section class="wrap block">
    <div class="sec-head rv"><h2>Les cinq fromages</h2><p>Du plus doux au plus puissant, dans l’ordre où on les goûte. Touche un fromage pour ses bouchées.</p></div>
    <div class="labels">${TASTING.map((id, i) => cheeseLabelCard(cheeseById[id], i + 1)).join('')}</div>
  </section>

  ${allergyBlock()}

  <section class="wrap block split">
    <div class="rv">
      <div class="sec-head"><h2>Dresser le plateau</h2></div>
      <p>Dispose les bouchées par fromage, <strong>du plus doux au plus puissant</strong>, dans le sens des aiguilles d’une montre. La boîte de Mont d’Or chaude trône au centre, et chaque fromage garde un morceau entier à côté de ses bouchées : on voit d’où vient chaque goût.</p>
      <ol class="tasting">${TASTING.map((id, i) => { const c = cheeseById[id]; return `<li style="${tint(c)}"><b>${i + 1}</b><span><strong>${esc(cheeseLabel(c))}</strong><small>${esc(c.family)}</small></span>${force(c.force, false)}</li>`; }).join('')}</ol>
    </div>
    <figure class="diagram rv">${boardDiagram()}<figcaption>Vue du dessus : de 1 à 5, du plus doux au plus fort.</figcaption></figure>
  </section>

  <section class="wrap block">
    <div class="sec-head rv"><h2>Les 15 bouchées</h2><p>Trois par fromage. Le chiffre, c’est le fromage dans chaque bouchée.</p></div>
    <div class="reel" id="reel" tabindex="0" aria-label="Les 15 bouchées">
      ${TASTING.flatMap((id) => recipesOf(id)).map((r) => { const c = cheeseById[r.cheese]; return `<a class="reel-item" href="#r-${r.id}" style="${tint(c)}"><span class="reel-pic">${dish(r.illus, r.title)}<span class="reel-g">${r.cheeseG} g</span></span><span class="reel-cap"><small>${esc(cheeseLabel(c))}</small>${esc(NICK[r.id])}</span></a>`; }).join('')}
    </div>
    <div class="reel-nav"><button class="icon-btn" data-act="reel" data-dir="-1" aria-label="Bouchées précédentes">${IC.prev}</button><button class="icon-btn" data-act="reel" data-dir="1" aria-label="Bouchées suivantes">${IC.next}</button></div>
  </section>

  <section class="wrap block">
    <div class="sec-head rv"><h2>Accords vins d’Anjou</h2><p>Un vin par fromage, presque tous à moins de 30 km de Saint-Georges-sur-Loire.</p></div>
    <ul class="wines">${TASTING.map((id) => { const c = cheeseById[id]; return `<li class="rv" style="${tint(c)}">${IC.wine}<div><b>${esc(c.wine.name)}</b><span>avec le ${esc(cheeseLabel(c))}</span><p>${esc(c.wine.note)}</p></div></li>`; }).join('')}</ul>
  </section>

  <section class="wrap block">
    <div class="sec-head rv"><h2>Planning jusqu’au réveillon</h2><p>Presque tout se prépare à l’avance. Le jour J, on sort les fromages à temps et on fait les cuissons minute.</p></div>
    <ol class="timeline">${PLANNING.map((p) => `<li class="rv"><time>${esc(p.when)}</time><div><h3>${esc(p.title)}</h3><ul>${p.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>${p.r ? `<p class="chips">${p.r.map((id) => `<a class="chip" href="#r-${id}" style="${tint(cheeseById[recipeById[id].cheese])}">${esc(NICK[id])}</a>`).join('')}</p>` : ''}</div></li>`).join('')}</ol>
  </section>

  <section class="wrap block credits">
    <h2>Crédits</h2>
    <p>Photos des fromages : Wikimedia Commons. ${CHEESES.map((c) => `<a href="${c.credit.src}" target="_blank" rel="noopener">${esc(c.name)}</a> par ${esc(c.credit.author)} (${esc(c.credit.license)})`).join(' · ')}.</p>
    <p>Bouchées, scènes et vidéos animées dessinées pour l’appli. Vidéos de cuisiniers : YouTube, chaque chaîne est citée. Prix estimés, à vérifier en magasin.</p>
  </section>`;
}
function cheeseLabelCard(c, n) {
  const rs = recipesOf(c.id);
  const g = rs.reduce((s, r) => s + (S.sel.includes(r.id) ? r.cheeseG : 0), 0);
  return `<a class="label-card rv" href="#f-${c.id}" style="${tint(c)}">
    <span class="lc-pic"><img src="${c.img}" alt="${esc(c.full)}" loading="lazy" width="800" height="533"><b class="lc-n">${n}</b></span>
    <span class="lc-body">
      <span class="lc-name">${esc(cheeseLabel(c))}</span>
      <span class="lc-meta">${esc(c.id === 'roquefort' && S.noSheep ? 'Vache' : c.milk)} · ${esc(c.family)}</span>
      ${force(c.force)}
      <span class="lc-mini">${rs.map((r) => `<span>${dish(r.illus, r.title)}</span>`).join('')}</span>
      <span class="lc-g"><strong>${g} g</strong> par invité, en ${rs.length} bouchées</span>
    </span>
  </a>`;
}
function allergyBlock() {
  return `<section class="wrap block"><div class="allergy rv">
    ${IC.milk}<div><h3>Sans chèvre, et sans brebis si besoin</h3>
    <p>Aucune recette n’utilise de lait de chèvre. Seul le Roquefort est au lait de brebis, et beaucoup de personnes allergiques au chèvre réagissent aussi à la brebis : vérifie avec ta sœur. En un geste, la Fourme d’Ambert (lait de vache) le remplace partout : courses, ingrédients, quantités.</p>
    <label class="switch"><input type="checkbox" data-act="nosheep" ${S.noSheep ? 'checked' : ''}><span></span>Remplacer le Roquefort par la Fourme d’Ambert</label></div>
  </div></section>`;
}
function boardDiagram() {
  const cx = 160, cy = 160, R = 140, r0 = 50;
  const ink = { truffe: '#F4EEE6', comte: '#3A2A08', montdor: '#FFF4E2', mimolette: '#3A1604', roquefort: '#F2F7F9' };
  let s = `<circle cx="${cx}" cy="${cy}" r="${R + 8}" class="dg-board"/>`;
  TASTING.forEach((id, i) => {
    const c = cheeseById[id];
    const a0 = ((-90 + i * 72) * Math.PI) / 180, a1 = ((-90 + (i + 1) * 72) * Math.PI) / 180, am = (a0 + a1) / 2;
    const p = (a, rr) => `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
    s += `<g class="dg-sec" style="--i:${i}"><path d="M${p(a0, r0)}L${p(a0, R)}A${R} ${R} 0 0 1 ${p(a1, R)}L${p(a1, r0)}A${r0} ${r0} 0 0 0 ${p(a0, r0)}Z" fill="${c.color}" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="2"/>`;
    const [lx, ly] = p(am, 96).split(' ');
    const name = cheeseLabel(c).replace('Mimolette extra-vieille', 'Mimolette').replace('Fourme d’Ambert', 'Fourme');
    s += `<text x="${lx}" y="${ly}" text-anchor="middle" fill="${ink[id]}" font-size="15" font-weight="800">${i + 1}</text><text x="${lx}" y="${(+ly + 16).toFixed(1)}" text-anchor="middle" fill="${ink[id]}" font-size="11">${esc(name)}</text></g>`;
  });
  s += `<circle cx="${cx}" cy="${cy}" r="${r0 - 6}" fill="#E5CB96" stroke="#9A6A3B" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${r0 - 14}" fill="#F7DD9A"/><text x="${cx}" y="${cy - 2}" text-anchor="middle" fill="#4A2E10" font-size="11" font-weight="700">Mont d’Or</text><text x="${cx}" y="${cy + 12}" text-anchor="middle" fill="#4A2E10" font-size="10">chaud</text>`;
  return `<svg viewBox="0 0 320 320" role="img" aria-label="Plan du plateau : cinq secteurs du plus doux au plus fort, Mont d’Or chaud au centre">${s}</svg>`;
}

// ───── Onglet Fromages : une page par fromage ─────
function cheeseSwitch(cur) {
  return `<nav class="cswitch" aria-label="Choisir un fromage">${TASTING.map((id, i) => { const c = cheeseById[id]; return `<a href="#f-${id}" class="${id === cur ? 'on' : ''}" style="${tint(c)}" ${id === cur ? 'aria-current="page"' : ''}><b>${i + 1}</b>${esc(cheeseLabel(c).replace('Mimolette extra-vieille', 'Mimolette'))}</a>`; }).join('')}</nav>`;
}
function viewCheese(c) {
  const rs = recipesOf(c.id);
  const idx = TASTING.indexOf(c.id);
  const P = prod(c.product);
  const g = rs.reduce((s, r) => s + (S.sel.includes(r.id) ? r.cheeseG : 0), 0);
  const swap = c.id === 'roquefort' && S.noSheep;
  return `<div class="cheese-page">
    ${cheeseSwitch(c.id)}
    <section class="ch-hero">
      <img src="${c.img}" alt="${esc(c.full)}" width="800" height="533">
      <div class="ch-hero-in wrap">
        <p class="kicker">Fromage ${idx + 1} sur 5 · ${esc(c.region)}</p>
        <h1>${esc(swap ? 'Fourme d’Ambert' : c.name)}</h1>
        <p class="ch-full">${esc(swap ? 'Fourme d’Ambert AOP, lait de vache (à la place du Roquefort)' : c.full)}</p>
        ${force(swap ? 3 : c.force)}
      </div>
    </section>
    <div class="wrap">
      ${c.sheep ? `<div class="allergy small rv">${IC.milk}<div><p>${swap ? 'La Fourme d’Ambert (lait de vache) remplace le Roquefort dans les courses et les ingrédients. Les étapes disent « Roquefort » : fais pareil avec la fourme.' : 'Le Roquefort est au lait de brebis. Si l’allergie de ta sœur concerne aussi la brebis, remplace-le par la Fourme d’Ambert.'}</p><label class="switch"><input type="checkbox" data-act="nosheep" ${S.noSheep ? 'checked' : ''}><span></span>Fourme d’Ambert à la place</label></div></div>` : ''}
      <p class="ch-profile rv">${esc(c.profile)}</p>
      <dl class="fiche rv">
        <div>${IC.milk}<dt>Lait</dt><dd>${esc(swap ? 'Vache, pasteurisé' : c.milk)}</dd></div>
        <div>${IC.wedge}<dt>Famille</dt><dd>${esc(swap ? 'Persillé' : c.family)}</dd></div>
        <div>${IC.clock}<dt>Affinage</dt><dd>${esc(swap ? '28 jours minimum' : c.aging)}</dd></div>
        <div>${IC.thermo}<dt>Service</dt><dd>${esc(c.temp)}</dd></div>
      </dl>
      <div class="cut-box rv">${IC.knife}<div><h3>La coupe</h3><p>${esc(c.cut)}</p></div></div>
      <p class="ch-why rv">${esc(c.why)}</p>

      <section class="block">
        <div class="sec-head rv"><h2>Ses trois bouchées</h2><p><strong>${g} g</strong> de ${esc(cheeseLabel(c).toLowerCase())} par invité.</p></div>
        <div class="cards">${rs.map(recipeCard).join('')}</div>
      </section>

      <section class="block buy-block rv">
        <h2>Au Super U</h2>
        <p>${esc(swap ? 'En libre-service : Fourme d’Ambert U de nos Régions, 220 g.' : c.buy)}</p>
        <div class="buy-ref">${IC.basket}<div><b>${esc(P.ref || P.name)}</b>${P.alt ? `<small>${esc(P.alt)}</small>` : ''}</div><a class="btn small ghost" href="${productLink(P)}" target="_blank" rel="noopener">${IC.ext}Courses U</a></div>
        <div class="buy-ref wine-ref">${IC.wine}<div><b>${esc(c.wine.name)}</b><small>${esc(c.wine.note)}</small></div></div>
      </section>

      <nav class="r-pager" aria-label="Autres fromages">
        ${idx > 0 ? `<a href="#f-${TASTING[idx - 1]}" style="${tint(cheeseById[TASTING[idx - 1]])}"><span><small>Plus doux</small>${esc(cheeseLabel(cheeseById[TASTING[idx - 1]]))}</span></a>` : '<span></span>'}
        ${idx < 4 ? `<a href="#f-${TASTING[idx + 1]}" class="nx" style="${tint(cheeseById[TASTING[idx + 1]])}"><span><small>Plus fort</small>${esc(cheeseLabel(cheeseById[TASTING[idx + 1]]))}</span></a>` : '<span></span>'}
      </nav>
    </div>
  </div>`;
}
function meter(r, big = false) {
  const c = cheeseById[r.cheese];
  return `<span class="meter${big ? ' big' : ''}"><span class="m-g"><strong>${r.cheeseG} g</strong> de ${esc(cheeseLabel(c).toLowerCase().replace('mimolette extra-vieille', 'mimolette'))}${big ? ' par bouchée' : ''}</span><span class="m-bar" role="img" aria-label="Le fromage fait ${r.share} % de la bouchée"><i style="width:${r.share}%"></i></span><span class="m-pct">${r.share} % de la bouchée</span></span>`;
}
function recipeCard(r) {
  const on = S.sel.includes(r.id);
  const done = (S.steps[r.id] || []).length;
  return `<article class="card rv${on ? '' : ' off'}">
    <a class="card-link" href="#r-${r.id}" aria-label="${esc(r.title)}">
      <span class="card-pic">${dish(r.illus, r.title)}<span class="vid-badge">${IC.video}Vidéo</span></span>
      <span class="card-body"><h3>${esc(r.title)}</h3>${meter(r)}<p>${esc(r.short)}</p>
        <span class="meta"><span>${IC.clock}${r.prep + r.cook} min</span><span class="t-${r.temp}">${tempIcon(r.temp)}${TEMP[r.temp]}</span><span>${LEVEL[r.level]}</span><span>${IC.euro}${eur.format(recipeCost(r) / made(r))}/pièce</span>${done ? `<span class="ok">${IC.check}${done}/${r.steps.length}</span>` : ''}</span></span>
    </a>
    <label class="switch"><input type="checkbox" data-act="sel" data-id="${r.id}" ${on ? 'checked' : ''}><span></span>Dans mes courses</label>
  </article>`;
}

const time = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` : `${m} min`);
function viewRecipe(r) {
  const c = cheeseById[r.cheese];
  const on = S.sel.includes(r.id);
  const doneSteps = S.steps[r.id] || [];
  const cost = recipeCost(r);
  const rs = recipesOf(c.id), k = rs.indexOf(r);
  const order = TASTING.flatMap((id) => recipesOf(id));
  const oi = order.indexOf(r), prev = order[(oi + order.length - 1) % order.length], next = order[(oi + 1) % order.length];
  const swap = c.id === 'roquefort' && S.noSheep;
  return `<article class="recipe">
    <div class="r-hero"><div class="kb">${dish(r.illus, r.title)}</div>
      <a class="back" href="#f-${c.id}">${IC.back}<span>${esc(cheeseLabel(c).replace('Mimolette extra-vieille', 'Mimolette'))}</span></a>
    </div>
    <div class="wrap r-main">
      <p class="kicker">${esc(cheeseLabel(c))} · bouchée ${k + 1} sur 3 · ${TEMP[r.temp]}</p>
      <h1>${esc(r.title)}</h1>
      <p class="lede">${esc(r.short)}</p>
      <div class="cheese-panel">
        ${meter(r, true)}
        <div class="cp-cut">${IC.knife}<div><b>La coupe</b><p>${esc(r.cut)}</p></div></div>
        ${swap ? `<p class="cp-swap">${IC.milk}Avec la fourme d’Ambert à la place du Roquefort : mêmes quantités, mêmes gestes.</p>` : ''}
      </div>
      <dl class="facts">
        <div><dt>Préparation</dt><dd>${time(r.prep)}</dd></div>
        <div><dt>Cuisson</dt><dd>${r.cook ? time(r.cook) : 'aucune'}</dd></div>
        <div><dt>Repos</dt><dd>${r.rest ? time(r.rest) : 'aucun'}</dd></div>
        <div><dt>Coût</dt><dd>${eur.format(cost / made(r))}<small> la pièce</small></dd></div>
      </dl>
      <div class="r-actions">
        <button class="btn primary" data-act="play" data-id="${r.id}">${IC.play}Pas à pas animé</button>
        <button class="btn ghost" data-act="jump" data-to="videos">${IC.video}Vidéos</button>
      </div>
      <nav class="r-nav" aria-label="Sections de la recette">
        <button data-act="jump" data-to="ingredients">Ingrédients</button><button data-act="jump" data-to="etapes">Étapes</button><button data-act="jump" data-to="videos">Vidéos</button><button data-act="jump" data-to="astuces">Astuces</button>
      </nav>
      <p class="ahead"><b>À l’avance</b> ${esc(r.ahead)}</p>

      <div class="r-grid">
        <section class="ingredients" id="ingredients">
          <div class="ing-head"><h2>Ingrédients</h2>
            <div class="stepper small" role="group" aria-label="Nombre d’invités">
              <button data-act="guests" data-d="-1" aria-label="Un invité de moins">${IC.minus}</button><span><b>${made(r)}</b> pièces</span><button data-act="guests" data-d="1" aria-label="Un invité de plus">${IC.plus}</button>
            </div></div>
          ${r.minBase && S.guests < r.base ? `<p class="note">${esc(r.minBase)}</p>` : ''}
          <ul class="ing">${[...r.ingredients].sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0)).map((ing) => { const q = qtyFor(ing, r); const P = ing.p ? prod(ing.p) : null; return `<li class="${ing.main ? 'main' : ''}"><b>${fmtQty(ing, q)}</b><span>${esc(labelOf(ing, q))}${ing.note ? `<small>${esc(ing.note)}</small>` : ''}${P?.ref ? `<small class="ref">Super U : ${esc(P.ref)}</small>` : ''}</span></li>`; }).join('')}</ul>
          <p class="cost">${IC.euro}<span>Environ <b>${eur.format(cost)}</b> pour ${made(r)} pièces, placard non compté.</span></p>
          <label class="switch"><input type="checkbox" data-act="sel" data-id="${r.id}" ${on ? 'checked' : ''}><span></span>Ajouter ces ingrédients à mes courses</label>
          <h3>Matériel</h3>
          <ul class="tools">${r.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </section>
        <section class="steps" id="etapes">
          <h2>Étapes</h2>
          <ol>${r.steps.map((st, i) => { const d = doneSteps.includes(i); const used = stepIngredients(r, st); return `<li class="${d ? 'done' : ''}">
            <button class="step-check" data-act="step" data-id="${r.id}" data-i="${i}" aria-pressed="${d}" aria-label="Étape ${i + 1} ${d ? 'faite' : 'à faire'}">${d ? IC.check : `<span>${i + 1}</span>`}</button>
            <div><span class="step-act">${action(st.a, r.look, st.liquid)}<em>${ACTION_LABEL[st.a] || ''}</em></span><p>${esc(st.t)}</p>
            ${used.length ? `<p class="uses">${used.map((ing) => { const q = qtyFor(ing, r); return `<span class="${ing.main ? 'main' : ''}">${fmtQty(ing, q)} ${esc(labelOf(ing, q))}</span>`; }).join('')}</p>` : ''}
            ${st.cue ? `<p class="cue">${IC.eye}<span><b>Repère</b> ${esc(st.cue)}</span></p>` : ''}
            ${st.timer ? `<button class="timer-btn" data-act="timer" data-id="${r.id}" data-i="${i}">${IC.clock}Minuteur ${time(st.timer)}</button>` : ''}</div></li>`; }).join('')}</ol>
        </section>
      </div>

      <section class="videos" id="videos">
        <h2>Vidéos</h2>
        ${ownVideo(r)}
        <h3>Des cuisiniers et des fromagers en vidéo</h3>
        <ul class="yt-list">${r.videos.map(ytCard).join('')}</ul>
      </section>

      <section class="tips" id="astuces">
        <aside class="slate"><h3>Le conseil du fromager</h3><p>${esc(r.tip)}</p></aside>
        <div class="tip-cards">
          <div class="tip-card warn">${IC.warn}<div><h3>Erreurs à éviter</h3><ul>${r.oops.map((o) => `<li>${esc(o)}</li>`).join('')}</ul></div></div>
          <div class="tip-card">${IC.box}<div><h3>Conservation</h3><p>${esc(r.keep)}</p></div></div>
          <div class="tip-card">${IC.board}<div><h3>Dressage</h3><p>${esc(r.serve)}</p></div></div>
        </div>
      </section>

      <nav class="r-pager" aria-label="Autres bouchées">
        <a href="#r-${prev.id}" style="${tint(cheeseById[prev.cheese])}"><span class="mini-pic">${dish(prev.illus, prev.title)}</span><span><small>Précédente</small>${esc(NICK[prev.id])}</span></a>
        <a href="#r-${next.id}" class="nx" style="${tint(cheeseById[next.cheese])}"><span><small>Suivante</small>${esc(NICK[next.id])}</span><span class="mini-pic">${dish(next.illus, next.title)}</span></a>
      </nav>
    </div>
  </article>`;
}
function ownVideo(r) {
  return `<figure class="own-vid"><video controls playsinline preload="none" poster="videos/${r.id}.jpg" src="videos/${r.id}.mp4" aria-label="Vidéo animée : ${esc(r.title)}"></video>
    <figcaption><b>La recette en vidéo animée</b> · la coupe du fromage et les ${r.steps.length} étapes, avec les quantités pour 12 pièces. Sans le son.</figcaption></figure>`;
}
function ytCard(v) {
  const href = `https://www.youtube.com/watch?v=${v.id}`;
  const info = `<div class="yt-info"><b>${esc(v.title)}</b><small>${esc(v.author)}${v.near ? ` · ${esc(v.near)}` : ''}</small><a href="${href}" target="_blank" rel="noopener">${IC.ext}Ouvrir dans YouTube</a></div>`;
  if (EMBED) return `<li class="yt"><div class="yt-frame"><button class="yt-thumb" data-act="yt" data-id="${v.id}" data-title="${esc(v.title)}" aria-label="Lire la vidéo « ${esc(v.title)} »"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy"><span class="yt-play">${IC.play}</span></button></div>${info}</li>`;
  return `<li class="yt"><a class="yt-frame yt-thumb nothumb" href="${href}" target="_blank" rel="noopener" aria-label="Voir « ${esc(v.title)} » sur YouTube"><span class="yt-play">${IC.play}</span></a>${info}</li>`;
}

// ───── Onglet Courses ─────
function viewPanier() {
  const lines = computeCart();
  const t = cartTotals(lines);
  const pct = t.count ? Math.round((t.done / t.count) * 100) : 0;
  const seg = (id, label) => `<button class="${S.cartView === id ? 'on' : ''}" data-act="cartview" data-v="${id}" aria-pressed="${S.cartView === id}">${label}</button>`;
  const cheeseLines = TASTING.map((id) => { const keys = Object.keys(PRODUCTS).filter((k) => PRODUCTS[k].cheese === id && k !== 'fourme'); return { c: cheeseById[id], ls: lines.filter((l) => keys.includes(l.key)) }; });
  return `<section class="wrap block">
    <div class="page-head"><h1>Courses</h1><p>${S.sel.length} bouchées × ${S.guests} invités = <b>${pieces()} pièces</b>, dont <b>${cheesePerGuest() * S.guests >= 1000 ? `${nf.format((cheesePerGuest() * S.guests) / 1000)} kg` : `${cheesePerGuest() * S.guests} g`}</b> de fromage. Les quantités sont arrondies au conditionnement du magasin.</p></div>
    <div class="cheese-sum">${cheeseLines.map(({ c, ls }) => `<a href="#f-${c.id}" style="${tint(c)}"><span class="cs-name">${esc(cheeseLabel(c).replace('Mimolette extra-vieille', 'Mimolette'))}</span><span class="cs-q">${ls.length ? ls.map((l) => esc(l.qty)).join(' + ') : '—'}</span></a>`).join('')}</div>
    <div class="store">
      <div class="store-id">${IC.pin}<div><b>${esc(STORE.name)}</b><span>${esc(STORE.address)}</span></div></div>
      <div class="total"><span>Total estimé</span><b>${eur.format(t.total)}</b><small>soit ${eur.format(t.perHead)} par invité</small></div>
    </div>
    <div class="ring-row">
      <svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" class="ring-bg"/><circle cx="22" cy="22" r="18" class="ring-fg${pct ? '' : ' zero'}" style="stroke-dasharray:${(pct * 1.131).toFixed(1)} 113.1"/></svg>
      <p><b>${t.done ? `${t.done} sur ${t.count}` : t.count}</b> ${t.done ? 'articles dans le chariot' : 'articles à prendre'}<small>${t.done === t.count && t.count ? 'Tout est dans le chariot.' : 'Coche au fur et à mesure dans le magasin.'}</small></p>
    </div>
    <label class="switch inline"><input type="checkbox" data-act="nosheep" ${S.noSheep ? 'checked' : ''}><span></span>Sans brebis : Fourme d’Ambert à la place du Roquefort</label>
    <div class="seg" role="group" aria-label="Présentation de la liste">${seg('rayon', 'Par rayon')}${seg('bouchee', 'Par fromage et bouchée')}</div>
    <div class="cart-tools">
      <button class="btn small" data-act="copy">${IC.copy}Copier la liste</button>
      <button class="btn small ghost" data-act="uncheck" ${t.done ? '' : 'disabled'}>Tout décocher</button>
      <a class="btn small ghost" href="#superu">${IC.plus}Ajouter un fromage</a>
    </div>
    <textarea id="copy-area" class="copy-area" readonly hidden aria-label="Liste de courses"></textarea>
    ${S.cartView === 'bouchee' ? cartByRecipe() : cartByAisle(lines)}
  </section>`;
}
function cartByAisle(lines) {
  const tools = [...new Set(RECIPES.filter((r) => S.sel.includes(r.id)).flatMap((r) => r.tools))].sort((a, b) => a.localeCompare(b, 'fr'));
  const groups = AISLES.map((a) => ({ ...a, lines: lines.filter((l) => l.aisle === a.id).sort((x, y) => x.name.localeCompare(y.name, 'fr')) })).filter((g) => g.lines.length);
  return `${groups.map((g) => `<section class="aisle rv${g.id === 'placard' ? ' pantry' : ''}${g.id === 'coupe' || g.id === 'ls' ? ' star' : ''}">
      <h2>${esc(g.name)}<span>${g.lines.filter((l) => S.got[l.key]).length}/${g.lines.length}</span></h2>
      ${g.hint ? `<p class="hint">${esc(g.hint)}</p>` : ''}
      <ul class="lines">${g.lines.map(cartLine).join('')}</ul>
    </section>`).join('')}
    <section class="aisle pantry rv"><h2>Matériel à sortir</h2><p class="hint">Rien à acheter, mais à avoir sous la main.</p><ul class="tools cols">${tools.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
}
function cartLine(l) {
  const got = !!S.got[l.key];
  const uses = l.uses.map((id) => NICK[id]).join(', ');
  const P = l.P;
  const c = P?.cheese ? cheeseById[P.cheese] : null;
  const link = l.extra ? l.url || `https://www.coursesu.com/recherche?q=${encodeURIComponent(l.name)}` : P && !P.pantry ? productLink(P) : '';
  return `<li class="line${got ? ' got' : ''}${c ? ' is-cheese' : ''}" ${c ? `style="${tint(c)}"` : ''}>
    <label><input type="checkbox" data-act="got" data-k="${esc(l.key)}" ${got ? 'checked' : ''}><span class="box">${IC.check}</span>
      <span class="l-main"><b>${esc(l.name)}</b>${l.qty ? `<span class="l-qty">${esc(l.qty)}</span>` : ''}
      ${P?.ref ? `<small class="ref">${esc(P.ref)}</small>` : ''}
      ${l.need || uses ? `<small>${[l.need, uses].filter(Boolean).map(esc).join(' · ')}</small>` : ''}
      ${P?.alt ? `<small class="alt">${esc(P.alt)}</small>` : ''}</span></label>
    <span class="l-side">
      ${l.extra ? `<span class="l-price">${esc(l.priceText)}</span><button class="icon-btn small" data-act="extra" data-n="${esc(l.name)}" data-d="-1" aria-label="Retirer ${esc(l.name)}">${IC.minus}</button>` : l.price ? `<span class="l-price">${eur.format(l.price)}</span>` : ''}
      ${link ? `<a class="icon-btn small" href="${link}" target="_blank" rel="noopener" aria-label="${P?.url ? 'Voir la fiche' : 'Chercher'} ${esc(l.name)} sur Courses U">${IC.ext}</a>` : ''}
    </span>
  </li>`;
}
function cartByRecipe() {
  const groups = TASTING.map((id) => ({ c: cheeseById[id], rs: recipesOf(id).filter((r) => S.sel.includes(r.id)) })).filter((g) => g.rs.length);
  if (!groups.length) return '<p class="empty">Aucune bouchée dans tes courses. Active-les dans l’onglet Fromages.</p>';
  return `<p class="hint-top">Fromage par fromage, ce qu’il faut pour chaque bouchée, pour ${S.guests} invités. Cocher un produit ici le coche partout.</p>
  ${groups.map(({ c, rs }) => `<section class="byc rv" style="${tint(c)}"><h2>${esc(cheeseLabel(c))}</h2><div class="byrec">${rs.map((r) => {
    const ings = [...r.ingredients.filter((i) => i.p)].sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0));
    const buy = ings.filter((i) => !PRODUCTS[i.p].pantry);
    const got = buy.filter((i) => S.got[i.p]).length;
    const cost = recipeCost(r);
    return `<article class="br${got === buy.length && buy.length ? ' full' : ''}">
      <header><a class="br-pic" href="#r-${r.id}">${dish(r.illus, r.title)}</a><div><h3>${esc(NICK[r.id])}</h3><p>${made(r)} pièces · ${r.cheeseG} g de fromage chacune · ≈ ${eur.format(cost)}</p></div><span class="br-count">${got}/${buy.length}</span></header>
      <ul>${ings.map((ing) => {
        const P = prod(ing.p), q = qtyFor(ing, r), on = !!S.got[ing.p];
        return `<li class="${on ? 'got' : ''}${P.pantry ? ' pan' : ''}${ing.main ? ' main' : ''}"><label><input type="checkbox" data-act="got" data-k="${ing.p}" ${on ? 'checked' : ''}><span class="box">${IC.check}</span><span><b>${fmtQty(ing, q)}</b> ${esc(labelOf(ing, q))}${P.pantry ? ' <em>placard</em>' : ''}<small>${esc(P.ref || P.name)}</small></span></label>${P.pantry ? '' : `<a class="icon-btn small" href="${productLink(P)}" target="_blank" rel="noopener" aria-label="${esc(P.name)} sur Courses U">${IC.ext}</a>`}</li>`;
      }).join('')}</ul>
    </article>`;
  }).join('')}</div></section>`).join('')}`;
}
function listText() {
  const lines = computeCart();
  const t = cartTotals(lines);
  let out = `Plateau Givré · courses pour ${S.guests} invités\n${STORE.name}\n`;
  if (S.cartView === 'bouchee') {
    for (const id of TASTING) {
      const rs = recipesOf(id).filter((x) => S.sel.includes(x.id));
      if (!rs.length) continue;
      out += `\n${cheeseLabel(cheeseById[id]).toUpperCase()}\n`;
      for (const r of rs) {
        out += `· ${NICK[r.id]} (${made(r)} pièces)\n`;
        for (const ing of r.ingredients.filter((i) => i.p)) { const q = qtyFor(ing, r); out += `  ${S.got[ing.p] ? '☑' : '☐'} ${fmtQty(ing, q)} ${labelOf(ing, q)}\n`; }
      }
    }
  } else {
    for (const a of AISLES) {
      const ls = lines.filter((l) => l.aisle === a.id).sort((x, y) => x.name.localeCompare(y.name, 'fr'));
      if (!ls.length) continue;
      out += `\n${a.name.toUpperCase()}\n`;
      for (const l of ls) out += `${S.got[l.key] ? '☑' : '☐'} ${l.name}${l.qty ? ` : ${l.qty}` : ''}${l.P?.ref ? ` (${l.P.ref})` : ''}\n`;
    }
  }
  return `${out}\nTotal estimé : ${eur.format(t.total)}`;
}

// ───── Onglet Super U ─────
function viewSuperU() {
  const q = S.q.trim().toLowerCase();
  const fam = S.fam;
  const match = (c) => (fam === 'all' || (fam === 'mine' ? c.tag === 'choix' || c.tag === 'alt' : fam === 'local' ? c.tag === 'local' : fam === 'vache' ? c.m === 'vache' : c.f === fam)) && (!q || `${c.n} ${c.b} ${c.f} ${c.m}`.toLowerCase().includes(q));
  const list = CATALOG.filter(match);
  const chip = (id, label) => `<button class="fchip${fam === id ? ' on' : ''}" data-act="fam" data-v="${esc(id)}" aria-pressed="${fam === id}">${esc(label)}</button>`;
  return `<section class="wrap block">
    <div class="page-head"><h1>Super U</h1><p>Les fromages de la gamme Super U, pour trouver les tiens ou compléter le plateau.</p></div>
    <div class="store big">
      <div class="store-id">${IC.pin}<div><b>${esc(STORE.name)}</b><span>${esc(STORE.address)}</span><span class="tel">Tél. <span class="sel">${esc(STORE.phone)}</span> <button class="link" data-act="copytel">Copier</button></span></div></div>
      <p class="muted">Les horaires changent souvent les 24 et 31 décembre : vérifie-les sur la page du magasin avant d’y aller. Pour le comté à la coupe, passe le 22 ou le 23.</p>
      <div class="cart-tools">
        <a class="btn small" href="${STORE.page}" target="_blank" rel="noopener">${IC.clock}Horaires et infos du magasin</a>
        <a class="btn small ghost" href="${STORE.coursesU}" target="_blank" rel="noopener">${IC.ext}Rayon fromages sur Courses U</a>
      </div>
    </div>
    <label class="search"><span class="sr">Chercher un fromage</span><input id="cat-q" type="search" placeholder="Chercher : comté, mimolette, Société…" value="${esc(S.q)}" autocomplete="off"></label>
    <div class="filters" role="group" aria-label="Familles">${chip('all', 'Tous')}${chip('mine', 'Mes 5 et remplaçants')}${chip('vache', 'Lait de vache seulement')}${chip('local', 'Du coin')}${FAMILIES.map((f) => chip(f, f)).join('')}</div>
    <p class="count">${list.length} fromage${list.length > 1 ? 's' : ''}</p>
    <ul class="catalog">${list.map(catalogRow).join('') || '<li class="empty">Aucun fromage ne correspond. Essaie un autre mot.</li>'}</ul>
    <p class="muted small">Gamme habituelle d’un Super U (libre-service et rayon coupe). Les fiches marquées « Fiche Courses U » renvoient au produit exact ; les autres lancent une recherche. La présence de chaque fromage dépend du magasin et de la saison ; les prix sont indicatifs.</p>
  </section>`;
}
function catalogRow(c) {
  const n = S.extras[c.n] || 0;
  const ch = c.for ? cheeseById[c.for] : null;
  const tag = c.tag === 'choix' ? `<span class="pill choix" style="${tint(ch)}">Ton choix · ${esc(ch.name)}</span>` : c.tag === 'alt' ? `<span class="pill alt">Remplaçant : ${esc(ch.name)}</span>` : c.tag === 'local' ? '<span class="pill local">Du coin</span>' : '';
  const link = c.url || `https://www.coursesu.com/recherche?q=${encodeURIComponent(c.n)}`;
  const milkWarn = c.m.includes('chèvre') ? '<span class="pill warnp">Lait de chèvre</span>' : '';
  return `<li class="cat">
    <div class="cat-main"><b>${esc(c.n)}</b>${c.aop ? '<span class="aop">AOP</span>' : ''}${tag}${milkWarn}${c.url ? '<span class="pill ref">Fiche Courses U</span>' : ''}
      <small>${esc(c.b)}</small>
      <span class="cat-meta"><span>${esc(c.f)}</span><span>lait de ${esc(c.m)}</span><span>${esc(c.s)}</span></span></div>
    <div class="cat-side"><span class="l-price">${esc(c.p)}</span>
      <div class="cat-btns"><a class="icon-btn small" href="${link}" target="_blank" rel="noopener" aria-label="${esc(c.n)} sur Courses U">${IC.ext}</a>
      ${n ? `<span class="stepper tiny"><button data-act="extra" data-n="${esc(c.n)}" data-d="-1" aria-label="Retirer">${IC.minus}</button><b>${n}</b><button data-act="extra" data-n="${esc(c.n)}" data-d="1" aria-label="Ajouter">${IC.plus}</button></span>` : `<button class="btn small" data-act="extra" data-n="${esc(c.n)}" data-d="1">${IC.plus}Courses</button>`}</div></div>
  </li>`;
}

// ───── Minuteurs ─────
const timers = [];
let audioCtx = null;
function startTimer(r, i) {
  const st = r.steps[i];
  const id = `${r.id}:${i}`;
  if (timers.some((t) => t.id === id)) return toast('Ce minuteur tourne déjà.');
  try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume?.(); } catch { /* son indisponible */ }
  timers.push({ id, label: `${NICK[r.id]} · étape ${i + 1}`, end: Date.now() + st.timer * 60000, total: st.timer * 60000 });
  toast(`Minuteur lancé : ${st.timer} min`);
  renderTimers();
}
function beep() {
  try {
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime;
    for (let k = 0; k < 3; k++) {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
      g.gain.setValueAtTime(0.0001, t0 + k * 0.35); g.gain.exponentialRampToValueAtTime(0.3, t0 + k * 0.35 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + k * 0.35 + 0.28);
      o.start(t0 + k * 0.35); o.stop(t0 + k * 0.35 + 0.3);
    }
  } catch { /* son indisponible */ }
  try { navigator.vibrate?.([200, 100, 200]); } catch { /* vibration indisponible */ }
}
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function renderTimers() {
  const box = $('#timers');
  if (!timers.length) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.innerHTML = timers.map((t) => { const left = t.end - Date.now(); const p = Math.max(0, Math.min(1, 1 - left / t.total)); return `<div class="tmr${left <= 0 ? ' rang' : ''}" style="--p:${p.toFixed(3)}">${IC.clock}<span><b>${left <= 0 ? 'Terminé' : mmss(left)}</b><small>${esc(t.label)}</small></span><button class="icon-btn small" data-act="tstop" data-t="${esc(t.id)}" aria-label="Arrêter le minuteur">${IC.close}</button></div>`; }).join('');
}
setInterval(() => {
  if (!timers.length) return;
  for (const t of timers) if (!t.rang && t.end <= Date.now()) { t.rang = true; beep(); toast(`Minuteur terminé : ${t.label}`); }
  renderTimers();
}, 1000);

// ───── Mode pas à pas animé ─────
const P = { r: null, i: 0, playing: false, t0: 0, elapsed: 0, raf: 0, voice: false, lock: null };
const player = $('#player');
const stepDur = (st) => Math.min(16000, Math.max(6500, 3500 + st.t.length * 48));
function openPlayer(id) {
  P.r = recipeById[id]; P.i = 0; P.elapsed = 0; P.playing = true; P.t0 = performance.now();
  player.hidden = false;
  document.body.classList.add('noscroll');
  try { navigator.wakeLock?.request('screen').then((l) => { P.lock = l; }).catch(() => {}); } catch { /* écran : pas de verrou */ }
  drawPlayer(); tick(); speak();
  $('.pl-close', player)?.focus();
}
function closePlayer() {
  P.playing = false; cancelAnimationFrame(P.raf);
  try { speechSynthesis?.cancel(); } catch { /* voix indisponible */ }
  try { P.lock?.release(); } catch { /* rien */ }
  P.lock = null;
  player.hidden = true;
  document.body.classList.remove('noscroll');
}
function drawPlayer(dir = 0) {
  const r = P.r, st = r.steps[P.i];
  const last = P.i === r.steps.length - 1;
  const used = stepIngredients(r, st);
  player.innerHTML = `<div class="pl" style="${tint(cheeseById[r.cheese])}" role="dialog" aria-modal="true" aria-label="Pas à pas : ${esc(r.title)}">
    <div class="pl-top">
      <button class="icon-btn pl-close" data-act="pclose" aria-label="Fermer">${IC.close}</button>
      <div class="pl-title"><small>${esc(cheeseLabel(cheeseById[r.cheese]))}</small>${esc(NICK[r.id])}</div>
      <button class="icon-btn" data-act="pvoice" aria-pressed="${P.voice}" aria-label="${P.voice ? 'Couper la voix' : 'Lire les étapes à voix haute'}">${P.voice ? IC.voice : IC.mute}</button>
    </div>
    <div class="pl-bars">${r.steps.map((_, k) => `<span class="${k < P.i ? 'full' : ''}"><i style="width:${k < P.i ? 100 : 0}%"></i></span>`).join('')}</div>
    <div class="pl-stage${dir > 0 ? ' from-r' : dir < 0 ? ' from-l' : ''}" data-act="ptoggle">${action(st.a, r.look, st.liquid)}<span class="pl-act">${ACTION_LABEL[st.a] || ''}</span><span class="pl-big">${P.i + 1}</span></div>
    <div class="pl-text">
      <span class="pl-num">Étape ${P.i + 1} sur ${r.steps.length}</span>
      <p>${esc(st.t)}</p>
      ${used.length ? `<p class="uses">${used.map((ing) => { const q = qtyFor(ing, r); return `<span>${fmtQty(ing, q)} ${esc(labelOf(ing, q))}</span>`; }).join('')}</p>` : ''}
      ${st.cue ? `<p class="cue">${IC.eye}<span><b>Repère</b> ${esc(st.cue)}</span></p>` : ''}
      ${st.timer ? `<button class="timer-btn big" data-act="timer" data-id="${r.id}" data-i="${P.i}">${IC.clock}Lancer le minuteur de ${time(st.timer)}</button>` : ''}
      ${last ? `<p class="pl-end">Le conseil du fromager : ${esc(r.tip)}</p>` : ''}
    </div>
    <div class="pl-ctrl">
      <button class="icon-btn big" data-act="pprev" aria-label="Étape précédente" ${P.i ? '' : 'disabled'}>${IC.prev}</button>
      <button class="play" data-act="ptoggle" aria-label="${P.playing ? 'Pause' : 'Lecture'}">${P.playing ? IC.pause : IC.play}</button>
      <button class="icon-btn big" data-act="pnext" aria-label="Étape suivante" ${last ? 'disabled' : ''}>${IC.next}</button>
    </div>
  </div>`;
}
function tick() {
  cancelAnimationFrame(P.raf);
  const loop = (now) => {
    if (!P.playing || player.hidden) return;
    const st = P.r.steps[P.i];
    const pct = Math.min(100, ((P.elapsed + (now - P.t0)) / stepDur(st)) * 100);
    const bar = player.querySelectorAll('.pl-bars i')[P.i];
    if (bar) bar.style.width = `${pct}%`;
    if (pct >= 100) {
      if (P.i < P.r.steps.length - 1) { goStep(P.i + 1); return; }
      P.playing = false; P.elapsed = 0; drawPlayer(); return;
    }
    P.raf = requestAnimationFrame(loop);
  };
  P.raf = requestAnimationFrame(loop);
}
function goStep(i) {
  const n = Math.max(0, Math.min(P.r.steps.length - 1, i));
  if (n === P.i && i !== P.i) return;
  const dir = Math.sign(n - P.i);
  P.i = n; P.elapsed = 0; P.t0 = performance.now();
  try { navigator.vibrate?.(8); } catch { /* rien */ }
  drawPlayer(dir); speak();
  if (P.playing) tick();
}
function togglePlay() {
  if (P.playing) { P.elapsed += performance.now() - P.t0; P.playing = false; cancelAnimationFrame(P.raf); try { speechSynthesis?.pause(); } catch { /* rien */ } }
  else { P.playing = true; P.t0 = performance.now(); tick(); try { speechSynthesis?.resume(); } catch { /* rien */ } }
  drawPlayer();
  const bar = player.querySelectorAll('.pl-bars i')[P.i];
  if (bar) bar.style.width = `${Math.min(100, (P.elapsed / stepDur(P.r.steps[P.i])) * 100)}%`;
}
function speak() {
  try {
    speechSynthesis?.cancel();
    if (!P.voice) return;
    const u = new SpeechSynthesisUtterance(`Étape ${P.i + 1}. ${P.r.steps[P.i].t}`);
    u.lang = 'fr-FR'; u.rate = 1;
    const v = speechSynthesis.getVoices().find((x) => x.lang?.startsWith('fr'));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch { /* voix indisponible */ }
}
// Balayer l'écran pour changer d'étape.
let touchX = null;
player.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
player.addEventListener('touchend', (e) => {
  if (touchX == null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  touchX = null;
  if (Math.abs(dx) > 60) goStep(P.i + (dx < 0 ? 1 : -1));
});

// ───── Petits plus ─────
let toastT = 0;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.hidden = true; }, 2600);
}
function celebrate(msg) {
  if (reduced) return toast(msg);
  const box = document.createElement('div');
  box.className = 'party';
  box.setAttribute('role', 'status');
  let s = '';
  const colors = ['#E8445E', '#F2D98F', '#FFFFFF', '#74C29A', '#E9C36A'];
  for (let i = 0; i < 48; i++) {
    const x = (i * 37) % 100, d = 1.6 + ((i * 7) % 10) / 10, dl = ((i * 13) % 10) / 20, c = colors[i % colors.length], r = (i * 47) % 360;
    s += `<i style="left:${x}%;background:${c};animation-duration:${d}s;animation-delay:${dl}s;--r:${r}deg"></i>`;
  }
  box.innerHTML = `${s}<p>${esc(msg)}</p>`;
  document.body.appendChild(box);
  try { navigator.vibrate?.([30, 40, 30]); } catch { /* rien */ }
  setTimeout(() => box.remove(), 3200);
}
// Aide à l'installation sur l'écran d'accueil de l'iPhone (Safari seulement).
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
function renderInstall() {
  const el = $('#install');
  const show = EMBED && isIOS && !standalone && !S.hideInstall && route().tab === 'plateau' && !route().recipe;
  el.hidden = !show;
  if (show) el.innerHTML = `<div class="inst-ic"><img src="icon-192.png" alt="" width="40" height="40"></div><p><b>Installe Plateau Givré</b><span>Touche ${IC.share} Partager dans Safari, puis « Sur l’écran d’accueil ». Ça marche aussi hors connexion.</span></p><button class="icon-btn small" data-act="hideinstall" aria-label="Masquer">${IC.close}</button>`;
}
function splash() {
  let seen = false;
  try { seen = sessionStorage.getItem('pg-splash') === '1'; sessionStorage.setItem('pg-splash', '1'); } catch { /* rien */ }
  if (seen || reduced) return;
  const el = document.createElement('div');
  el.className = 'splash';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `${snowLayer(30)}<div class="splash-in"><img src="icon.svg" alt="" width="92" height="92"><h1><span>Plateau</span> <span>Givré</span></h1><p>Le plateau de fromages en 15 bouchées</p></div>`;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('out'), 1500);
  setTimeout(() => el.remove(), 2200);
  el.addEventListener('click', () => el.classList.add('out'));
}

// ───── Événements ─────
function setGuests(d) {
  const before = S.guests;
  S.guests = Math.max(MIN_G, Math.min(MAX_G, S.guests + d));
  if (S.guests === before) return;
  save(); rerender();
  const n = $('#guests-n');
  n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump');
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'INPUT') return;
  const a = el.dataset.act;
  if (a === 'guests') setGuests(+el.dataset.d);
  else if (a === 'fam') { S.fam = el.dataset.v; save(); rerender(); }
  else if (a === 'cartview') { S.cartView = el.dataset.v; save(); rerender(); }
  else if (a === 'step') {
    const id = el.dataset.id, i = +el.dataset.i, arr = S.steps[id] || [];
    S.steps[id] = arr.includes(i) ? arr.filter((x) => x !== i) : [...arr, i];
    save(); rerender();
    if (S.steps[id].length === recipeById[id].steps.length && !arr.includes(i)) celebrate(`${NICK[id]} : terminé !`);
  } else if (a === 'timer') startTimer(recipeById[el.dataset.id], +el.dataset.i);
  else if (a === 'tstop') { const k = timers.findIndex((t) => t.id === el.dataset.t); if (k >= 0) timers.splice(k, 1); renderTimers(); }
  else if (a === 'play') openPlayer(el.dataset.id);
  else if (a === 'pclose') closePlayer();
  else if (a === 'pnext') goStep(P.i + 1);
  else if (a === 'pprev') goStep(P.i - 1);
  else if (a === 'ptoggle') togglePlay();
  else if (a === 'pvoice') { P.voice = !P.voice; drawPlayer(); speak(); }
  else if (a === 'jump') { $(`#${el.dataset.to}`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }
  else if (a === 'yt') {
    const frame = el.closest('.yt-frame');
    frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(el.dataset.id)}?autoplay=1&playsinline=1&rel=0" title="${esc(el.dataset.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  } else if (a === 'extra') {
    const n = el.dataset.n, v = Math.max(0, (S.extras[n] || 0) + +el.dataset.d);
    if (v) S.extras[n] = v; else delete S.extras[n];
    save(); rerender();
    if (+el.dataset.d > 0 && v === 1) toast(`${n} ajouté aux courses`);
  } else if (a === 'uncheck') { S.got = {}; save(); rerender(); }
  else if (a === 'copy') copyText(listText(), 'Liste copiée : colle-la dans tes notes ou un message.');
  else if (a === 'copytel') copyText(STORE.phone, 'Numéro copié');
  else if (a === 'hideinstall') { S.hideInstall = true; save(); renderInstall(); }
  else if (a === 'reel') { const reel = $('#reel'); reel?.scrollBy({ left: +el.dataset.dir * reel.clientWidth * 0.8, behavior: 'smooth' }); }
});
async function copyText(text, ok) {
  try { await navigator.clipboard.writeText(text); toast(ok); }
  catch {
    const ta = $('#copy-area');
    if (ta) { ta.hidden = false; ta.value = text; ta.focus(); ta.select(); toast('Copie bloquée : la liste est sélectionnée, copie-la à la main.'); }
    else toast(text);
  }
}
document.addEventListener('change', (e) => {
  const el = e.target;
  const a = el.dataset?.act;
  if (a === 'nosheep') { S.noSheep = el.checked; save(); rerender(); toast(S.noSheep ? 'Fourme d’Ambert à la place du Roquefort, partout.' : 'Retour au Roquefort.'); return; }
  if (a === 'sel') {
    const id = el.dataset.id;
    S.sel = el.checked ? [...new Set([...S.sel, id])] : S.sel.filter((x) => x !== id);
    save(); rerender();
  } else if (a === 'got') {
    const before = cartTotals();
    if (el.checked) S.got[el.dataset.k] = true; else delete S.got[el.dataset.k];
    save(); rerender();
    const after = cartTotals();
    if (el.checked && after.count && after.done === after.count && before.done < before.count) celebrate('Chariot complet, direction la caisse !');
  }
});
let qT = 0;
document.addEventListener('input', (e) => {
  if (e.target.id !== 'cat-q') return;
  S.q = e.target.value;
  clearTimeout(qT);
  qT = setTimeout(() => {
    const pos = e.target.selectionStart;
    save(); rerender();
    const inp = $('#cat-q');
    if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch { /* rien */ } }
  }, 180);
});
document.addEventListener('keydown', (e) => {
  if (!player.hidden) {
    if (e.key === 'Escape') closePlayer();
    else if (e.key === 'ArrowRight') goStep(P.i + 1);
    else if (e.key === 'ArrowLeft') goStep(P.i - 1);
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); togglePlay(); }
    return;
  }
  if (e.target.id === 'reel' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    e.preventDefault();
    e.target.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * e.target.clientWidth * 0.8, behavior: 'smooth' });
  }
});
window.addEventListener('hashchange', () => { if (!player.hidden) closePlayer(); render(); });

splash();
render();

// Hors ligne quand l'appli est installée (sans effet dans un aperçu qui n'autorise pas les service workers).
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
