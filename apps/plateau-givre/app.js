import { STORE, AISLES, PRODUCTS, CHEESES, TASTING, RECIPES, PLANNING, FAMILIES, CATALOG } from './data.js';
import { dish, action, ACTION_LABEL } from './illus.js';

// ───── Outils ─────
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const eur0 = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const KEY = 'plateau-givre-v1';
const MIN_G = 2, MAX_G = 40;

const cheeseById = Object.fromEntries(CHEESES.map((c) => [c.id, c]));
const recipeById = Object.fromEntries(RECIPES.map((r) => [r.id, r]));
const NICK = {
  'comte-etoiles': 'Étoiles sablées', 'comte-gougeres': 'Couronne de gougères', 'comte-coupelles': 'Coupelles de comté',
  'truffe-papillotes': 'Papillotes truffées', 'truffe-trompe-oeil': 'Truffes en trompe-l’œil', 'truffe-cappuccino': 'Cappuccino de champignons',
  'montdor-boite': 'Mont d’Or rôti', 'montdor-brick': 'Croustillants de brick', 'montdor-pain-epices': 'Bouchées pain d’épices',
  'roquefort-tatins': 'Tatins poire-Roquefort', 'roquefort-endives': 'Étoile d’endives', 'roquefort-cheesecakes': 'Mini-cheesecakes',
  'chevre-bonhommes': 'Bonshommes de neige', 'chevre-medaillons': 'Médaillons de chèvre', 'chevre-verrines': 'Verrines betterave',
};
const TEMP = { chaud: 'Chaud', 'tiède': 'Tiède', froid: 'Froid', ambiant: 'Ambiant' };
const LEVEL = ['', 'Facile', 'Moyen', 'Délicat'];

const fresh = () => ({ guests: 8, sel: RECIPES.map((r) => r.id), got: {}, extras: {}, steps: {}, filter: 'all', fam: 'all', q: '' });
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
const labelOf = (ing, q) => (q > 1 && ing.pl ? ing.pl : ing.label);

