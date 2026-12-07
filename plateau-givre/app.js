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
  // Variantes
  'truffe-croque': 'Croque au brie truffé', 'truffe-papillotes': 'Papillotes truffées', 'truffe-trompe-oeil': 'Fausses truffes au brie',
  'comte-gougeres': 'Gougères au comté', 'comte-etoiles': 'Étoiles au comté', 'comte-coupelles': 'Coupelles de comté',
  'montdor-painepices': 'Pain d’épices et Mont d’Or', 'montdor-tartiflettes': 'Mini-tartiflettes', 'montdor-champignons': 'Champignons au Mont d’Or',
  'mimolette-cakes': 'Mini-cakes à la mimolette', 'mimolette-torsades': 'Torsades à la mimolette', 'mimolette-welsh': 'Mini-welsh à la mimolette',
  'roquefort-tatins': 'Tatins poire et Roquefort', 'roquefort-cheesecakes': 'Cheesecakes au Roquefort', 'roquefort-dattes': 'Dattes au Roquefort',
};
const MENU = RECIPES.filter((r) => !r.alt).map((r) => r.id);
const WORDS = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt'];
const inWords = (n) => WORDS[n] || String(n);
const TEMP = { chaud: 'Chaud', 'tiède': 'Tiède', froid: 'Froid', ambiant: 'Ambiant' };
const LEVEL = ['', 'Facile', 'Moyen', 'Délicat'];

const fresh = () => ({ guests: 8, sel: [...MENU], got: {}, extras: {}, steps: {}, fam: 'all', q: '', cartView: 'rayon', hideInstall: false, cheese: TASTING[0], noSheep: false, rfilter: 'all', ctab: 'fiche' });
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
  book: svg24('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3Z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>'),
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

// ───── Navigation ─────
const TABS = [
  { id: 'plateau', label: 'Plateau', icon: IC.board },
  { id: 'fromages', label: 'Fromages', icon: IC.wedge },
  { id: 'recettes', label: 'Recettes', icon: IC.book },
  { id: 'panier', label: 'Courses', icon: IC.basket },
  { id: 'superu', label: 'Super U', icon: IC.shop },
];
function route() {
  const h = location.hash.replace('#', '');
  if (h.startsWith('r-') && recipeById[h.slice(2)]) return { tab: 'recettes', recipe: h.slice(2) };
  if (h.startsWith('f-') && cheeseById[h.slice(2)]) return { tab: 'fromages', cheese: h.slice(2) };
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
  const views = { plateau: viewPlateau, fromages: viewFromages, recettes: viewRecettes, panier: viewPanier, superu: viewSuperU };
  main.innerHTML = r.recipe ? viewRecipe(recipeById[r.recipe]) : r.cheese ? viewCheese(cheeseById[r.cheese]) : views[r.tab]();
  $('#tabs').innerHTML = TABS.map((t) => `<a href="#${t.id}" class="tab${t.id === r.tab ? ' on' : ''}" ${t.id === r.tab ? 'aria-current="page"' : ''}>${t.icon}<span>${t.label}</span>${t.id === 'panier' ? cartBadge() : ''}</a>`).join('');
  $('#guests-n').textContent = S.guests;
  $('#guests-l').textContent = S.guests > 1 ? 'invités' : 'invité';
  if (changed) window.scrollTo(0, 0);
  lastView = view;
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

const short = (c) => cheeseLabel(c).replace('Mimolette extra-vieille', 'Mimolette');
const dot = (c) => `<i class="dot" style="${tint(c)}"></i>`;
const gFor = (id) => recipesOf(id).reduce((s, r) => s + (S.sel.includes(r.id) ? r.cheeseG : 0), 0);

// ───── Onglet Plateau ─────
function viewPlateau() {
  const t = cartTotals();
  const g = cheesePerGuest();
  return `<div class="wrap page">
    <header class="intro">
      <p class="label">Réveillon du jeudi 24 décembre · Plateau de fromages</p>
      <h1>Le plateau de fromages, en ${inWords(S.sel.length)} bouchée${S.sel.length > 1 ? 's' : ''}.</h1>
      <p class="lede">Cinq fromages de caractère, ${RECIPES.length} recettes au choix, six par fromage. Dans chaque bouchée, le fromage domine ; le reste l’accompagne.</p>
    </header>
    <dl class="figures">
      <div><dt>Fromage par invité</dt><dd>${g} g</dd></div>
      <div><dt>Bouchées par invité</dt><dd>${S.sel.length}</dd></div>
      <div><dt>Pièces à préparer</dt><dd>${pieces()}</dd></div>
      <div><dt>Budget estimé</dt><dd>${eur0.format(t.total)}</dd></div>
    </dl>
    <div class="actions">
      <a class="btn" href="#recettes">Voir les recettes</a>
      <a class="btn line" href="#panier">Liste de courses</a>
    </div>

    <section class="section">
      <div class="sec-head"><h2>Les fromages</h2><p>Dans l’ordre de dégustation, du plus doux au plus puissant.</p></div>
      <ol class="rows">${TASTING.map((id, i) => cheeseRow(cheeseById[id], i + 1)).join('')}</ol>
    </section>

    ${allergyNote()}

    <section class="section split">
      <div>
        <div class="sec-head"><h2>Dressage</h2></div>
        <p class="body">Disposer les bouchées par fromage, du plus doux au plus puissant, dans le sens des aiguilles d’une montre. La boîte de Mont d’Or chaude au centre. Garder un morceau de chaque fromage entier à côté de ses bouchées.</p>
        <p class="body muted">Servir les bouchées froides d’abord, puis les chaudes en deux fournées.</p>
      </div>
      <figure class="diagram">${boardDiagram()}</figure>
    </section>

    <section class="section">
      <div class="sec-head"><h2>Accords</h2><p>Vins d’Anjou et de Loire, à moins de 30 km.</p></div>
      <table class="table">
        <thead><tr><th>Fromage</th><th>Vin</th><th class="hide-s">Pourquoi</th></tr></thead>
        <tbody>${TASTING.map((id) => { const c = cheeseById[id]; return `<tr><td>${dot(c)}${esc(short(c))}</td><td><b>${esc(c.wine.name)}</b></td><td class="hide-s muted">${esc(c.wine.note)}</td></tr>`; }).join('')}</tbody>
      </table>
    </section>

    <section class="section">
      <div class="sec-head"><h2>Planning</h2><p>Presque tout se prépare à l’avance.</p></div>
      <ol class="plan">${PLANNING.map((p) => `<li><time>${esc(p.when)}</time><div><h3>${esc(p.title)}</h3><ul>${p.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>${p.r ? `<p class="links">${p.r.filter((id) => S.sel.includes(id)).map((id) => `<a href="#r-${id}">${esc(NICK[id])}</a>`).join('')}</p>` : ''}</div></li>`).join('')}${(() => { const alts = RECIPES.filter((r) => r.alt && S.sel.includes(r.id)); return alts.length ? `<li><time>Tes variantes</time><div><h3>Ce qui s’avance</h3><ul>${alts.map((r) => `<li><a href="#r-${r.id}">${esc(NICK[r.id])}</a> : ${esc(r.ahead)}</li>`).join('')}</ul></div></li>` : ''; })()}</ol>
    </section>

    <footer class="credits">
      <p>Photos des fromages : Wikimedia Commons. ${CHEESES.map((c) => `<a href="${c.credit.src}" target="_blank" rel="noopener">${esc(c.name)}</a>, ${esc(c.credit.author)} (${esc(c.credit.license)})`).join(' · ')}.</p>
      <p>Illustrations et vidéos animées réalisées pour l’appli. Vidéos de cuisiniers : YouTube, chaque chaîne est citée. Prix estimés.</p>
    </footer>
  </div>`;
}
function cheeseRow(c, n) {
  return `<li><a class="row" href="#f-${c.id}">
    <span class="row-n">${n}</span>
    <img class="row-img" src="${c.img}" alt="" loading="lazy" width="800" height="533">
    <span class="row-main"><b>${dot(c)}${esc(cheeseLabel(c))}</b><small>${esc(c.id === 'roquefort' && S.noSheep ? 'Persillé · vache' : `${c.family} · ${c.milk.split(',')[0].toLowerCase()}`)}</small></span>
    <span class="row-side">${force(c.force, false)}<small class="mono">${gFor(c.id)} g / invité</small></span>
    ${IC.next}
  </a></li>`;
}
function allergyNote() {
  return `<section class="note-box">
    <h3>Allergies</h3>
    <p>Aucune recette ne contient de lait de chèvre. Le Roquefort est au lait de brebis ; une allergie au chèvre s’étend souvent à la brebis. L’option ci-dessous le remplace partout par la Fourme d’Ambert, au lait de vache.</p>
    <label class="switch"><input type="checkbox" data-act="nosheep" ${S.noSheep ? 'checked' : ''}><span></span>Fourme d’Ambert à la place du Roquefort</label>
  </section>`;
}
function boardDiagram() {
  const cx = 160, cy = 160, R = 136, r0 = 50;
  let s = `<circle cx="${cx}" cy="${cy}" r="${R + 6}" class="dg-rim"/>`;
  TASTING.forEach((id, i) => {
    const c = cheeseById[id];
    const a0 = ((-90 + i * 72) * Math.PI) / 180, a1 = ((-90 + (i + 1) * 72) * Math.PI) / 180, am = (a0 + a1) / 2;
    const p = (a, rr) => `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
    s += `<path d="M${p(a0, r0)}L${p(a0, R)}A${R} ${R} 0 0 1 ${p(a1, R)}L${p(a1, r0)}A${r0} ${r0} 0 0 0 ${p(a0, r0)}Z" class="dg-sec"/>`;
    const [lx, ly] = p(am, 94).split(' ');
    s += `<circle cx="${lx}" cy="${(+ly - 16).toFixed(1)}" r="5" fill="${c.color}" class="dg-dot"/><text x="${lx}" y="${(+ly + 3).toFixed(1)}" text-anchor="middle" class="dg-n">${i + 1}</text><text x="${lx}" y="${(+ly + 18).toFixed(1)}" text-anchor="middle" class="dg-t">${esc(short(c).replace('Fourme d’Ambert', 'Fourme'))}</text>`;
  });
  s += `<circle cx="${cx}" cy="${cy}" r="${r0 - 8}" class="dg-center"/><text x="${cx}" y="${cy - 1}" text-anchor="middle" class="dg-t b">Mont d’Or</text><text x="${cx}" y="${cy + 13}" text-anchor="middle" class="dg-t">chaud</text>`;
  return `<svg viewBox="0 0 320 320" role="img" aria-label="Plan du plateau : cinq secteurs du plus doux au plus fort, Mont d’Or chaud au centre">${s}</svg>`;
}

// ───── Onglet Fromages ─────
function viewFromages() {
  return `<div class="wrap page">
    <header class="page-head"><h1>Fromages</h1><p>Cinq fromages, du plus doux au plus puissant. Chaque fiche donne la coupe, la température de service et ses six recettes.</p></header>
    <ol class="rows">${TASTING.map((id, i) => cheeseRow(cheeseById[id], i + 1)).join('')}</ol>
    ${allergyNote()}
  </div>`;
}
function viewCheese(c) {
  const rs = recipesOf(c.id);
  const idx = TASTING.indexOf(c.id);
  const P = prod(c.product);
  const swap = c.id === 'roquefort' && S.noSheep;
  const tab = S.ctab === 'recettes' ? 'recettes' : 'fiche';
  const seg = (id, label) => `<button class="${tab === id ? 'on' : ''}" data-act="ctab" data-v="${id}" aria-pressed="${tab === id}">${label}</button>`;
  return `<div class="wrap page" style="${tint(c)}">
    <nav class="crumbs"><a href="#fromages">Fromages</a><span>/</span>${esc(short(c))}</nav>
    <header class="ch-head">
      <img class="ch-img" src="${c.img}" alt="${esc(c.full)}" width="800" height="533">
      <div>
        <p class="label">${dot(c)}Fromage ${idx + 1} sur 5 · ${esc(c.region)}</p>
        <h1>${esc(swap ? 'Fourme d’Ambert' : c.name)}</h1>
        <p class="lede">${esc(swap ? 'Fourme d’Ambert AOP, au lait de vache, à la place du Roquefort.' : c.full)}</p>
        <p class="ch-force">${force(swap ? 3 : c.force)}</p>
      </div>
    </header>
    <div class="seg" role="tablist" aria-label="Fiche ou recettes">${seg('fiche', 'Fiche')}${seg('recettes', `Recettes (${rs.length})`)}</div>
    ${tab === 'fiche' ? `
      <dl class="spec">
        <div><dt>Lait</dt><dd>${esc(swap ? 'Vache, pasteurisé' : c.milk)}</dd></div>
        <div><dt>Famille</dt><dd>${esc(swap ? 'Persillé' : c.family)}</dd></div>
        <div><dt>Affinage</dt><dd>${esc(swap ? '28 jours minimum' : c.aging)}</dd></div>
        <div><dt>Région</dt><dd>${esc(swap ? 'Auvergne' : c.region)}</dd></div>
        <div class="wide"><dt>Service</dt><dd>${esc(c.temp)}</dd></div>
      </dl>
      <section class="block"><h3 class="h-small">Profil</h3><p class="body">${esc(c.profile)}</p></section>
      <section class="block box"><h3 class="h-small">La coupe</h3><p class="body">${esc(c.cut)}</p></section>
      <section class="block"><h3 class="h-small">Pourquoi ce fromage</h3><p class="body">${esc(c.why)}</p></section>
      ${c.sheep ? `<section class="block box"><h3 class="h-small">Lait de brebis</h3><p class="body">${swap ? 'La Fourme d’Ambert remplace le Roquefort dans les courses et les ingrédients. Les étapes disent « Roquefort » : faire de même avec la fourme.' : 'Option sans brebis : la Fourme d’Ambert, au lait de vache, mêmes quantités et mêmes gestes.'}</p><label class="switch"><input type="checkbox" data-act="nosheep" ${S.noSheep ? 'checked' : ''}><span></span>Fourme d’Ambert à la place</label></section>` : ''}
      <section class="block"><h3 class="h-small">Au Super U</h3>
        <a class="ref-row" href="${productLink(P)}" target="_blank" rel="noopener"><span><b>${esc(P.ref || P.name)}</b>${P.alt ? `<small>${esc(P.alt)}</small>` : ''}</span>${IC.ext}</a>
      </section>
      <section class="block"><h3 class="h-small">Accord</h3><p class="body"><b>${esc(c.wine.name)}.</b> ${esc(c.wine.note)}</p></section>
    ` : `
      ${(() => { const n = recipesOf(c.id).filter((r) => S.sel.includes(r.id)).length, nm = short(c), name = /^(Roquefort|Mont)/.test(nm) ? nm : nm[0].toLowerCase() + nm.slice(1); return `<p class="muted body">${n ? `${gFor(c.id)} g de ${esc(name)} par invité, en ${inWords(n)} bouchée${n > 1 ? 's' : ''} au menu.` : 'Aucune bouchée au menu pour ce fromage : coche celles que tu veux faire.'}</p>`; })()}
      ${recipeGroups(c.id)}
    `}
    <nav class="pager" aria-label="Autres fromages">
      ${idx > 0 ? `<a href="#f-${TASTING[idx - 1]}"><small>Précédent</small>${esc(short(cheeseById[TASTING[idx - 1]]))}</a>` : '<span></span>'}
      ${idx < 4 ? `<a class="nx" href="#f-${TASTING[idx + 1]}"><small>Suivant</small>${esc(short(cheeseById[TASTING[idx + 1]]))}</a>` : '<span></span>'}
    </nav>
  </div>`;
}

// ───── Onglet Recettes : les fiches, fromage par fromage ─────
function viewRecettes() {
  const f = TASTING.includes(S.rfilter) ? S.rfilter : 'all';
  const ids = f === 'all' ? TASTING : [f];
  const chip = (id, label) => `<button class="chip${f === id ? ' on' : ''}" data-act="rfilter" data-v="${id}" aria-pressed="${f === id}">${label}</button>`;
  const isMenu = S.sel.length === MENU.length && MENU.every((id) => S.sel.includes(id));
  return `<div class="wrap page">
    <header class="page-head"><h1>Recettes</h1><p>${RECIPES.length} fiches techniques, six par fromage : trois au menu proposé, trois variantes. Coche « Au menu » pour ajouter ou échanger une bouchée : les courses suivent. Quantités pour ${S.guests} invités, une pièce chacun.</p></header>
    <dl class="figures three">
      <div><dt>Au menu</dt><dd>${S.sel.length} / ${RECIPES.length}</dd></div>
      <div><dt>Fromage par invité</dt><dd>${cheesePerGuest()} g</dd></div>
      <div><dt>Pièces</dt><dd>${pieces()}</dd></div>
    </dl>
    ${isMenu ? '' : `<p class="small muted menu-reset">Menu personnalisé. <button class="link" data-act="menureset">Revenir au menu proposé</button></p>`}
    <div class="chips" role="group" aria-label="Filtrer par fromage">${chip('all', 'Tous')}${TASTING.map((id) => chip(id, `${dot(cheeseById[id])}${esc(short(cheeseById[id]))}`)).join('')}</div>
    ${ids.map((id) => { const c = cheeseById[id]; return `<section class="r-group" style="${tint(c)}">
      <div class="r-group-head"><h2>${dot(c)}${esc(cheeseLabel(c))}</h2><a href="#f-${c.id}">Fiche du fromage ${IC.next}</a></div>
      <p class="muted small">${gFor(id)} g par invité · ${esc(c.family)}</p>
      ${recipeGroups(id)}
    </section>`; }).join('')}
  </div>`;
}
// Les six recettes d'un fromage : les trois du menu proposé, puis les trois variantes.
function recipeGroups(id) {
  const rs = recipesOf(id);
  const base = rs.filter((r) => !r.alt), alts = rs.filter((r) => r.alt);
  return `<ul class="recipe-list">${base.map(recipeRow).join('')}</ul>
    ${alts.length ? `<h3 class="r-sub">Variantes <span>à ajouter ou à échanger</span></h3><ul class="recipe-list">${alts.map(recipeRow).join('')}</ul>` : ''}`;
}
function recipeRow(r) {
  const on = S.sel.includes(r.id);
  return `<li class="rrow${on ? '' : ' off'}">
    <a href="#r-${r.id}">
      <span class="rrow-img">${dish(r.illus, r.title)}</span>
      <span class="rrow-main"><b>${esc(r.title)}</b>
        <span class="specline"><span>${r.cheeseG} g de fromage</span><span>${r.share} %</span><span>${r.prep + r.cook} min</span><span>${TEMP[r.temp]}</span></span>
      </span>
    </a>
    <label class="tick" title="Au menu et dans les courses"><input type="checkbox" data-act="sel" data-id="${r.id}" ${on ? 'checked' : ''}><span>${IC.check}</span><em>Au menu</em></label>
  </li>`;
}

// ───── Fiche technique d'une recette ─────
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
  return `<article class="wrap page recipe" style="${tint(c)}">
    <nav class="crumbs"><a href="#recettes">Recettes</a><span>/</span><a href="#f-${c.id}">${esc(short(c))}</a><span>/</span>${k + 1} sur ${rs.length}</nav>
    <header class="r-head">
      <p class="label">${dot(c)}${esc(cheeseLabel(c))} · ${r.alt ? 'Variante' : 'Menu proposé'} · Fiche technique</p>
      <h1>${esc(r.title)}</h1>
      <p class="lede">${esc(r.short)}</p>
    </header>
    <div class="r-top">
      <figure class="r-img">${dish(r.illus, r.title)}</figure>
      <dl class="spec tight">
        <div><dt>Rendement</dt><dd>${made(r)} pièces</dd></div>
        <div><dt>Fromage / pièce</dt><dd>${r.cheeseG} g · ${r.share} %</dd></div>
        <div><dt>Préparation</dt><dd>${time(r.prep)}</dd></div>
        <div><dt>Cuisson</dt><dd>${r.cook ? time(r.cook) : '—'}</dd></div>
        <div><dt>Repos</dt><dd>${r.rest ? time(r.rest) : '—'}</dd></div>
        <div><dt>Service</dt><dd>${TEMP[r.temp]}</dd></div>
        <div><dt>Niveau</dt><dd>${LEVEL[r.level]}</dd></div>
        <div><dt>Coût / pièce</dt><dd>${eur.format(cost / made(r))}</dd></div>
      </dl>
    </div>
    <div class="actions">
      <button class="btn" data-act="play" data-id="${r.id}">${IC.play}Pas à pas</button>
      <button class="btn line" data-act="jump" data-to="videos">${IC.video}Vidéos</button>
      <label class="switch"><input type="checkbox" data-act="sel" data-id="${r.id}" ${on ? 'checked' : ''}><span></span>Au menu et dans les courses</label>
    </div>
    <nav class="anchors" aria-label="Sections"><button data-act="jump" data-to="ingredients">Ingrédients</button><button data-act="jump" data-to="progression">Progression</button><button data-act="jump" data-to="videos">Vidéos</button><button data-act="jump" data-to="notes">Notes</button></nav>

    <section class="block box"><h3 class="h-small">La coupe du fromage</h3><p class="body">${esc(r.cut)}</p>${swap ? '<p class="body muted small">Avec la fourme d’Ambert à la place du Roquefort : mêmes quantités, mêmes gestes.</p>' : ''}</section>
    <section class="block"><h3 class="h-small">À l’avance</h3><p class="body">${esc(r.ahead)}</p></section>

    <div class="r-grid">
      <section id="ingredients" class="block">
        <div class="head-row"><h2>Ingrédients</h2>
          <div class="stepper small" role="group" aria-label="Nombre d’invités"><button data-act="guests" data-d="-1" aria-label="Un invité de moins">${IC.minus}</button><span><b>${made(r)}</b> pièces</span><button data-act="guests" data-d="1" aria-label="Un invité de plus">${IC.plus}</button></div>
        </div>
        ${r.minBase && S.guests < r.base ? `<p class="small muted">${esc(r.minBase)}</p>` : ''}
        <table class="table ing">
          <tbody>${[...r.ingredients].sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0)).map((ing) => { const q = qtyFor(ing, r); const P = ing.p ? prod(ing.p) : null; return `<tr class="${ing.main ? 'main' : ''}"><td class="mono qty">${fmtQty(ing, q)}</td><td>${esc(labelOf(ing, q))}${ing.note ? `<small>${esc(ing.note)}</small>` : ''}${P?.ref ? `<small class="ref">${esc(P.ref)}</small>` : ''}</td></tr>`; }).join('')}</tbody>
        </table>
        <p class="small muted">Environ ${eur.format(cost)} pour ${made(r)} pièces, hors placard.</p>
        <h3 class="h-small">Matériel</h3>
        <p class="body small">${r.tools.map(esc).join(' · ')}</p>
      </section>
      <section id="progression" class="block">
        <h2>Progression</h2>
        <ol class="steps">${r.steps.map((st, i) => { const d = doneSteps.includes(i); const used = stepIngredients(r, st); return `<li class="${d ? 'done' : ''}">
          <button class="n" data-act="step" data-id="${r.id}" data-i="${i}" aria-pressed="${d}" aria-label="Étape ${i + 1} ${d ? 'faite' : 'à faire'}">${d ? IC.check : i + 1}</button>
          <div>
            <p class="step-k">${action(st.a, r.look, st.liquid)}<span>${ACTION_LABEL[st.a] || ''}</span></p>
            <p>${esc(st.t)}</p>
            ${used.length ? `<p class="uses">${used.map((ing) => { const q = qtyFor(ing, r); return `<span class="${ing.main ? 'main' : ''}">${fmtQty(ing, q)} ${esc(labelOf(ing, q))}</span>`; }).join('')}</p>` : ''}
            ${st.cue ? `<p class="cue"><b>Contrôle</b> ${esc(st.cue)}</p>` : ''}
            ${st.timer ? `<button class="timer" data-act="timer" data-id="${r.id}" data-i="${i}">${IC.clock}${time(st.timer)}</button>` : ''}
          </div></li>`; }).join('')}</ol>
      </section>
    </div>

    <section id="videos" class="block">
      <h2>Vidéos</h2>
      ${ownVideo(r)}
      <ul class="yt-list">${r.videos.map(ytCard).join('')}</ul>
    </section>

    <section id="notes" class="block">
      <h2>Notes du fromager</h2>
      <dl class="notes">
        <div><dt>Conseil</dt><dd>${esc(r.tip)}</dd></div>
        <div><dt>Points critiques</dt><dd><ul>${r.oops.map((o) => `<li>${esc(o)}</li>`).join('')}</ul></dd></div>
        <div><dt>Conservation</dt><dd>${esc(r.keep)}</dd></div>
        <div><dt>Dressage</dt><dd>${esc(r.serve)}</dd></div>
      </dl>
    </section>

    <nav class="pager" aria-label="Autres recettes">
      <a href="#r-${prev.id}"><small>Précédente</small>${esc(NICK[prev.id])}</a>
      <a class="nx" href="#r-${next.id}"><small>Suivante</small>${esc(NICK[next.id])}</a>
    </nav>
  </article>`;
}
function ownVideo(r) {
  return `<figure class="own-vid"><video controls playsinline preload="none" poster="videos/${r.id}.jpg" src="videos/${r.id}.mp4" aria-label="Vidéo animée : ${esc(r.title)}"></video>
    <figcaption>Vidéo animée : la coupe du fromage et les ${r.steps.length} étapes, quantités pour 12 pièces. Sans le son.</figcaption></figure>`;
}
function ytCard(v) {
  const href = `https://www.youtube.com/watch?v=${v.id}`;
  const info = `<div class="yt-info"><b>${esc(v.title)}</b><small>${esc(v.author)}${v.near ? ` · ${esc(v.near)}` : ''}</small><a href="${href}" target="_blank" rel="noopener">Ouvrir dans YouTube ${IC.ext}</a></div>`;
  if (EMBED) return `<li class="yt"><div class="yt-frame"><button class="yt-thumb" data-act="yt" data-id="${v.id}" data-title="${esc(v.title)}" aria-label="Lire la vidéo « ${esc(v.title)} »"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy"><span class="yt-play">${IC.play}</span></button></div>${info}</li>`;
  return `<li class="yt"><a class="yt-frame yt-thumb nothumb" href="${href}" target="_blank" rel="noopener" aria-label="Voir « ${esc(v.title)} » sur YouTube"><span class="yt-play">${IC.play}</span></a>${info}</li>`;
}

// ───── Onglet Courses ─────
function viewPanier() {
  const lines = computeCart();
  const t = cartTotals(lines);
  const seg = (id, label) => `<button class="${S.cartView === id ? 'on' : ''}" data-act="cartview" data-v="${id}" aria-pressed="${S.cartView === id}">${label}</button>`;
  const totalG = cheesePerGuest() * S.guests;
  return `<div class="wrap page">
    <header class="page-head"><h1>Courses</h1><p>${S.sel.length} bouchées × ${S.guests} invités = ${pieces()} pièces, dont ${totalG >= 1000 ? `${nf.format(totalG / 1000)} kg` : `${totalG} g`} de fromage. Quantités arrondies au conditionnement.</p></header>
    <dl class="figures three">
      <div><dt>Total estimé</dt><dd>${eur.format(t.total)}</dd></div>
      <div><dt>Par invité</dt><dd>${eur.format(t.perHead)}</dd></div>
      <div><dt>Dans le chariot</dt><dd>${t.done}/${t.count}</dd></div>
    </dl>
    <p class="store-line">${IC.pin}<span><b>${esc(STORE.name)}</b> · ${esc(STORE.address)}</span></p>
    <label class="switch"><input type="checkbox" data-act="nosheep" ${S.noSheep ? 'checked' : ''}><span></span>Sans brebis : Fourme d’Ambert à la place du Roquefort</label>
    <div class="toolbar">
      <div class="seg" role="group" aria-label="Présentation">${seg('rayon', 'Par rayon')}${seg('bouchee', 'Par recette')}</div>
      <button class="btn line small" data-act="copy">${IC.copy}Copier</button>
      <button class="btn line small" data-act="uncheck" ${t.done ? '' : 'disabled'}>Tout décocher</button>
    </div>
    <textarea id="copy-area" class="copy-area" readonly hidden aria-label="Liste de courses"></textarea>
    ${S.cartView === 'bouchee' ? cartByRecipe() : cartByAisle(lines)}
  </div>`;
}
function cartByAisle(lines) {
  const tools = [...new Set(RECIPES.filter((r) => S.sel.includes(r.id)).flatMap((r) => r.tools))].sort((a, b) => a.localeCompare(b, 'fr'));
  const groups = AISLES.map((a) => ({ ...a, lines: lines.filter((l) => l.aisle === a.id).sort((x, y) => x.name.localeCompare(y.name, 'fr')) })).filter((g) => g.lines.length);
  return `${groups.map((g) => `<section class="aisle">
      <h2>${esc(g.name)}<span class="mono">${g.lines.filter((l) => S.got[l.key]).length}/${g.lines.length}</span></h2>
      ${g.hint ? `<p class="small muted">${esc(g.hint)}</p>` : ''}
      <ul class="lines">${g.lines.map(cartLine).join('')}</ul>
    </section>`).join('')}
    <section class="aisle"><h2>Matériel à sortir</h2><p class="body small">${tools.map(esc).join(' · ')}</p></section>`;
}
function cartLine(l) {
  const got = !!S.got[l.key];
  const uses = l.uses.map((id) => NICK[id]).join(', ');
  const P = l.P;
  const c = P?.cheese ? cheeseById[P.cheese] : null;
  const link = l.extra ? l.url || `https://www.coursesu.com/recherche?q=${encodeURIComponent(l.name)}` : P && !P.pantry ? productLink(P) : '';
  return `<li class="line${got ? ' got' : ''}">
    <label><input type="checkbox" data-act="got" data-k="${esc(l.key)}" ${got ? 'checked' : ''}><span class="box">${IC.check}</span>
      <span class="l-main"><b>${c ? dot(c) : ''}${esc(l.name)}</b>${l.qty ? `<span class="mono l-qty">${esc(l.qty)}</span>` : ''}
      ${P?.ref ? `<small>${esc(P.ref)}</small>` : ''}
      ${l.need || uses ? `<small>${[l.need, uses].filter(Boolean).map(esc).join(' · ')}</small>` : ''}
      ${P?.alt ? `<small class="alt">${esc(P.alt)}</small>` : ''}</span></label>
    <span class="l-side">
      ${l.extra ? `<span class="mono">${esc(l.priceText)}</span><button class="icon-btn" data-act="extra" data-n="${esc(l.name)}" data-d="-1" aria-label="Retirer ${esc(l.name)}">${IC.minus}</button>` : l.price ? `<span class="mono">${eur.format(l.price)}</span>` : ''}
      ${link ? `<a class="icon-btn" href="${link}" target="_blank" rel="noopener" aria-label="${P?.url ? 'Voir la fiche' : 'Chercher'} ${esc(l.name)} sur Courses U">${IC.ext}</a>` : ''}
    </span>
  </li>`;
}
function cartByRecipe() {
  const groups = TASTING.map((id) => ({ c: cheeseById[id], rs: recipesOf(id).filter((r) => S.sel.includes(r.id)) })).filter((g) => g.rs.length);
  if (!groups.length) return '<p class="muted">Aucune recette dans les courses. Les activer dans l’onglet Recettes.</p>';
  return groups.map(({ c, rs }) => `<section class="aisle"><h2>${dot(c)}${esc(cheeseLabel(c))}</h2>${rs.map((r) => {
    const ings = [...r.ingredients.filter((i) => i.p)].sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0));
    return `<h3 class="sub"><a href="#r-${r.id}">${esc(NICK[r.id])}</a><span class="mono">${made(r)} pièces · ${eur.format(recipeCost(r))}</span></h3>
      <ul class="lines">${ings.map((ing) => {
        const P = prod(ing.p), q = qtyFor(ing, r), on = !!S.got[ing.p];
        return `<li class="line${on ? ' got' : ''}"><label><input type="checkbox" data-act="got" data-k="${ing.p}" ${on ? 'checked' : ''}><span class="box">${IC.check}</span><span class="l-main"><b>${esc(labelOf(ing, q))}</b><span class="mono l-qty">${fmtQty(ing, q)}</span><small>${esc(P.pantry ? 'Placard' : P.ref || P.name)}</small></span></label>${P.pantry ? '' : `<span class="l-side"><a class="icon-btn" href="${productLink(P)}" target="_blank" rel="noopener" aria-label="${esc(P.name)} sur Courses U">${IC.ext}</a></span>`}</li>`;
      }).join('')}</ul>`;
  }).join('')}</section>`).join('');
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
  const chip = (id, label) => `<button class="chip${fam === id ? ' on' : ''}" data-act="fam" data-v="${esc(id)}" aria-pressed="${fam === id}">${esc(label)}</button>`;
  return `<div class="wrap page">
    <header class="page-head"><h1>Super U</h1><p>${esc(STORE.name)}, ${esc(STORE.address)}.</p></header>
    <dl class="spec">
      <div><dt>Téléphone</dt><dd><span class="sel mono">${esc(STORE.phone)}</span> <button class="link" data-act="copytel">Copier</button></dd></div>
      <div><dt>Horaires</dt><dd><a class="link" href="${STORE.page}" target="_blank" rel="noopener">Page du magasin</a></dd></div>
      <div class="wide"><dt>À savoir</dt><dd>Les horaires changent souvent les 24 et 31 décembre. Comté à la coupe : le 22 ou le 23.</dd></div>
    </dl>
    <label class="search"><span class="sr">Chercher un fromage</span><input id="cat-q" type="search" placeholder="Chercher un fromage" value="${esc(S.q)}" autocomplete="off"></label>
    <div class="chips" role="group" aria-label="Familles">${chip('all', 'Tous')}${chip('mine', 'Mes 5 et remplaçants')}${chip('vache', 'Lait de vache')}${chip('local', 'Du coin')}${FAMILIES.map((f) => chip(f, f)).join('')}</div>
    <p class="small muted">${list.length} fromage${list.length > 1 ? 's' : ''} · gamme habituelle d’un Super U, prix indicatifs. <a class="link" href="${STORE.coursesU}" target="_blank" rel="noopener">Rayon sur Courses U</a></p>
    <ul class="lines catalog">${list.map(catalogRow).join('') || '<li class="muted">Aucun fromage ne correspond.</li>'}</ul>
  </div>`;
}
function catalogRow(c) {
  const n = S.extras[c.n] || 0;
  const ch = c.for ? cheeseById[c.for] : null;
  const tag = c.tag === 'choix' ? `<span class="tag strong">${dot(ch)}Choisi</span>` : c.tag === 'alt' ? `<span class="tag">Remplaçant ${esc(short(ch))}</span>` : c.tag === 'local' ? '<span class="tag">Du coin</span>' : '';
  const link = c.url || `https://www.coursesu.com/recherche?q=${encodeURIComponent(c.n)}`;
  return `<li class="line cat">
    <span class="l-main"><b>${esc(c.n)}</b><span class="tags">${c.aop ? '<span class="tag">AOP</span>' : ''}${tag}${c.m.includes('chèvre') ? '<span class="tag">Lait de chèvre</span>' : ''}${c.url ? '<span class="tag">Fiche Courses U</span>' : ''}</span>
      <small>${esc(c.b)} · ${esc(c.f)} · lait de ${esc(c.m)} · ${esc(c.s)}</small></span>
    <span class="l-side"><span class="mono">${esc(c.p)}</span>
      <a class="icon-btn" href="${link}" target="_blank" rel="noopener" aria-label="${esc(c.n)} sur Courses U">${IC.ext}</a>
      ${n ? `<span class="stepper small"><button data-act="extra" data-n="${esc(c.n)}" data-d="-1" aria-label="Retirer">${IC.minus}</button><b class="mono">${n}</b><button data-act="extra" data-n="${esc(c.n)}" data-d="1" aria-label="Ajouter">${IC.plus}</button></span>` : `<button class="icon-btn" data-act="extra" data-n="${esc(c.n)}" data-d="1" aria-label="Ajouter ${esc(c.n)} aux courses">${IC.plus}</button>`}</span>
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
    <div class="pl-stage${dir > 0 ? ' from-r' : dir < 0 ? ' from-l' : ''}" data-act="ptoggle">${action(st.a, r.look, st.liquid)}<span class="pl-act">${ACTION_LABEL[st.a] || ''}</span></div>
    <div class="pl-text">
      <span class="pl-num">Étape ${P.i + 1} sur ${r.steps.length}</span>
      <p>${esc(st.t)}</p>
      ${used.length ? `<p class="uses">${used.map((ing) => { const q = qtyFor(ing, r); return `<span>${fmtQty(ing, q)} ${esc(labelOf(ing, q))}</span>`; }).join('')}</p>` : ''}
      ${st.cue ? `<p class="cue"><b>Contrôle</b> ${esc(st.cue)}</p>` : ''}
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
function celebrate(msg) { toast(msg); }
// Aide à l'installation sur l'écran d'accueil de l'iPhone (Safari seulement).
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
function renderInstall() {
  const el = $('#install');
  const show = EMBED && isIOS && !standalone && !S.hideInstall && route().tab === 'plateau' && !route().recipe;
  el.hidden = !show;
  if (show) el.innerHTML = `<div class="inst-ic"><img src="icon-192.png" alt="" width="40" height="40"></div><p><b>Installe Plateau Givré</b><span>Touche ${IC.share} Partager dans Safari, puis « Sur l’écran d’accueil ». Ça marche aussi hors connexion.</span></p><button class="icon-btn small" data-act="hideinstall" aria-label="Masquer">${IC.close}</button>`;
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
  else if (a === 'ctab') { S.ctab = el.dataset.v; save(); rerender(); }
  else if (a === 'rfilter') { S.rfilter = el.dataset.v; save(); rerender(); }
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
  else if (a === 'menureset') { S.sel = [...MENU]; save(); rerender(); toast('Retour au menu proposé : quinze bouchées.'); }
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
    toast(el.checked ? `${NICK[id]} : au menu, ajouté aux courses.` : `${NICK[id]} : retiré du menu.`);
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

render();

// Hors ligne quand l'appli est installée (sans effet dans un aperçu qui n'autorise pas les service workers).
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