// ───── Panier ─────
function computeCart() {
  const map = new Map();
  for (const r of RECIPES) {
    if (!S.sel.includes(r.id)) continue;
    for (const ing of r.ingredients) {
      if (!ing.p) continue;
      const P = PRODUCTS[ing.p];
      const q = qtyFor(ing, r);
      let line = map.get(ing.p);
      if (!line) map.set(ing.p, (line = { key: ing.p, P, aisle: P.aisle, amt: 0, uses: [], loose: false }));
      if (!line.uses.includes(r.id)) line.uses.push(r.id);
      const u = unitOf(ing);
      if (ing.g) line.amt += q * ing.g;
      else if (u === P.unit || u === '') line.amt += q;
      else line.loose = true;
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
    lines.push({ key: `x:${name}`, name, aisle: 'extra', extra: true, n, qty: `${n} × ${c.s === 'Coupe' ? 'part d’environ 200 g' : 'pièce ou portion'}`, priceText: c.p, price: 0, uses: [] });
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
const IC = {
  board: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4M12 12L4.6 16.8"/></svg>',
  book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3Z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/></svg>',
  basket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18l-2 11H5Z"/><path d="M8 9l4-6 4 6M9 13v4M15 13v4"/></svg>',
  shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11Z"/><path d="M5 13v7h14v-7M10 20v-4h4v4"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7Z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>',
  voice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10Z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
  video: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M10 9.5v5l4.5-2.5Z" fill="currentColor"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
  ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1.5 1.5 2 2 2 0-2.5-.5-4.5 1-7Z"/></svg>',
  flake: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/></svg>',
  wine: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8l-.5 6a3.5 3.5 0 0 1-7 0Z"/><path d="M12 12.5V20M8.5 20h7"/></svg>',
};
const tempIcon = (t) => (t === 'chaud' || t === 'tiède' ? IC.flame : IC.flake);

// ───── Navigation ─────
const TABS = [
  { id: 'plateau', label: 'Plateau', icon: IC.board },
  { id: 'recettes', label: 'Recettes', icon: IC.book },
  { id: 'panier', label: 'Courses', icon: IC.basket },
  { id: 'superu', label: 'Super U', icon: IC.shop },
];
function route() {
  const h = location.hash.replace('#', '');
  if (h.startsWith('r-') && recipeById[h.slice(2)]) return { tab: 'recettes', recipe: h.slice(2) };
  if (TABS.some((t) => t.id === h)) return { tab: h };
  return { tab: 'plateau' };
}
function go(hash) {
  if (location.hash === `#${hash}`) render();
  else location.hash = hash;
}

// ───── Rendu ─────
const main = $('#main');
let lastView = '';
function render() {
  const r = route();
  const view = r.recipe ? `r-${r.recipe}` : r.tab;
  const html = r.recipe ? viewRecipe(recipeById[r.recipe]) : { plateau: viewPlateau, recettes: viewRecettes, panier: viewPanier, superu: viewSuperU }[r.tab]();
  main.innerHTML = html;
  $('#tabs').innerHTML = TABS.map((t) => `<a href="#${t.id}" class="tab${t.id === r.tab ? ' on' : ''}" ${t.id === r.tab ? 'aria-current="page"' : ''}>${t.icon}<span>${t.label}</span>${t.id === 'panier' ? cartBadge() : ''}</a>`).join('');
  $('#guests-n').textContent = S.guests;
  $('#guests-l').textContent = S.guests > 1 ? 'invités' : 'invité';
  if (view !== lastView) {
    window.scrollTo(0, 0);
    main.classList.remove('enter');
    void main.offsetWidth;
    main.classList.add('enter');
  }
  lastView = view;
  renderTimers();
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

// ───── Onglet Plateau ─────
function snowLayer(n = 22) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = (i * 47) % 100, d = 7 + ((i * 13) % 9), dl = -((i * 7) % 11), sz = 2 + (i % 4);
    s += `<i style="left:${x}%;width:${sz}px;height:${sz}px;animation-duration:${d}s;animation-delay:${dl}s"></i>`;
  }
  return `<div class="snow" aria-hidden="true">${s}</div>`;
}
function viewPlateau() {
  const t = cartTotals();
  return `
  <section class="hero">
    ${snowLayer()}
    <div class="hero-in">
      <p class="eyebrow">Réveillon du 24 décembre · ton rayon : le fromage</p>
      <h1>Plateau Givré</h1>
      <p class="lede">Cinq fromages de caractère, trois bouchées de Noël pour chacun. Un plateau de fromages revisité, de la planche à l’assiette.</p>
      <dl class="stats">
        <div><dt>Fromages</dt><dd>5</dd></div>
        <div><dt>Bouchées par invité</dt><dd>${S.sel.length}</dd></div>
        <div><dt>Pièces à préparer</dt><dd>${pieces()}</dd></div>
        <div><dt>Budget estimé</dt><dd>${eur0.format(t.total)}</dd></div>
      </dl>
      <div class="hero-cta">
        <a class="btn primary" href="#panier">${IC.basket}Faire les courses</a>
        <a class="btn ghost" href="#recettes">${IC.book}Voir les recettes</a>
      </div>
    </div>
  </section>

  <section class="wrap block">
    <div class="sec-head"><h2>Les 15 bouchées</h2><p>Fais défiler, touche une bouchée pour sa recette.</p></div>
    <div class="reel" id="reel" tabindex="0" aria-label="Les 15 bouchées">
      ${RECIPES.map((r) => `<a class="reel-item" href="#r-${r.id}"><span class="reel-pic">${dish(r.illus, r.title)}</span><span class="reel-cap"><small>${esc(cheeseById[r.cheese].name)}</small>${esc(NICK[r.id])}</span></a>`).join('')}
    </div>
    <div class="reel-nav"><button class="icon-btn" data-act="reel" data-dir="-1" aria-label="Bouchées précédentes">${IC.prev}</button><button class="icon-btn" data-act="reel" data-dir="1" aria-label="Bouchées suivantes">${IC.next}</button></div>
  </section>

  <section class="wrap block">
    <div class="sec-head"><h2>Les cinq fromages</h2><p>Choisis pour se répondre : vache, chèvre, brebis ; pâte cuite, coulante, fleurie, persillée.</p></div>
    <div class="cheeses">${CHEESES.map(cheeseCard).join('')}</div>
  </section>

  <section class="wrap block split">
    <div>
      <div class="sec-head"><h2>Dresser le plateau</h2></div>
      <p>Dispose les fromages <strong>du plus doux au plus puissant</strong>, dans le sens des aiguilles d’une montre, et dis aux invités de commencer à midi. La boîte de Mont d’Or chaude trône au centre.</p>
      <ol class="tasting">${TASTING.map((id, i) => `<li><b>${i + 1}</b>${esc(cheeseById[id].name)}<span>${esc(cheeseById[id].family)}</span></li>`).join('')}</ol>
      <p class="muted">Sers les bouchées froides d’abord, puis les chaudes en deux fournées : on garde ainsi le plateau garni pendant toute la soirée.</p>
    </div>
    <figure class="diagram">${boardDiagram()}<figcaption>Vue du dessus : 1 à 5 du plus doux au plus fort.</figcaption></figure>
  </section>

  <section class="wrap block">
    <div class="sec-head"><h2>Accords vins d’Anjou</h2><p>Tout se trouve à moins de 30 km de Saint-Georges-sur-Loire.</p></div>
    <ul class="wines">${TASTING.map((id) => { const c = cheeseById[id]; return `<li>${IC.wine}<div><b>${esc(c.wine.name)}</b><span>avec le ${esc(c.name)}</span><p>${esc(c.wine.note)}</p></div></li>`; }).join('')}</ul>
  </section>

  <section class="wrap block">
    <div class="sec-head"><h2>Planning jusqu’au réveillon</h2><p>Presque tout se prépare à l’avance : le jour J, il ne reste que les cuissons minute.</p></div>
    <ol class="timeline">${PLANNING.map((p) => `<li><time>${esc(p.when)}</time><div><h3>${esc(p.title)}</h3><ul>${p.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>${p.r ? `<p class="chips">${p.r.map((id) => `<a class="chip" href="#r-${id}">${esc(NICK[id])}</a>`).join('')}</p>` : ''}</div></li>`).join('')}</ol>
  </section>

  <section class="wrap block credits">
    <h2>Crédits</h2>
    <p>Photos des fromages : Wikimedia Commons. ${CHEESES.map((c) => `<a href="${c.credit.src}" target="_blank" rel="noopener">${esc(c.name)}</a> par ${esc(c.credit.author)} (${esc(c.credit.license)})`).join(' · ')}.</p>
    <p>Les bouchées sont des illustrations dessinées pour l’appli. Prix et disponibilités sont des estimations à vérifier en magasin.</p>
  </section>`;
}
function cheeseCard(c) {
  const rs = RECIPES.filter((r) => r.cheese === c.id);
  return `<article class="cheese hue-${c.hue}">
    <div class="cheese-pic"><img src="${c.img}" alt="${esc(c.full)}" loading="lazy" width="800" height="530">
      <span class="label"><small>${c.aop ? 'AOP' : 'Fêtes'}</small>${esc(c.name)}<small>${esc(c.milk.split(',')[0])}</small></span></div>
    <div class="cheese-body">
      <h3>${esc(c.full)}</h3>
      <p class="chips"><span class="chip">${esc(c.milk)}</span><span class="chip">${esc(c.family)}</span><span class="chip">${esc(c.region)}</span></p>
      <p class="profile">${esc(c.profile)}</p>
      <p>${esc(c.why)}</p>
      <p class="buy">${IC.basket}<span>${esc(c.buy)}</span></p>
      <ul class="mini">${rs.map((r) => `<li><a href="#r-${r.id}"><span class="mini-pic">${dish(r.illus, r.title)}</span><span><b>${esc(NICK[r.id])}</b><small>${TEMP[r.temp]} · ${r.prep + r.cook} min</small></span>${IC.next}</a></li>`).join('')}</ul>
    </div>
  </article>`;
}
function boardDiagram() {
  const cx = 160, cy = 160, R = 140, r0 = 50;
  const fill = { chevre: ['#EDF0EC', '#2C3A33'], comte: ['#F2D98F', '#4A3510'], truffe: ['#3A3330', '#F4EEE6'], montdor: ['#E0BE86', '#4A2E10'], roquefort: ['#C8D6DF', '#203440'] };
  let s = `<circle cx="${cx}" cy="${cy}" r="${R + 8}" class="dg-board"/>`;
  TASTING.forEach((id, i) => {
    const a0 = ((-90 + i * 72) * Math.PI) / 180, a1 = ((-90 + (i + 1) * 72) * Math.PI) / 180, am = (a0 + a1) / 2;
    const p = (a, rr) => `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
    const [bg, fg] = fill[id];
    s += `<path d="M${p(a0, r0)}L${p(a0, R)}A${R} ${R} 0 0 1 ${p(a1, R)}L${p(a1, r0)}A${r0} ${r0} 0 0 0 ${p(a0, r0)}Z" fill="${bg}" stroke="${fg}" stroke-opacity=".25" stroke-width="1.5"/>`;
    const [lx, ly] = p(am, 96).split(' ');
    const name = cheeseById[id].name.replace('Sainte-Maure de Touraine', 'Sainte-Maure');
    s += `<text x="${lx}" y="${ly}" text-anchor="middle" fill="${fg}" font-size="13" font-weight="700">${i + 1}</text><text x="${lx}" y="${(+ly + 16).toFixed(1)}" text-anchor="middle" fill="${fg}" font-size="11">${esc(name)}</text>`;
  });
  s += `<circle cx="${cx}" cy="${cy}" r="${r0 - 6}" fill="#E5CB96" stroke="#9A6A3B" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${r0 - 14}" fill="#F7DD9A"/><text x="${cx}" y="${cy - 2}" text-anchor="middle" fill="#4A2E10" font-size="11" font-weight="700">Mont d’Or</text><text x="${cx}" y="${cy + 12}" text-anchor="middle" fill="#4A2E10" font-size="10">chaud</text>`;
  return `<svg viewBox="0 0 320 320" role="img" aria-label="Plan du plateau : cinq secteurs du plus doux au plus fort, Mont d’Or chaud au centre">${s}</svg>`;
}

// ───── Onglet Recettes ─────
function viewRecettes() {
  const f = S.filter;
  const list = RECIPES.filter((r) => f === 'all' || r.cheese === f || (f === 'chaud' && (r.temp === 'chaud' || r.temp === 'tiède')) || (f === 'froid' && (r.temp === 'froid' || r.temp === 'ambiant')));
  const chip = (id, label) => `<button class="fchip${f === id ? ' on' : ''}" data-act="filter" data-v="${id}" aria-pressed="${f === id}">${esc(label)}</button>`;
  return `<section class="wrap block">
    <div class="page-head"><h1>Recettes</h1><p>${S.sel.length} bouchées dans tes courses · quantités pour ${S.guests} invités (une pièce chacun).</p></div>
    <div class="filters" role="group" aria-label="Filtrer">${chip('all', 'Toutes')}${CHEESES.map((c) => chip(c.id, c.name)).join('')}${chip('chaud', 'Chaudes')}${chip('froid', 'Froides')}</div>
    <div class="cards">${list.map(recipeCard).join('')}</div>
  </section>`;
}
function recipeCard(r) {
  const on = S.sel.includes(r.id);
  const done = (S.steps[r.id] || []).length;
  return `<article class="card${on ? '' : ' off'}">
    <a class="card-link" href="#r-${r.id}" aria-label="${esc(r.title)}">
      <span class="card-pic">${dish(r.illus, r.title)}<span class="tag">${esc(cheeseById[r.cheese].name)}</span></span>
      <span class="card-body"><h3>${esc(r.title)}</h3><p>${esc(r.short)}</p>
        <span class="meta"><span>${IC.clock}${r.prep + r.cook} min</span><span class="t-${r.temp}">${tempIcon(r.temp)}${TEMP[r.temp]}</span><span>${LEVEL[r.level]}</span>${done ? `<span class="ok">${IC.check}${done}/${r.steps.length}</span>` : ''}</span></span>
    </a>
    <label class="switch"><input type="checkbox" data-act="sel" data-id="${r.id}" ${on ? 'checked' : ''}><span></span>Dans mes courses</label>
  </article>`;
}

function viewRecipe(r) {
  const c = cheeseById[r.cheese];
  const on = S.sel.includes(r.id);
  const doneSteps = S.steps[r.id] || [];
  const yt = `https://www.youtube.com/results?search_query=${encodeURIComponent(r.video)}`;
  const time = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` : `${m} min`);
  return `<article class="recipe">
    <div class="r-hero">${dish(r.illus, r.title)}
      <a class="back" href="#recettes">${IC.back}<span>Recettes</span></a>
    </div>
    <div class="wrap r-main">
      <p class="eyebrow">${esc(c.name)} · ${TEMP[r.temp]}</p>
      <h1>${esc(r.title)}</h1>
      <p class="lede">${esc(r.short)}</p>
      <dl class="facts">
        <div><dt>Préparation</dt><dd>${time(r.prep)}</dd></div>
        <div><dt>Cuisson</dt><dd>${r.cook ? time(r.cook) : 'aucune'}</dd></div>
        <div><dt>Repos</dt><dd>${r.rest ? time(r.rest) : 'aucun'}</dd></div>
        <div><dt>Niveau</dt><dd>${LEVEL[r.level]}</dd></div>
      </dl>
      <div class="r-actions">
        <button class="btn primary" data-act="play" data-id="${r.id}">${IC.play}Mode pas à pas animé</button>
        <a class="btn ghost" href="${yt}" target="_blank" rel="noopener">${IC.video}Vidéos de la technique</a>
      </div>
      <p class="ahead"><b>À l’avance</b> ${esc(r.ahead)}</p>

      <div class="r-grid">
        <section class="ingredients">
          <div class="ing-head"><h2>Ingrédients</h2>
            <div class="stepper small" role="group" aria-label="Nombre d’invités">
              <button data-act="guests" data-d="-1" aria-label="Un invité de moins">${IC.minus}</button><span><b>${made(r)}</b> pièces</span><button data-act="guests" data-d="1" aria-label="Un invité de plus">${IC.plus}</button>
            </div></div>
          ${r.minBase && S.guests < r.base ? `<p class="note">${esc(r.minBase)}</p>` : ''}
          <ul class="ing">${r.ingredients.map((ing) => { const q = qtyFor(ing, r); return `<li><b>${fmtQty(ing, q)}</b><span>${esc(labelOf(ing, q))}${ing.note ? `<small>${esc(ing.note)}</small>` : ''}</span></li>`; }).join('')}</ul>
          <label class="switch"><input type="checkbox" data-act="sel" data-id="${r.id}" ${on ? 'checked' : ''}><span></span>Ajouter ces ingrédients à mes courses</label>
          <h3>Matériel</h3>
          <ul class="tools">${r.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </section>
        <section class="steps">
          <h2>Étapes</h2>
          <ol>${r.steps.map((st, i) => { const d = doneSteps.includes(i); return `<li class="${d ? 'done' : ''}">
            <button class="step-check" data-act="step" data-id="${r.id}" data-i="${i}" aria-pressed="${d}" aria-label="Étape ${i + 1} ${d ? 'faite' : 'à faire'}">${d ? IC.check : `<span>${i + 1}</span>`}</button>
            <div><span class="step-act">${action(st.a)}<em>${ACTION_LABEL[st.a] || ''}</em></span><p>${esc(st.t)}</p>
            ${st.timer ? `<button class="timer-btn" data-act="timer" data-id="${r.id}" data-i="${i}">${IC.clock}Minuteur ${time(st.timer)}</button>` : ''}</div></li>`; }).join('')}</ol>
          <aside class="slate"><h3>Le conseil du fromager</h3><p>${esc(r.tip)}</p></aside>
          <p class="serve"><b>Dressage</b> ${esc(r.serve)}</p>
        </section>
      </div>
    </div>
  </article>`;
}

// ───── Onglet Courses ─────
function viewPanier() {
  const lines = computeCart();
  const t = cartTotals(lines);
  const tools = [...new Set(RECIPES.filter((r) => S.sel.includes(r.id)).flatMap((r) => r.tools))].sort((a, b) => a.localeCompare(b, 'fr'));
  const groups = AISLES.map((a) => ({ ...a, lines: lines.filter((l) => l.aisle === a.id).sort((x, y) => x.name.localeCompare(y.name, 'fr')) })).filter((g) => g.lines.length);
  const pct = t.count ? Math.round((t.done / t.count) * 100) : 0;
  return `<section class="wrap block">
    <div class="page-head"><h1>Courses</h1><p>${S.sel.length} bouchées × ${S.guests} invités = <b>${pieces()} pièces</b>. Les quantités sont arrondies au conditionnement du magasin.</p></div>
    <div class="store">
      <div class="store-id">${IC.pin}<div><b>${esc(STORE.name)}</b><span>${esc(STORE.address)}</span></div></div>
      <div class="total"><span>Total estimé</span><b>${eur.format(t.total)}</b><small>soit ${eur.format(t.perHead)} par invité</small></div>
    </div>
    <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${t.count}" aria-valuenow="${t.done}" aria-label="Articles dans le chariot"><span style="width:${pct}%"></span></div>
    <p class="progress-l">${t.done ? `${t.done} sur ${t.count} articles dans le chariot` : `${t.count} articles à prendre`} </p>
    <div class="cart-tools">
      <button class="btn small" data-act="copy">${IC.copy}Copier la liste</button>
      <button class="btn small ghost" data-act="uncheck" ${t.done ? '' : 'disabled'}>Tout décocher</button>
      <a class="btn small ghost" href="#superu">${IC.plus}Ajouter un fromage</a>
    </div>
    <textarea id="copy-area" class="copy-area" readonly hidden aria-label="Liste de courses"></textarea>
    ${groups.map((g) => `<section class="aisle${g.id === 'placard' ? ' pantry' : ''}">
      <h2>${esc(g.name)}<span>${g.lines.filter((l) => S.got[l.key]).length}/${g.lines.length}</span></h2>
      ${g.hint ? `<p class="hint">${esc(g.hint)}</p>` : ''}
      <ul class="lines">${g.lines.map(cartLine).join('')}</ul>
    </section>`).join('')}
    <section class="aisle pantry"><h2>Matériel à sortir</h2><p class="hint">Rien à acheter, mais à avoir sous la main.</p><ul class="tools cols">${tools.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
  </section>`;
}
function cartLine(l) {
  const got = !!S.got[l.key];
  const uses = l.uses.map((id) => NICK[id]).join(', ');
  return `<li class="line${got ? ' got' : ''}">
    <label><input type="checkbox" data-act="got" data-k="${esc(l.key)}" ${got ? 'checked' : ''}><span class="box">${IC.check}</span>
      <span class="l-main"><b>${esc(l.name)}</b>${l.qty ? `<span class="l-qty">${esc(l.qty)}</span>` : ''}
      ${l.need || uses ? `<small>${[l.need, uses].filter(Boolean).map(esc).join(' · ')}</small>` : ''}
      ${l.P?.alt ? `<small class="alt">${esc(l.P.alt)}</small>` : ''}</span></label>
    ${l.extra ? `<span class="l-side"><span class="l-price">${esc(l.priceText)}</span><button class="icon-btn small" data-act="extra" data-n="${esc(l.name)}" data-d="-1" aria-label="Retirer ${esc(l.name)}">${IC.minus}</button></span>` : l.price ? `<span class="l-price">${eur.format(l.price)}</span>` : ''}
  </li>`;
}
function listText() {
  const lines = computeCart();
  const t = cartTotals(lines);
  let out = `Plateau Givré · courses pour ${S.guests} invités\n${STORE.name}\n`;
  for (const a of AISLES) {
    const ls = lines.filter((l) => l.aisle === a.id).sort((x, y) => x.name.localeCompare(y.name, 'fr'));
    if (!ls.length) continue;
    out += `\n${a.name.toUpperCase()}\n`;
    for (const l of ls) out += `${S.got[l.key] ? '☑' : '☐'} ${l.name}${l.qty ? ` : ${l.qty}` : ''}\n`;
  }
  return `${out}\nTotal estimé : ${eur.format(t.total)}`;
}

// ───── Onglet Super U ─────
function viewSuperU() {
  const q = S.q.trim().toLowerCase();
  const fam = S.fam;
  const match = (c) => (fam === 'all' || (fam === 'mine' ? c.tag === 'choix' || c.tag === 'alt' : fam === 'local' ? c.tag === 'local' : c.f === fam)) && (!q || `${c.n} ${c.b} ${c.f} ${c.m}`.toLowerCase().includes(q));
  const list = CATALOG.filter(match);
  const chip = (id, label) => `<button class="fchip${fam === id ? ' on' : ''}" data-act="fam" data-v="${esc(id)}" aria-pressed="${fam === id}">${esc(label)}</button>`;
  return `<section class="wrap block">
    <div class="page-head"><h1>Super U</h1><p>Les fromages de la gamme Super U, pour trouver les tiens ou compléter le plateau.</p></div>
    <div class="store big">
      <div class="store-id">${IC.pin}<div><b>${esc(STORE.name)}</b><span>${esc(STORE.address)}</span><span class="tel">Tél. <span class="sel">${esc(STORE.phone)}</span> <button class="link" data-act="copytel">Copier</button></span></div></div>
      <p class="muted">Les horaires changent souvent les 24 et 31 décembre : appelle le magasin avant d’y aller. Pour le brie truffé et le comté, passe au rayon coupe le 22 ou le 23.</p>
      <a class="btn small ghost" href="${STORE.coursesU}" target="_blank" rel="noopener">${IC.ext}Voir le rayon sur Courses U</a>
    </div>
    <label class="search"><span class="sr">Chercher un fromage</span><input id="cat-q" type="search" placeholder="Chercher : comté, chèvre, Société…" value="${esc(S.q)}" autocomplete="off"></label>
    <div class="filters" role="group" aria-label="Familles">${chip('all', 'Tous')}${chip('mine', 'Mes 5 et remplaçants')}${chip('local', 'Du coin')}${FAMILIES.map((f) => chip(f, f)).join('')}</div>
    <p class="count">${list.length} fromage${list.length > 1 ? 's' : ''}</p>
    <ul class="catalog">${list.map(catalogRow).join('') || '<li class="empty">Aucun fromage ne correspond. Essaie un autre mot.</li>'}</ul>
    <p class="muted small">Gamme habituelle d’un Super U (libre-service et rayon coupe). La présence de chaque fromage dépend du magasin et de la saison ; les prix sont indicatifs.</p>
  </section>`;
}
function catalogRow(c) {
  const n = S.extras[c.n] || 0;
  const tag = c.tag === 'choix' ? `<span class="pill choix">Ton choix · ${esc(cheeseById[c.for].name)}</span>` : c.tag === 'alt' ? `<span class="pill alt">Remplaçant du ${esc(cheeseById[c.for].name)}</span>` : c.tag === 'local' ? '<span class="pill local">Du coin</span>' : '';
  const google = `https://www.google.com/search?q=${encodeURIComponent(`site:coursesu.com ${c.n}`)}`;
  return `<li class="cat">
    <div class="cat-main"><b>${esc(c.n)}</b>${c.aop ? '<span class="aop">AOP</span>' : ''}${tag}
      <small>${esc(c.b)}</small>
      <span class="cat-meta"><span>${esc(c.f)}</span><span>lait de ${esc(c.m)}</span><span>${esc(c.s)}</span></span></div>
    <div class="cat-side"><span class="l-price">${esc(c.p)}</span>
      <div class="cat-btns"><a class="icon-btn small" href="${google}" target="_blank" rel="noopener" aria-label="Chercher ${esc(c.n)} sur Courses U">${IC.ext}</a>
      ${n ? `<span class="stepper tiny"><button data-act="extra" data-n="${esc(c.n)}" data-d="-1" aria-label="Retirer">${IC.minus}</button><b>${n}</b><button data-act="extra" data-n="${esc(c.n)}" data-d="1" aria-label="Ajouter">${IC.plus}</button></span>` : `<button class="btn small" data-act="extra" data-n="${esc(c.n)}" data-d="1">${IC.plus}Courses</button>`}</div></div>
  </li>`;
}

// ───── Minuteurs ─────
const timers = []; // { id, label, end, total, rang }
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
  box.innerHTML = timers.map((t) => { const left = t.end - Date.now(); return `<div class="tmr${left <= 0 ? ' rang' : ''}">${IC.clock}<span><b>${left <= 0 ? 'Terminé' : mmss(left)}</b><small>${esc(t.label)}</small></span><button class="icon-btn small" data-act="tstop" data-t="${esc(t.id)}" aria-label="Arrêter le minuteur">${IC.close}</button></div>`; }).join('');
}
setInterval(() => {
  if (!timers.length) return;
  for (const t of timers) if (!t.rang && t.end <= Date.now()) { t.rang = true; beep(); toast(`Minuteur terminé : ${t.label}`); }
  renderTimers();
}, 1000);

// ───── Mode pas à pas animé ─────
const P = { r: null, i: 0, playing: false, t0: 0, elapsed: 0, raf: 0, voice: false, lock: null };
const player = $('#player');
const stepDur = (st) => Math.min(15000, Math.max(6000, 3000 + st.t.length * 45));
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
function drawPlayer() {
  const r = P.r, st = r.steps[P.i];
  const last = P.i === r.steps.length - 1;
  player.innerHTML = `<div class="pl" role="dialog" aria-modal="true" aria-label="Pas à pas : ${esc(r.title)}">
    <div class="pl-top">
      <button class="icon-btn pl-close" data-act="pclose" aria-label="Fermer">${IC.close}</button>
      <div class="pl-title"><small>${esc(cheeseById[r.cheese].name)}</small>${esc(NICK[r.id])}</div>
      <button class="icon-btn" data-act="pvoice" aria-pressed="${P.voice}" aria-label="${P.voice ? 'Couper la voix' : 'Lire les étapes à voix haute'}">${P.voice ? IC.voice : IC.mute}</button>
    </div>
    <div class="pl-bars">${r.steps.map((_, k) => `<span class="${k < P.i ? 'full' : ''}"><i style="width:${k < P.i ? 100 : 0}%"></i></span>`).join('')}</div>
    <div class="pl-stage" data-act="ptoggle">${action(st.a)}<span class="pl-act">${ACTION_LABEL[st.a] || ''}</span></div>
    <div class="pl-text">
      <span class="pl-num">Étape ${P.i + 1} sur ${r.steps.length}</span>
      <p>${esc(st.t)}</p>
      ${st.timer ? `<button class="timer-btn big" data-act="timer" data-id="${r.id}" data-i="${P.i}">${IC.clock}Lancer le minuteur de ${st.timer} min</button>` : ''}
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
    const el = P.elapsed + (now - P.t0);
    const pct = Math.min(100, (el / stepDur(st)) * 100);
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
  P.i = Math.max(0, Math.min(P.r.steps.length - 1, i));
  P.elapsed = 0; P.t0 = performance.now();
  drawPlayer(); speak();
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

// ───── Toast ─────
let toastT = 0;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.hidden = true; }, 2600);
}

// ───── Événements ─────
function setGuests(d) {
  S.guests = Math.max(MIN_G, Math.min(MAX_G, S.guests + d));
  save(); rerender();
}
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'INPUT') return;
  const a = el.dataset.act;
  if (a === 'guests') setGuests(+el.dataset.d);
  else if (a === 'filter') { S.filter = el.dataset.v; save(); rerender(); }
  else if (a === 'fam') { S.fam = el.dataset.v; save(); rerender(); }
  else if (a === 'step') {
    const id = el.dataset.id, i = +el.dataset.i, arr = S.steps[id] || [];
    S.steps[id] = arr.includes(i) ? arr.filter((x) => x !== i) : [...arr, i];
    save(); rerender();
  } else if (a === 'timer') startTimer(recipeById[el.dataset.id], +el.dataset.i);
  else if (a === 'tstop') { const k = timers.findIndex((t) => t.id === el.dataset.t); if (k >= 0) timers.splice(k, 1); renderTimers(); }
  else if (a === 'play') openPlayer(el.dataset.id);
  else if (a === 'pclose') closePlayer();
  else if (a === 'pnext') goStep(P.i + 1);
  else if (a === 'pprev') goStep(P.i - 1);
  else if (a === 'ptoggle') togglePlay();
  else if (a === 'pvoice') { P.voice = !P.voice; drawPlayer(); speak(); }
  else if (a === 'extra') {
    const n = el.dataset.n, v = Math.max(0, (S.extras[n] || 0) + +el.dataset.d);
    if (v) S.extras[n] = v; else delete S.extras[n];
    save(); rerender();
    if (+el.dataset.d > 0 && v === 1) toast(`${n} ajouté aux courses`);
  } else if (a === 'uncheck') { S.got = {}; save(); rerender(); }
  else if (a === 'copy') copyText(listText(), 'Liste copiée : colle-la dans tes notes ou un message.');
  else if (a === 'copytel') copyText(STORE.phone, 'Numéro copié');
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
  if (a === 'sel') {
    const id = el.dataset.id;
    S.sel = el.checked ? [...new Set([...S.sel, id])] : S.sel.filter((x) => x !== id);
    save(); rerender();
  } else if (a === 'got') {
    if (el.checked) S.got[el.dataset.k] = true; else delete S.got[el.dataset.k];
    save(); rerender();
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

render();

// Hors ligne quand l'appli est installée (sans effet dans un aperçu qui n'autorise pas les service workers).
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
