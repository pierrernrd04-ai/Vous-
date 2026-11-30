/* FORGE · Application (état, calculs, pages, lecteur de séance). */
(() => {
  'use strict';
  const EX = window.FORGE_EX, EXM = Object.fromEntries(EX.map((e) => [e.id, e]));
  const CATS = window.FORGE_CATS, MUS = window.FORGE_MUSCLES, PG = window.ForgeProgram;
  const FOODS = window.FORGE_FOODS, RDA = window.FORGE_RDA, MICROS = window.FORGE_MICROS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (v, d = 0) => { const m = 10 ** d; return Math.round(v * m) / m; };
  const fmtN = (v, d = 0) => rnd(v, d).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: d });
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ───────────── Icônes ─────────────
  const IP = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
    dumb: 'M6.5 7.5h11M6.5 16.5h11M3 10v4M21 10v4M6.5 5v14M17.5 5v14',
    cal: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
    steps: 'M8.5 3c1.7 0 2.5 1.7 2.5 4s-1 4.5-2.5 4.5S6 10 6 7.5 6.8 3 8.5 3zM6.5 14h4l-.4 3.6a1.8 1.8 0 0 1-3.6 0zM15.5 7c1.7 0 2.5 1.7 2.5 4s-1 4.5-2.5 4.5S13 14 13 11.5 13.8 7 15.5 7zM13.5 18h4l-.4 1.6a1.8 1.8 0 0 1-3.4 0z',
    food: 'M12 7.5c-1.6-1.6-5-2.2-6.5 1C4 11.8 5 16.5 7.6 19.3c1.9 2 3.3 1.6 4.4 1 1.1.6 2.5 1 4.4-1C19 16.5 20 11.8 18.5 8.5 17 5.3 13.6 5.9 12 7.5zM12 7.5c0-2 1-3.6 3-4.5',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
    play: 'M7 4.8v14.4L19 12z', pause: 'M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z',
    next: 'M5 5.5v13l9.5-6.5zM18 5.5v13', prev: 'M19 5.5v13L9.5 12zM6 5.5v13',
    x: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
    flame: 'M12 21c4 0 7-2.7 7-6.5 0-3.3-2.3-5.3-3.7-7.2-.4 1.6-1.3 2.7-2.3 3.2C13.5 7 12 4.5 9.5 3c.3 3-1.7 5-3 6.8A7 7 0 0 0 5 14.5C5 18.3 8 21 12 21z',
    drop: 'M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z', check: 'M5 12.5l4.5 4.5L19 7.5',
    chr: 'M9 6l6 6-6 6', chl: 'M15 6l-6 6 6 6', chd: 'M6 9l6 6 6-6',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01',
    video: 'M3 6.5h12v11H3zM15 10.5l6-3v9l-6-3', timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 2M9 2h6',
    trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9.5 17h5',
    bolt: 'M13 2 4 14h7l-1 8 9-12h-7z', vol: 'M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11',
    mute: 'M4 9h4l5-4v14l-5-4H4zM17 9.5l5 5M22 9.5l-5 5', trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
    chart: 'M4 20V11M10 20V5M16 20v-6M21 20H3', scale: 'M5 4h14l2 16H3zM9 10a3 3 0 0 1 6 0M12 10l1.5-2',
    share: 'M12 3v12M7.5 7.5 12 3l4.5 4.5M5 13v7h14v-7', spark: 'M12 3l1.8 5.6L19.5 10l-5.7 1.6L12 17l-1.8-5.4L4.5 10l5.7-1.4z',
    dl: 'M12 3v12M7 10l5 5 5-5M5 21h14', ul: 'M12 21V9M7 14l5-5 5 5M5 3h14', refresh: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5',
    heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z', list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
    edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4', moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    watch: 'M8.5 6V3h7v3M8.5 18v3h7v-3M7.5 6h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM12 9.5V12l1.6 1.2',
  };
  const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24"${n === 'play' ? ' style="fill:currentColor;stroke:none"' : ''}><path d="${IP[n]}"/></svg>`;

  // ───────────── État ─────────────
  const KEY = 'forge.v1';
  const dk = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parseDk = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = parseDk(k); d.setDate(d.getDate() + n); return dk(d); };
  const daysBetween = (a, b) => Math.round((parseDk(b) - parseDk(a)) / 864e5);
  const DEF = () => ({
    v: 1,
    profile: { name: '', sex: 'h', age: 30, height: 178, weight: 80, goal: 74, deficit: 500, stepsGoal: 10000, rest: 30, voice: true, sound: true, stride: 0, start: dk(), onb: false },
    days: {}, weights: [], custom: [], mine: [], done: {}, test: {}, sess: {},
    watch: { rem: {}, live: true, end: true, push: false, mifit: false, faceAt: null, synced: 0, saved: [], design: { clock: 'top', a: 'defi', b: 'seance', full: false, accent: 'volt', bg: 'aura' } },
  });
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.v) { const d = DEF(); const w = Object.assign(d.watch, s.watch || {}); w.design = Object.assign(DEF().watch.design, (s.watch || {}).design || {}); return Object.assign(d, s, { profile: Object.assign(d.profile, s.profile || {}), watch: w }); }
    } catch (e) { /* stockage indisponible */ }
    return DEF();
  }
  let S = load();
  const UI = { cat: 'all', q: '', lvl: 0, planDay: 0, stepsDay: dk(), foodDay: dk(), hour: clamp(new Date().getHours(), 5, 23) };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Stockage plein ou bloqué : exporte tes données.'); } }
  const day = (k = dk()) => (S.days[k] = S.days[k] || { series: [], steps: {}, food: [], water: 0 });
  const peek = (k) => S.days[k] || { series: [], steps: {}, food: [], water: 0 };

  // ───────────── Calculs ─────────────
  const P = () => S.profile;
  const W = () => +P().weight || 75;
  const kcalMin = (met) => (met * 3.5 * W()) / 200;
  const kcal3 = (e) => kcalMin(e.met) * 3;
  const bmr = () => { const p = P(); return 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'f' ? -161 : 5); };
  const stride = () => (+P().stride > 0 ? +P().stride / 100 : (P().height * 0.45) / 100);
  const WALK_KMH = 6, WALK_MET = 4.5; // marche à 6 km/h (Compendium of Physical Activities)
  /** Calories d'une marche : durée saisie (ou estimée depuis les pas) à 6 km/h. */
  function walkInfo(steps, min) {
    const mn = min > 0 ? min : ((steps * stride()) / 1000 / WALK_KMH) * 60;
    return { steps, min: mn, km: (WALK_KMH * mn) / 60, kcal: kcalMin(WALK_MET) * mn, net: kcalMin(WALK_MET - 1) * mn };
  }
  const stepsInfo = (n) => walkInfo(n, 0);
  const walksOf = (k) => peek(k).walks || [];
  const legacySteps = (k) => Object.values(peek(k).steps || {}).reduce((a, b) => a + (+b || 0), 0);
  const stepsOf = (k) => walksOf(k).reduce((a, w) => a + (+w.s || 0), 0) + legacySteps(k);
  function walkTotals(k) {
    const t = { steps: 0, min: 0, km: 0, kcal: 0, net: 0 };
    const add = (x) => { t.steps += x.steps; t.min += x.min; t.km += x.km; t.kcal += x.kcal; t.net += x.net; };
    walksOf(k).forEach((w) => add(walkInfo(+w.s || 0, +w.m || 0)));
    const lg = legacySteps(k); if (lg) add(walkInfo(lg, 0));
    return t;
  }
  function workoutOf(k) {
    let kc = 0, net = 0, sec = 0;
    for (const s of peek(k).series) { const e = EXM[s.ex]; if (!e) continue; kc += kcalMin(e.met) * s.sec / 60; net += kcalMin(e.met - 1) * s.sec / 60; sec += s.sec; }
    return { n: peek(k).series.length, kc, net, sec };
  }
  const allFoods = () => FOODS.concat(S.custom || []);
  const foodById = (id) => allFoods().find((f) => f.id === id);
  const NUTS = ['kc', 'p', 'g', 'su', 'l', 'ag', 'fi', 'sl', ...MICROS.map((m) => m.k)];
  function foodTotals(k) {
    const t = Object.fromEntries(NUTS.map((n) => [n, 0]));
    for (const it of peek(k).food) { const f = foodById(it.f); if (!f) continue; for (const n of NUTS) t[n] += ((f.v[n] || 0) * it.g) / 100; }
    t.na = t.sl * 400;
    return t;
  }
  const rda = (k) => { const v = RDA[k]; return Array.isArray(v) ? v[P().sex === 'f' ? 1 : 0] : v; };
  const PLAN_MET = 4.4;
  function targets() {
    const base = bmr() * 1.2;
    const plannedWorkout = kcalMin(PLAN_MET - 1) * 60;
    const plannedSteps = stepsInfo(P().stepsGoal).net;
    const floor = Math.max(bmr(), P().sex === 'f' ? 1200 : 1500);
    const kc = Math.round(Math.max(floor, base + plannedWorkout + plannedSteps - P().deficit) / 10) * 10;
    const p = Math.round(W() * 2), l = Math.round(Math.max(W() * 0.8, (kc * 0.25) / 9));
    const g = Math.max(80, Math.round((kc - p * 4 - l * 9) / 4));
    const water = Math.round((W() * 35 + 750) / 250) * 250;
    return { base, kc, p, l, g, fi: 30, sl: 5, su: 50, water, floor };
  }
  function balance(k) {
    const w = workoutOf(k), st = walkTotals(k), ft = foodTotals(k);
    const spent = bmr() * 1.2 + w.net + st.net;
    return { inK: ft.kc, spent, bal: ft.kc - spent, w, st, ft };
  }
  const challengeDay = () => clamp(daysBetween(P().start, dk()) + 1, 1, 22);
  const didTrain = (k) => !!(S.sess && S.sess[k]) || peek(k).series.length > 0;
  function streak() {
    let n = 0, k = dk();
    if (!didTrain(k)) k = addDays(k, -1);
    while (didTrain(k)) { n++; k = addDays(k, -1); }
    return n;
  }
  const dayLabel = (k) => {
    const t = dk();
    if (k === t) return "Aujourd'hui";
    if (k === addDays(t, -1)) return 'Hier';
    return parseDk(k).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  };
  const musNames = (arr) => arr.map((m) => MUS[m]).filter(Boolean);
  const exMus = (e) => ({ p: e.m.p, s: e.m.s });

  // ───────────── Petits composants ─────────────
  function ring(pct, color, sz = 60, sw = 7, inner = '') {
    const r = (sz - sw) / 2, c = 2 * Math.PI * r, off = c * (1 - clamp(pct, 0, 1));
    return `<div class="ico"><svg viewBox="0 0 ${sz} ${sz}" style="width:${sz}px;height:${sz}px"><circle class="tr" cx="${sz / 2}" cy="${sz / 2}" r="${r}" style="stroke-width:${sw}"/><circle class="pg" cx="${sz / 2}" cy="${sz / 2}" r="${r}" style="stroke:${color};stroke-width:${sw};stroke-dasharray:${c};stroke-dashoffset:${c}" data-off="${off}"/></svg>${inner}</div>`;
  }
  const pbar = (pct, cls = '') => `<div class="pbar ${cls}"><i data-w="${clamp(pct, 0, 1) * 100}"></i></div>`;
  const lvl = (n) => `<span class="lvl" title="Niveau ${n}">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const LVL = ['', 'Débutant', 'Intermédiaire', 'Avancé'];
  const catName = (id) => (CATS.find((c) => c.id === id) || {}).n || '';
  function animateIn(root) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      $$('[data-off]', root).forEach((c) => { c.style.strokeDashoffset = c.dataset.off; });
      $$('[data-w]', root).forEach((b) => { b.style.width = b.dataset.w + '%'; });
      $$('[data-count]', root).forEach(countUp);
    }));
  }
  function countUp(el) {
    const to = +el.dataset.count, dec = +(el.dataset.dec || 0), t0 = performance.now(), dur = 900;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmtN(to * e, dec); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  const lazyIO = typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { lazyIO.unobserve(e.target); mountFig(e.target); } }), { rootMargin: '200px' })
    : null;
  function mountFig(el) {
    if (el.__m) return; el.__m = 1;
    const e = EXM[el.dataset.fig]; if (!e) return;
    el.__fig = window.ForgeAnim.mount(el, e.id, exMus(e), { mini: el.dataset.mini === '1', phase: Math.random(), label: el.dataset.label !== '0' && el.dataset.mini !== '1' });
  }
  function mountFigs(root) { $$('[data-fig]', root).forEach((el) => { if (el.dataset.lazy === '1' && lazyIO) lazyIO.observe(el); else mountFig(el); }); }

  /** 3D (three.js) si disponible, sinon 2D. Le module 3D peut arriver après : on bascule alors en 3D. */
  function mountBest(host, id, mus, opt = {}) {
    const w = {
      inst: null, is3d: false, speed: opt.speed || 1, playing: opt.autoplay !== false, dead: false,
      play() { this.playing = true; if (this.inst) this.inst.play(); },
      pause() { this.playing = false; if (this.inst) this.inst.pause(); },
      toggle() { if (this.playing) this.pause(); else this.play(); return this.playing; },
      setSpeed(sp) { this.speed = sp; if (this.inst) this.inst.setSpeed(sp); },
      setView(v) { if (this.inst && this.inst.setView) this.inst.setView(v); },
      destroy() { this.dead = true; if (this.inst) this.inst.destroy(); },
    };
    const try3d = () => {
      if (w.dead || w.is3d || !window.Forge3D || opt.force2d) return false;
      const i = window.Forge3D.mount(host, id, mus, Object.assign({}, opt, { speed: w.speed, autoplay: w.playing }));
      if (!i) return false;
      if (w.inst) w.inst.destroy();
      w.inst = i; w.is3d = true; host.classList.add('is3d');
      return true;
    };
    if (!try3d()) {
      w.inst = window.ForgeAnim.mount(host, id, mus, opt);
      if (!window.Forge3D && !opt.force2d) window.addEventListener('forge3d-ready', try3d, { once: true });
    }
    return w;
  }

  let toastT = 0;
  function toast(msg, icon = 'check') {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.innerHTML = `${ic(icon, 's')}<span>${esc(msg)}</span>`;
    requestAnimationFrame(() => t.classList.add('in'));
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('in'), 2600);
  }
  function confirmBox(title, text, ok = 'Confirmer') {
    return new Promise((res) => {
      const d = document.createElement('div'); d.className = 'dlg';
      d.innerHTML = `<div class="box"><h3>${esc(title)}</h3><p>${esc(text)}</p><div class="row"><button class="btn sec2 full" data-r="0">Annuler</button><button class="btn pri full" data-r="1">${esc(ok)}</button></div></div>`;
      d.addEventListener('click', (ev) => { const b = ev.target.closest('[data-r]'); if (b || ev.target === d) { d.remove(); res(b ? b.dataset.r === '1' : false); } });
      document.body.appendChild(d);
    });
  }

  // Feuille modale
  let sheetStack = [];
  function openSheet({ title = '', body = '', foot = '', full = false, cls = '', onClose }) {
    const ov = document.createElement('div'); ov.className = 'ov';
    const sh = document.createElement('div'); sh.className = `sheet ${full ? 'full' : ''} ${cls}`;
    sh.innerHTML = `<div class="grab"></div><div class="sh-h"><h2>${title}</h2><button class="icbtn" data-close aria-label="Fermer">${ic('x', 's')}</button></div><div class="sh-b">${body}</div>${foot ? `<div class="sh-f">${foot}</div>` : ''}`;
    document.body.append(ov, sh);
    const entry = { ov, sh, onClose };
    sheetStack.push(entry);
    requestAnimationFrame(() => { ov.classList.add('in'); sh.classList.add('in'); });
    ov.addEventListener('click', () => closeSheet(entry));
    sh.querySelector('[data-close]').addEventListener('click', () => closeSheet(entry));
    // glisser vers le bas pour fermer
    let y0 = null;
    const grab = sh.querySelector('.grab'), head = sh.querySelector('.sh-h');
    [grab, head].forEach((g) => {
      g.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; sh.style.transition = 'none'; }, { passive: true });
      g.addEventListener('touchmove', (e) => { if (y0 == null) return; const dy = Math.max(0, e.touches[0].clientY - y0); sh.style.transform = `translateY(${dy}px)`; }, { passive: true });
      g.addEventListener('touchend', (e) => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; sh.style.transition = ''; sh.style.transform = ''; y0 = null; if (dy > 110) closeSheet(entry); });
    });
    document.body.style.overflow = 'hidden';
    return sh;
  }
  function closeSheet(entry) {
    entry = entry || sheetStack[sheetStack.length - 1];
    if (!entry) return;
    sheetStack = sheetStack.filter((s) => s !== entry);
    entry.ov.classList.remove('in'); entry.sh.classList.remove('in');
    $$('svg.fig', entry.sh).forEach((s) => s.__fig && s.__fig.destroy());
    $$('canvas.f3d', entry.sh).forEach((c) => c.__inst && c.__inst.destroy());
    setTimeout(() => { entry.ov.remove(); entry.sh.remove(); }, 420);
    if (!sheetStack.length) document.body.style.overflow = '';
    if (entry.onClose) entry.onClose();
  }

  // ───────────── Routage ─────────────
  const app = $('#app');
  const NAV = [['home', 'Accueil', 'home'], ['ex', 'Exercices', 'dumb'], ['plan', 'Défi 21 j', 'cal'], ['steps', 'Marche', 'steps'], ['food', 'Nutrition', 'food']];
  const route = () => (location.hash.replace(/^#\/?/, '') || 'home').split(/[/?&]/)[0];
  function renderNav() {
    const n = $('#nav'), r = route();
    n.innerHTML = `<div class="in">${NAV.map(([id, l, i]) => `<a href="#${id}" class="${r === id ? 'on' : ''}">${ic(i)}<span>${l}</span></a>`).join('')}</div>`;
  }
  const PAGES = {};
  function render(keepScroll) {
    const r = PAGES[route()] ? route() : 'home';
    const y = window.scrollY;
    app.innerHTML = `<div class="page">${PAGES[r]()}</div>`;
    renderNav();
    mountFigs(app); animateIn(app);
    if (PAGES[r].after) PAGES[r].after();
    window.scrollTo(0, keepScroll ? y : 0);
  }
  window.addEventListener('hashchange', () => render());
  const refresh = () => render(true);

  // Délégation des actions
  const ACT = {};
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const fn = ACT[el.dataset.act];
    if (fn) { ev.preventDefault(); fn(el, ev); }
  });

  // ───────────── ACCUEIL ─────────────
  function greet() { const h = new Date().getHours(); return h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir'; }
  PAGES.home = () => {
    const k = dk(), cd = challengeDay(), t = targets(), b = balance(k);
    const inChallenge = cd <= 21, dPlan = PG.day(Math.min(cd, 21));
    const w = b.w, steps = stepsOf(k), water = peek(k).water || 0;
    const tipIdx = (daysBetween('2026-01-01', k) % PG.TIPS.length + PG.TIPS.length) % PG.TIPS.length;
    const cheer = PG.CHEERS[(daysBetween('2026-01-01', k) * 7) % PG.CHEERS.length];
    const hasFood = peek(k).food.length > 0, fat = hasFood ? Math.max(0, -b.bal) / 7.7 : 0;
    const name = P().name ? `, ${esc(P().name)}` : '';
    const week = [...Array(7)].map((_, i) => addDays(k, i - 6));
    const heroEx = (dPlan.series.find((s) => ['pecs', 'epaules', 'bras', 'dos'].includes(EXM[s.ex].cat) && EXM[s.ex].pompe && s.fmt !== 'test') || {}).ex || 'pompe_classique';
    return `
    <header class="top"><div><div class="sub">${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</div><h1>${greet()}${name}</h1></div>
      <div class="row" style="gap:8px"><button class="icbtn" data-act="go" data-r="watch" aria-label="Montre" style="border-radius:50%;width:42px;height:42px">${ic('watch', 's')}</button><button class="avatar" data-act="go" data-r="me" aria-label="Profil">${P().name ? esc(P().name[0].toUpperCase()) : ic('user', 's')}</button></div></header>
    <div class="stg">
      <section class="card hero" style="--i:0">
        <div class="fig-wrap" id="heroSlot" data-ex="${heroEx}"></div>
        <div class="k">${inChallenge ? `Jour ${cd} / 21 · ${dPlan.phase.n}` : 'Défi terminé 🏆'}</div>
        <h2 style="max-width:62%">${inChallenge ? esc(dPlan.t.n) : 'Relance un nouveau défi'}</h2>
        <div class="meta"><span>${ic('timer', 'xs')} 20 × 3 min</span><span>${ic('flame', 'xs')} ≈ ${fmtN(dPlan.series.reduce((a, s) => a + kcal3(EXM[s.ex]), 0))} kcal</span><span>${ic('steps', 'xs')} ${fmtN(dPlan.steps)} pas</span></div>
        <div class="row" style="margin-bottom:12px"><div style="flex:1">${pbar(w.n / 20)}</div><b class="small">${w.n}/20 séries</b></div>
        ${inChallenge ? `<button class="btn pri full glow" data-act="startDay" data-n="${cd}">${ic('play', 's')} ${S.resume && S.resume.n === cd && S.resume.d === k ? `Reprendre à la série ${S.resume.i + 1}` : S.done[cd] ? 'Refaire la séance du jour' : 'Lancer la séance du jour'}</button>`
          : `<button class="btn pri full" data-act="restart">${ic('refresh', 's')} Recommencer un défi de 21 jours</button>`}
      </section>
      <div class="rings" style="--i:1">
        <button class="ring" data-act="go" data-r="plan">${ring(w.n / 20, 'var(--volt)', 60, 7, ic('bolt'))}<div><b>${w.n}/20</b><span>Séries</span></div></button>
        <button class="ring" data-act="go" data-r="steps">${ring(steps / P().stepsGoal, 'var(--cyan)', 60, 7, ic('steps'))}<div><b>${steps >= 1000 ? fmtN(steps / 1000, 1) + 'k' : steps}</b><span>Pas</span></div></button>
        <button class="ring" data-act="go" data-r="food">${ring(b.inK / t.kc, b.inK > t.kc ? 'var(--bad)' : 'var(--vio)', 60, 7, ic('food'))}<div><b>${fmtN(b.inK)}</b><span>kcal</span></div></button>
        <button class="ring" data-act="water">${ring(water / t.water, 'var(--cyan)', 60, 7, ic('drop'))}<div><b>${fmtN(water / 1000, 1)} L</b><span>Eau</span></div></button>
      </div>
      <div class="sp"></div>
      ${journalHtml(k, 2)}
      <section class="card" style="--i:2">
        <div class="row sb" style="margin-bottom:4px"><h2>Mes séances</h2><span class="tag volt">${ic('flame', 'xs')} ${streak()} j d'affilée</span></div>
        <p class="small muted" style="margin:0 0 10px">Touche les jours où tu as fait ta séance.</p>
        ${calHtml()}
      </section>
      <button class="card wcard" data-act="go" data-r="watch" style="--i:2">
        <div class="wmini"><canvas id="homeFace" width="432" height="514"></canvas></div>
        <div style="flex:1;min-width:0;text-align:left"><div class="tiny" style="color:var(--volt);font-weight:800;letter-spacing:.06em">REDMI WATCH 6</div><b>Cadran, rappels et notifications</b>
          <div class="small muted">${(() => { const n = reminderList().filter((r) => r.on).length, nx = todayReminders()[0]; return `${n} rappels actifs${nx ? ` · prochain à ${nx.hm} : ${esc(nx.n)}` : ''}`; })()}</div></div>${ic('chr', 's')}
      </button>
      <section class="card" style="--i:3">
        <div class="row sb" style="margin-bottom:14px"><h2>Bilan énergétique</h2>${hasFood ? `<span class="tag ${b.bal <= 0 ? 'volt' : 'fire'}">${b.bal <= 0 ? 'Déficit' : 'Surplus'}</span>` : '<span class="tag">Repas à saisir</span>'}</div>
        <div class="bal"><div><b class="num" data-count="${Math.round(b.inK)}">0</b><span>Apports</span></div><i>−</i><div><b class="num" data-count="${Math.round(b.spent)}">0</b><span>Dépense</span></div><i>=</i><div><b class="num" style="color:${!hasFood ? 'var(--dim)' : b.bal <= 0 ? 'var(--volt)' : 'var(--fire)'}">${hasFood ? (b.bal > 0 ? '+' : '') + fmtN(b.bal) : '—'}</b><span>Bilan</span></div></div>
        <hr class="sep"><div class="row sb small"><span class="muted">Séance (${fmtN(w.sec / 60)} min)</span><b>${fmtN(w.kc)} kcal</b></div>
        <div class="row sb small" style="margin-top:6px"><span class="muted">Marche (${fmtN(b.st.min)} min · ${fmtN(b.st.km, 1)} km à 6 km/h)</span><b>${fmtN(b.st.kcal)} kcal</b></div>
        <div class="row sb small" style="margin-top:6px"><span class="muted">Graisse estimée brûlée aujourd'hui</span><b style="color:var(--volt)">${hasFood ? `≈ ${fmtN(fat)} g` : 'ajoute tes repas'}</b></div>
        <p class="tiny dim" style="margin:10px 0 0">Dépense = métabolisme de base × 1,2 + calories nettes de la séance et de la marche. Objectif : ${fmtN(t.kc)} kcal/j pour un déficit de ${P().deficit} kcal.</p>
      </section>
      <section class="card" style="--i:3"><div class="quote">${esc(cheer)}</div></section>
      <section class="card" style="--i:4"><div class="tipcard"><div class="b">${ic('spark')}</div><div><h3 style="margin-bottom:4px">Conseil du coach</h3><div class="small" style="color:var(--tx2)">${esc(PG.TIPS[tipIdx])}</div></div></div></section>

      <div class="qa" style="--i:6">
        <button data-act="go" data-r="food"><div class="b" style="background:var(--vio-bg);color:var(--vio)">${ic('plus')}</div>Repas</button>
        <button data-act="go" data-r="steps"><div class="b" style="background:var(--cyan-bg);color:var(--cyan)">${ic('steps')}</div>Ajouter des pas</button>
        <button data-act="go" data-r="ex"><div class="b" style="background:var(--fire-bg);color:var(--fire)">${ic('dumb')}</div>80 exercices</button>
      </div>
    </div>`;
  };
  const HERO = { id: null, el: null, inst: null };
  PAGES.home.after = () => {
    const cv = $('#homeFace'); if (cv) window.ForgeWatch.render(cv, S.watch.design, faceData(), { ghost: true }).catch(() => {});
    const slot = $('#heroSlot');
    if (slot) {
      const id = slot.dataset.ex;
      const alive = HERO.inst && HERO.inst.inst && !HERO.inst.inst.disposed;
      if (HERO.id !== id || !HERO.el || !alive) {
        if (HERO.inst) HERO.inst.destroy();
        HERO.el = document.createElement('div'); HERO.el.className = 'herofig'; HERO.id = id;
        slot.appendChild(HERO.el);
        HERO.inst = mountBest(HERO.el, id, exMus(EXM[id]), { mini: true, view: 'cinema', label: false, persist: true });
      } else slot.appendChild(HERO.el);
    }
  };
  ACT.go = (el) => { location.hash = '#' + el.dataset.r; };
  ACT.water = () => { const d = day(); d.water = (d.water || 0) + 250; save(); toast(`+250 ml · ${fmtN(d.water / 1000, 2)} L aujourd'hui`, 'drop'); refresh(); };
  ACT.restart = async () => { if (await confirmBox('Nouveau défi', 'Le défi de 21 jours recommence aujourd\'hui. Ton historique est conservé.', 'Recommencer')) { P().start = dk(); S.done = {}; save(); refresh(); toast('Nouveau défi lancé. Jour 1 !', 'bolt'); } };

  // ───────────── CALENDRIER DES SÉANCES ─────────────
  const SESS_MSG = ['Séance validée, bravo ! 🔥', '+1 ! Ton dos en V se construit 💪', 'Régularité = résultats. Continue ! ⚡', 'Encore un jour gagné 🏆', 'Tu es en feu ! 🔥', 'Fier de toi, champion 💥', 'Une brique de plus vers tes abdos 🧱'];
  const sessDays = () => Object.keys(S.sess || {}).filter((k) => S.sess[k]).sort();
  function bestStreak() { let best = 0, cur = 0, prev = null; for (const d of sessDays()) { cur = prev && addDays(prev, 1) === d ? cur + 1 : 1; best = Math.max(best, cur); prev = d; } return best; }
  function calHtml() {
    const today = dk(), ym = UI.calMonth || today.slice(0, 7), [y, m] = ym.split('-').map(Number);
    const first = new Date(y, m - 1, 1), nDays = new Date(y, m, 0).getDate(), offset = (first.getDay() + 6) % 7;
    let cells = '';
    for (let i = 0; i < offset; i++) cells += '<span></span>';
    for (let d = 1; d <= nDays; d++) {
      const k = `${ym}-${String(d).padStart(2, '0')}`, on = !!(S.sess && S.sess[k]), fut = k > today;
      cells += `<button class="${on ? 'on' : ''} ${k === today ? 'today' : ''} ${UI.justOn === k ? 'pop' : ''}" ${fut ? 'disabled' : ''} data-act="sessToggle" data-k="${k}" aria-label="${d}${on ? ', séance faite' : ''}">${on ? '<i>🔥</i>' : ''}<b>${d}</b></button>`;
    }
    const monthN = sessDays().filter((k) => k.startsWith(ym)).length;
    const label = first.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    return `<div class="scal">
      <div class="scal-h"><button data-act="calNav" data-d="-1" aria-label="Mois précédent">${ic('chl', 's')}</button><b>${label}</b><button data-act="calNav" data-d="1" aria-label="Mois suivant" ${ym >= today.slice(0, 7) ? 'disabled' : ''}>${ic('chr', 's')}</button></div>
      <div class="scal-w">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x) => `<span>${x}</span>`).join('')}</div>
      <div class="scal-g">${cells}</div>
      <div class="scal-s"><div><b>${monthN}</b><span>ce mois-ci</span></div><div><b>${streak()}</b><span>jours d'affilée</span></div><div><b>${Math.max(bestStreak(), streak())}</b><span>record</span></div><div><b>${sessDays().length}</b><span>au total</span></div></div>
    </div>`;
  }
  ACT.sessToggle = (el) => {
    const k = el.dataset.k; if (k > dk()) return;
    S.sess = S.sess || {};
    if (S.sess[k]) { delete S.sess[k]; UI.justOn = null; save(); refresh(); toast('Jour retiré du calendrier', 'minus'); return; }
    S.sess[k] = 1; UI.justOn = k; save();
    const r = el.getBoundingClientRect();
    refresh();
    const st = streak();
    toast(`${pick(SESS_MSG)}${st > 1 ? ` · ${st} j d'affilée` : ''}`, 'flame');
    confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, n: 70 });
    setTimeout(() => { UI.justOn = null; }, 900);
  };
  ACT.calNav = (el) => {
    const ym = UI.calMonth || dk().slice(0, 7), [y, m] = ym.split('-').map(Number), d = new Date(y, m - 1 + +el.dataset.d, 1);
    const nk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (nk > dk().slice(0, 7)) return;
    UI.calMonth = nk; refresh();
  };

  // ───────────── SÉRIES FAITES (journal du jour) ─────────────
  function logManual(id, n) { const d = day(); for (let i = 0; i < n; i++) d.series.push({ ex: id, fmt: EXM[id].fmt, sec: 180, t: Date.now() + i, src: 'm' }); save(); }
  function unlogOne(id) { const d = day(); for (let i = d.series.length - 1; i >= 0; i--) if (d.series[i].ex === id) { d.series.splice(i, 1); break; } save(); }
  function logBoxHtml(id) {
    const e = EXM[id], n = peek(dk()).series.filter((x) => x.ex === id).length, k3 = kcal3(e);
    return `<div class="row sb"><div><b>J'ai fait cet exercice</b><div class="tiny muted">1 série = 3 min · ${fmtN(k3)} kcal</div></div>${n ? `<span class="tag volt">${n} aujourd'hui</span>` : ''}</div>
      <div class="logbtns">${[1, 2, 3, 4, 5].map((v) => `<button data-log="${v}"><b>${v}</b><span>série${v > 1 ? 's' : ''}</span></button>`).join('')}</div>
      ${n ? `<div class="row sb small"><span class="muted">Aujourd'hui : <b style="color:var(--tx)">${n * 3} min</b> · <b style="color:var(--fire)">${fmtN(n * k3)} kcal</b></span><button class="link" data-unlog="1">Retirer 1 série</button></div>` : ''}`;
  }
  function dayLog(k) {
    const by = {}, sc = {}; let sec = 0, kc = 0, n = 0;
    for (const x of peek(k).series) {
      const e = EXM[x.ex]; if (!e) continue;
      const g = (by[x.ex] = by[x.ex] || { ex: x.ex, n: 0, sec: 0, kc: 0 }), kk = (kcalMin(e.met) * x.sec) / 60, w = x.sec / 180;
      g.n++; g.sec += x.sec; g.kc += kk; sec += x.sec; kc += kk; n++;
      e.m.p.forEach((m) => { sc[m] = (sc[m] || 0) + 2 * w; }); e.m.s.forEach((m) => { sc[m] = (sc[m] || 0) + w; });
    }
    return { groups: Object.values(by).sort((a, b) => b.n - a.n), sec, kc, n, top: Object.entries(sc).sort((a, b) => b[1] - a[1]) };
  }
  function journalHtml(k, i = 0) {
    const L = dayLog(k);
    if (!L.n) return `<section class="card journal" style="--i:${i}"><div class="row sb"><h2>Ton sport du jour</h2><span class="tag">0 min</span></div><p class="small muted" style="margin:6px 0 12px">Ouvre un exercice et touche <b>1 série</b>, <b>2 séries</b>… FORGE calcule tes minutes de sport, tes calories et le muscle que tu as le plus travaillé.</p><button class="btn sec2 full" data-act="go" data-r="ex">${ic('dumb', 's')} Choisir un exercice</button></section>`;
    const topM = L.top.slice(0, 4).map((x) => x[0]), secM = L.top.slice(4, 10).map((x) => x[0]);
    return `<section class="card journal" style="--i:${i}">
      <div class="row sb"><h2>Ton sport du jour</h2><span class="tag fire">${ic('flame', 'xs')} ${fmtN(L.kc)} kcal</span></div>
      <div class="jstats"><div><b data-count="${Math.round(L.sec / 60)}">0</b><span>minutes de sport</span></div><div><b>${L.n}</b><span>séries</span></div><div><b style="color:var(--fire)">${fmtN(L.kc)}</b><span>kcal brûlées</span></div></div>
      <div class="jtop"><div class="jbody">${window.ForgeBody.svg({ p: topM, s: secM }, { labels: false })}</div>
        <div style="min-width:0"><div class="tiny muted" style="font-weight:800;letter-spacing:.06em">MUSCLE LE PLUS TRAVAILLÉ</div><div class="jm">${esc(MUS[L.top[0][0]])}</div>
        <div class="mlist">${topM.slice(1).map((m) => `<span class="p">${esc(MUS[m])}</span>`).join('')}${secM.slice(0, 2).map((m) => `<span class="s">${esc(MUS[m])}</span>`).join('')}</div></div></div>
      <div class="jlist">${L.groups.map((g) => `<div class="jrow"><button class="tx" data-act="openEx" data-id="${g.ex}"><b>${esc(EXM[g.ex].n)}</b><span>${g.n} série${g.n > 1 ? 's' : ''} · ${fmtN(g.sec / 60)} min · ${fmtN(g.kc)} kcal</span></button><button class="icbtn sm" data-act="unlog" data-id="${g.ex}" aria-label="Retirer une série">${ic('minus', 'xs')}</button><button class="icbtn sm" data-act="relog" data-id="${g.ex}" aria-label="Ajouter une série">${ic('plus', 'xs')}</button></div>`).join('')}</div>
    </section>`;
  }
  ACT.unlog = (el) => { unlogOne(el.dataset.id); refresh(); toast('1 série retirée', 'minus'); };
  ACT.relog = (el) => { logManual(el.dataset.id, 1); refresh(); toast(`+1 série · ${fmtN(kcal3(EXM[el.dataset.id]))} kcal 🔥`, 'flame'); };

  // ───────────── BIBLIOTHÈQUE ─────────────
  function filteredEx() {
    const q = UI.q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return EX.filter((e) => {
      if (UI.cat === 'pompe' && !e.pompe) return false;
      if (UI.cat !== 'all' && UI.cat !== 'pompe' && e.cat !== UI.cat) return false;
      if (UI.lvl && e.lvl !== UI.lvl) return false;
      if (q) { const hay = (e.n + ' ' + musNames([...e.m.p, ...e.m.s]).join(' ') + ' ' + catName(e.cat)).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); if (!hay.includes(q)) return false; }
      return true;
    });
  }
  function exCard(e, i) {
    return `<button class="excard" data-act="openEx" data-id="${e.id}" style="--i:${Math.min(i, 12)}">
      <div class="pv"><div data-fig="${e.id}" data-mini="1" data-lazy="1" style="position:absolute;inset:0"></div>
        <span class="kc">${ic('flame', 'xs')}${fmtN(kcal3(e))} kcal</span>${e.pompe ? '<span class="pp tag volt">Pompe</span>' : ''}</div>
      <div class="bd"><div class="nm">${esc(e.n)}</div><div class="ms">${esc(musNames(e.m.p).slice(0, 3).join(' · '))}</div><div class="row sb">${lvl(e.lvl)}<span class="tiny dim">${esc(catName(e.cat))}</span></div></div></button>`;
  }
  function gridHtml() {
    const list = filteredEx();
    return list.length ? `<div class="exgrid stg">${list.map(exCard).join('')}</div>` : `<div class="empty">Aucun exercice ne correspond.<br><button class="link" data-act="clearFilter">Tout afficher</button></div>`;
  }
  PAGES.ex = () => {
    const counts = Object.fromEntries(CATS.map((c) => [c.id, EX.filter((e) => e.cat === c.id).length]));
    return `<header class="top"><div><div class="sub">Bibliothèque</div><h1>Exercices</h1></div><span class="tag fire">${ic('flame', 'xs')} kcal / 3 min</span></header>
    ${(() => { const L = dayLog(dk()); return L.n ? `<button class="todaybar" data-act="go" data-r="home"><span class="tb-i">${ic('flame', 's')}</span><span><b>${fmtN(L.sec / 60)} min · ${fmtN(L.kc)} kcal</b><span>${L.n} séries · surtout ${esc(MUS[L.top[0][0]]).toLowerCase()}</span></span>${ic('chr', 's')}</button>` : `<div class="todaybar idle"><span class="tb-i">${ic('dumb', 's')}</span><span><b>Ouvre un exercice</b><span>puis touche « 1 série », « 2 séries »… pour suivre ta journée</span></span></div>`; })()}
    <div class="search">${ic('search', 's')}<input id="q" type="search" placeholder="Pompe, dos, obliques, triceps…" value="${esc(UI.q)}" autocomplete="off"></div>
    <div class="chips" id="cats">
      <button class="chip ${UI.cat === 'all' ? 'on' : ''}" data-act="cat" data-c="all">Tout <span class="n">${EX.length}</span></button>
      <button class="chip ${UI.cat === 'pompe' ? 'on' : ''}" data-act="cat" data-c="pompe">💪 Pompes <span class="n">${EX.filter((e) => e.pompe).length}</span></button>
      ${CATS.map((c) => `<button class="chip ${UI.cat === c.id ? 'on' : ''}" data-act="cat" data-c="${c.id}">${esc(c.n)} <span class="n">${counts[c.id]}</span></button>`).join('')}
    </div>
    <div class="seg" style="margin-top:10px">${['Tous niveaux', 'Débutant', 'Inter.', 'Avancé'].map((l, i) => `<button class="${UI.lvl === i ? 'on' : ''}" data-act="lvl" data-l="${i}">${l}</button>`).join('')}</div>
    <p class="tiny dim" style="margin:10px 2px 0">Calories pour 3 min à intensité modérée, calculées pour ${fmtN(W())} kg (modifiable dans ton profil).</p>
    <div id="grid">${gridHtml()}</div>`;
  };
  PAGES.ex.after = () => {
    const q = $('#q');
    q.addEventListener('input', () => { UI.q = q.value; const g = $('#grid'); g.innerHTML = gridHtml(); mountFigs(g); });
  };
  ACT.cat = (el) => { UI.cat = el.dataset.c; refresh(); };
  ACT.lvl = (el) => { UI.lvl = +el.dataset.l; refresh(); };
  ACT.clearFilter = () => { UI.cat = 'all'; UI.q = ''; UI.lvl = 0; refresh(); };

  // Fiche exercice
  ACT.openEx = (el) => openEx(el.dataset.id);
  function openEx(id) {
    const e = EXM[id]; if (!e) return;
    if (sheetStack.length) closeSheet();
    const k3 = kcal3(e), fmt = PG.FORMATS[e.fmt] || PG.FORMATS['40/20'];
    const reg = e.reg && EXM[e.reg], prog = e.prog && EXM[e.prog];
    const yt = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(e.n + ' exercice poids du corps technique');
    const body = `
      <div class="row wrap" style="gap:6px;margin-bottom:10px"><span class="tag">${esc(catName(e.cat))}</span>${e.pompe ? '<span class="tag volt">Variante de pompe</span>' : ''}<span class="tag">${lvl(e.lvl)} ${LVL[e.lvl]}</span>${e.eq ? `<span class="tag cyan">${esc(e.eq)}</span>` : ''}</div>
      <div class="stage stage3d"><div id="bigfig" style="position:absolute;inset:0"></div>
        <div class="tag3d"><i></i>3D temps réel</div>
        <div class="reps"><b id="repn">0</b><span>reps</span></div>
        <div class="hint">Glisse pour tourner autour du mannequin</div></div>
      <div class="row sb wrap" style="margin-top:10px;gap:8px"><button class="icbtn" id="pp" aria-label="Pause">${ic('pause', 's')}</button>
        <div class="viewbar" id="vb"><button data-v="34" class="on">3/4</button><button data-v="profil">Profil</button><button data-v="face">Face</button><button data-v="back">Dos</button><button data-v="top">Dessus</button></div>
        <div class="speed" id="spd"><button data-s="0.5">0,5×</button><button data-s="1" class="on">1×</button><button data-s="1.5">1,5×</button></div></div>
      <div class="logbox" id="logbox">${logBoxHtml(id)}</div>
      <div class="kpis">
        <div class="kpi fire"><b>${fmtN(k3)}</b><span>kcal / 3 min</span></div>
        <div class="kpi"><b>${fmtN(kcalMin(e.met), 1)}</b><span>kcal / min</span></div>
        <div class="kpi volt"><b>${fmtN(k3 * 20)}</b><span>kcal si 20 séries</span></div>
      </div>
      <div class="tabs" id="tabs"><button class="on" data-t="f">${ic('list', 'xs')} Fiche</button><button data-t="m">${ic('target', 'xs')} Muscles</button><button data-t="v">${ic('video', 'xs')} Vidéo</button></div>
      <div data-p="f">
        <p style="margin:0 0 14px;font-size:15.5px;line-height:1.5">${esc(e.d)}</p>
        <div class="card" style="background:var(--s2)"><h3>Exécution</h3><ol class="steps">${e.st.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
        <div class="grid2" style="margin-bottom:14px">
          <div class="kpi"><span>Respiration</span><div class="small" style="margin-top:4px">${esc(e.br)}</div></div>
          <div class="kpi"><span>Bloc de 3 min</span><div class="small" style="margin-top:4px"><b>${esc(fmt.n)}</b><br>${esc(e.rx)}</div></div>
        </div>
        <div class="coach">${ic('spark')}<div><b class="small" style="color:var(--volt)">Conseil du coach</b><div class="small" style="margin-top:3px">${esc(e.tip)}</div></div></div>
        <div class="card" style="background:var(--s2);margin-top:14px"><h3>Erreurs à éviter</h3><ul class="errs">${e.er.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>
        ${reg || prog ? `<div class="linkrow">${reg ? `<button data-act="openEx" data-id="${reg.id}"><span class="muted">← Plus facile</span><b>${esc(reg.n)}</b></button>` : '<span></span>'}${prog ? `<button data-act="openEx" data-id="${prog.id}"><span class="muted">Plus dur →</span><b>${esc(prog.n)}</b></button>` : ''}</div>` : ''}
        <p class="tiny dim" style="margin-top:14px">Calories : MET ${String(e.met).replace('.', ',')} (intensité modérée) × ${fmtN(W())} kg × 3 min. Estimation brute, métabolisme de repos inclus.</p>
      </div>
      <div data-p="m" hidden>
        <div class="card" style="background:var(--s2);padding:14px 10px">${window.ForgeBody.svg(exMus(e))}
          <div class="legend" style="margin-top:8px"><span><i style="background:var(--hot)"></i>Principal</span><span><i style="background:var(--warm);opacity:.75"></i>Secondaire</span></div></div>
        <h3>Muscles principaux</h3><div class="mlist" style="margin-bottom:14px">${musNames(e.m.p).map((m) => `<span class="p">${esc(m)}</span>`).join('')}</div>
        <h3>Muscles secondaires</h3><div class="mlist">${musNames(e.m.s).map((m) => `<span class="s">${esc(m)}</span>`).join('')}</div>
        <p class="small muted" style="margin-top:14px">Sur le mannequin 3D, les muscles qui travaillent s'allument et pulsent en orange vif ; les muscles secondaires sont en orange clair.</p>
      </div>
      <div data-p="v" hidden>
        <div class="stage stage3d" style="margin-bottom:12px"><div id="slowfig" style="position:absolute;inset:0"></div><div class="tag3d"><i></i>Vidéo 3D · caméra en orbite</div><div class="reps"><b style="font-size:15px">Ralenti</b><span>0,4×</span></div></div>
        <a class="btn fire full" href="${yt}" target="_blank" rel="noopener">${ic('video', 's')} Voir des démos vidéo sur YouTube</a>
        <div class="card" style="background:var(--s2);margin-top:14px"><h3>Ce que tu dois sentir</h3><div class="small" style="color:var(--tx2)">Une brûlure progressive dans ${esc(musNames(e.m.p).join(', ').toLowerCase())}. Aucune douleur articulaire : si une articulation pique, passe à la variante plus facile.</div></div>
        <div class="card" style="background:var(--s2)"><h3>Points clés à vérifier en vidéo</h3><ol class="steps">${e.st.slice(0, 3).map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
      </div>`;
    const inMine = S.mine.includes(id);
    const foot = `<button class="btn sec2" data-act="toggleMine" data-id="${id}" style="flex:none">${ic(inMine ? 'check' : 'plus', 's')}</button><button class="btn pri full" data-act="solo" data-id="${id}">${ic('play', 's')} Lancer 3 min</button>`;
    const sh = openSheet({ title: esc(e.n), body, foot, full: true });
    const fig = mountBest($('#bigfig', sh), id, exMus(e), { onRep: (r) => { const n = $('#repn', sh); if (n) n.textContent = r; } });
    let slow = null;
    $('#vb', sh).addEventListener('click', (ev) => { const b = ev.target.closest('[data-v]'); if (!b) return; $$('#vb button', sh).forEach((x) => x.classList.toggle('on', x === b)); fig.setView(b.dataset.v); });
    $('#logbox', sh).addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-log]'), u = ev.target.closest('[data-unlog]');
      if (b) { const n = +b.dataset.log; logManual(id, n); b.classList.add('pop'); toast(`+${n} série${n > 1 ? 's' : ''} · ${n * 3} min · ${fmtN(kcal3(e) * n)} kcal 🔥`, 'flame'); confetti({ x: b.getBoundingClientRect().left + b.offsetWidth / 2, y: b.getBoundingClientRect().top, n: 40 }); }
      else if (u) { unlogOne(id); toast('1 série retirée', 'minus'); }
      else return;
      $('#logbox', sh).innerHTML = logBoxHtml(id); refresh();
    });
    $('#pp', sh).addEventListener('click', (ev) => { const on = fig.toggle(); ev.currentTarget.innerHTML = ic(on ? 'pause' : 'play', 's'); });
    $('#spd', sh).addEventListener('click', (ev) => { const b = ev.target.closest('[data-s]'); if (!b) return; $$('#spd button', sh).forEach((x) => x.classList.toggle('on', x === b)); fig.setSpeed(+b.dataset.s); });
    $('#tabs', sh).addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-t]'); if (!b) return;
      $$('#tabs button', sh).forEach((x) => x.classList.toggle('on', x === b));
      $$('[data-p]', sh).forEach((p) => { p.hidden = p.dataset.p !== b.dataset.t; });
      if (b.dataset.t === 'v' && !slow) slow = mountBest($('#slowfig', sh), id, exMus(e), { speed: 0.4, view: 'cinema' });
    });
  }
  ACT.toggleMine = (el) => {
    const id = el.dataset.id, i = S.mine.indexOf(id);
    if (i >= 0) { S.mine.splice(i, 1); toast('Retiré de ta séance perso', 'minus'); }
    else { S.mine.push(id); toast(`Ajouté à ta séance perso (${S.mine.length})`, 'plus'); }
    save(); el.innerHTML = ic(S.mine.includes(id) ? 'check' : 'plus', 's');
  };
  ACT.solo = (el) => { const e = EXM[el.dataset.id]; closeSheet(); startPlayer([{ ex: e.id, fmt: e.fmt, slot: catName(e.cat) }], { title: e.n }); };

  // ───────────── DÉFI 21 JOURS ─────────────
  PAGES.plan = () => {
    const cd = challengeDay();
    if (!UI.planDay) UI.planDay = Math.min(cd, 21);
    const sel = PG.day(UI.planDay);
    const doneN = Object.keys(S.done).length;
    const total = sel.series.reduce((a, s) => a + kcal3(EXM[s.ex]), 0);
    const startDate = parseDk(P().start);
    return `<header class="top"><div><div class="sub">V-Taper & abdos dessinés</div><h1>Défi 21 jours</h1></div>${ring(doneN / 21, 'var(--volt)', 54, 6, `<b style="position:absolute;inset:0;display:grid;place-items:center;font-size:13px">${doneN}/21</b>`)}</header>
    <div class="stg">
      <section class="card" style="--i:0"><div class="row sb" style="margin-bottom:4px"><h2>Mes séances</h2><span class="tag volt">${ic('flame', 'xs')} ${streak()} j</span></div><p class="small muted" style="margin:0 0 10px">Un toucher sur un jour = séance faite. Chaque jour compte !</p>${calHtml()}</section>
      <div class="phases" style="--i:0">${PG.PHASES.map((p, i) => `<div class="${cd >= p.days[0] && cd <= p.days[1] ? 'on' : ''}"><b>${i + 1}. ${p.n}</b><span>J${p.days[0]}–J${p.days[1]} · ${p.fmt}</span></div>`).join('')}</div>
      <div class="sp"></div>
      <section class="card" style="--i:1">
        <div class="cal">${[...Array(21)].map((_, i) => { const n = i + 1, d = PG.day(n); return `<button class="${d.t.c} ${S.done[n] ? 'done' : ''} ${n === UI.planDay ? 'sel' : ''} ${n === cd ? 'today' : ''}" data-act="pday" data-n="${n}">${S.done[n] ? '✓' : n}<small>${d.type === 'A' ? 'PUSH' : d.type === 'B' ? 'DOS' : d.type === 'C' ? 'BURN' : d.type === 'R' ? 'RÉCUP' : 'TEST'}</small></button>`; }).join('')}</div>
        <p class="tiny dim" style="margin:12px 0 0">Démarré le ${startDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}. PUSH = pecs/épaules, DOS = dos en V/obliques, BURN = brûle-graisse/abdos.</p>
      </section>
      <section class="card" style="--i:2">
        <div class="row sb"><span class="tag ${sel.t.c === 'pull' ? 'cyan' : sel.t.c === 'rest' ? 'vio' : sel.t.c === 'test' ? 'volt' : 'fire'}">Jour ${sel.n} · ${sel.phase.n}</span>${S.done[sel.n] ? '<span class="tag volt">✓ Fait</span>' : ''}</div>
        <h2 style="font-size:22px;margin:10px 0 4px">${esc(sel.t.n)}</h2>
        <p class="small muted" style="margin:0 0 12px">${esc(sel.t.d)}</p>
        <div class="statrow" style="margin:0 0 14px"><div class="stat"><b>60</b><span>min d'effort</span></div><div class="stat"><b style="color:var(--fire)">${fmtN(total)}</b><span>kcal (séance)</span></div><div class="stat"><b style="color:var(--cyan)">${fmtN(sel.steps / 1000)}k</b><span>pas visés</span></div></div>
        <button class="btn pri full" data-act="startDay" data-n="${sel.n}" style="margin-bottom:14px">${ic('play', 's')} Lancer le jour ${sel.n}</button>
        <div class="slist">${sel.series.map((s, i) => { const e = EXM[s.ex]; return `<button class="sitem" data-act="openEx" data-id="${e.id}"><span class="no">${i + 1}</span><div class="th" data-fig="${e.id}" data-mini="1" data-lazy="1"></div><div class="tx"><b>${esc(e.n)}</b><span>${esc(s.slot)} · ${esc(PG.FORMATS[s.fmt].n)}</span></div><span class="kc">${fmtN(kcal3(e))}</span></button>`; }).join('')}</div>
      </section>
      <details class="fold" style="--i:3"><summary>Ce qui est réaliste en 15 à 21 jours ${ic('chd', 's')}</summary><div class="in">
        <p><b>Perte de gras :</b> avec environ 500 kcal de déficit par jour plus tes séances, compte 1,5 à 2,5 kg de graisse en 21 jours (7 700 kcal ≈ 1 kg de gras). La balance descend souvent plus vite au début (eau, glycogène, sel) : c'est normal, et c'est motivant.</p>
        <p><b>Abdos visibles :</b> ils apparaissent vers 10-12 % de masse grasse chez l'homme (16-19 % chez la femme). Le haut se dessine d'abord, le bas et les obliques en dernier. Le programme les fait grossir pour qu'ils ressortent dès que le gras baisse.</p>
        <p><b>Pas de perte localisée :</b> faire des abdos ne brûle pas le gras du ventre en priorité. Ce qui le fait fondre : le déficit calorique, la marche, le sommeil, moins de sel et d'alcool.</p>
        <p><b>Le dos en V :</b> grand dorsal (rowings, tirages) + deltoïdes latéraux (pike, hindoue) + taille fine (vacuum, gainage, moins de rétention d'eau). Une barre de traction accélère beaucoup les choses.</p>
        <p><b>Sécurité :</b> 20 séries de 3 min, c'est une heure d'effort chaque jour. Le programme alterne pousser, tirer et brûler pour que tes articulations récupèrent. Douleur articulaire = variante plus facile. Avis médical si tu as un problème de santé.</p>
      </div></details>
      <section class="card" style="--i:4">
        <div class="row sb" style="margin-bottom:8px"><h2>Ma séance perso</h2><span class="tag">${S.mine.length} exercice${S.mine.length > 1 ? 's' : ''}</span></div>
        ${S.mine.length ? `<div class="slist" style="margin-bottom:12px">${S.mine.map((id, i) => { const e = EXM[id]; return e ? `<div class="sitem"><span class="no">${i + 1}</span><div class="tx" data-act="openEx" data-id="${id}"><b>${esc(e.n)}</b><span>${esc(PG.FORMATS[e.fmt].n)}</span></div><span class="kc">${fmtN(kcal3(e))}</span><button class="icbtn" style="width:34px;height:34px" data-act="rmMine" data-i="${i}" aria-label="Retirer">${ic('x', 'xs')}</button></div>` : ''; }).join('')}</div>
          <div class="row"><button class="btn sec2" data-act="fillMine">${ic('refresh', 's')} Compléter à 20</button><button class="btn pri full" data-act="startMine">${ic('play', 's')} Lancer</button></div>`
          : `<p class="small muted" style="margin:0">Compose ta propre séance : dans une fiche exercice, touche <b>+</b> pour l'ajouter ici. Tu peux aussi compléter automatiquement à 20 séries.</p><div class="sp"></div><button class="btn sec2 full" data-act="fillMine">${ic('spark', 's')} Générer 20 séries de pompes et abdos</button>`}
      </section>
    </div>`;
  };
  ACT.pday = (el) => { UI.planDay = +el.dataset.n; refresh(); };
  ACT.rmMine = (el) => { S.mine.splice(+el.dataset.i, 1); save(); refresh(); };
  ACT.fillMine = () => {
    const pools = [EX.filter((e) => e.pompe && e.cat !== 'cardio' && e.lvl <= 2), EX.filter((e) => ['abdosBas', 'obliques', 'gainage'].includes(e.cat) && e.lvl <= 2)];
    let i = 0;
    while (S.mine.length < 20) { const pool = pools[i % 3 === 2 ? 1 : 0]; S.mine.push(pick(pool).id); i++; }
    save(); refresh(); toast('Séance perso complétée à 20 séries', 'spark');
  };
  ACT.startMine = () => startPlayer(S.mine.map((id) => ({ ex: id, fmt: EXM[id].fmt, slot: catName(EXM[id].cat) })), { title: 'Séance perso' });
  ACT.startDay = (el) => {
    const n = +el.dataset.n, d = PG.day(n);
    let q = d.series;
    // reprise : si cette séance a été interrompue aujourd'hui, repartir à la série suivante
    const r = S.resume, startAt = r && r.n === n && r.d === dk() && r.i < q.length ? r.i : 0;
    if (startAt) toast(`Reprise à la série ${startAt + 1}`, 'play');
    startPlayer(q, { title: `Jour ${n} · ${d.t.n}`, planDay: n, startAt });
  };

  // ───────────── PAS ─────────────
  const WALK_MUS = [['Mollets', 90], ['Quadriceps', 80], ['Fessiers', 75], ['Ischio-jambiers', 70], ['Fléchisseurs de hanche', 60], ['Tibial antérieur', 55], ['Abdos & obliques (stabilisation)', 35], ['Lombaires', 30], ['Épaules (balancier des bras)', 15]];
  function barChart(vals, labels, opt = {}) {
    const w = 340, hgt = opt.h || 150, padB = 20, padT = 14, n = vals.length, gap = 2;
    const max = Math.max(opt.goal || 0, ...vals, 1) * 1.08;
    const bw = (w - gap * (n - 1)) / n;
    const y = (v) => padT + (hgt - padB - padT) * (1 - v / max);
    let s = '';
    [0.5, 1].forEach((f) => { const yy = y(max / 1.08 * f); s += `<line class="grid" x1="0" x2="${w}" y1="${yy}" y2="${yy}"/>`; });
    if (opt.goal) s += `<line class="gl2" x1="0" x2="${w}" y1="${y(opt.goal)}" y2="${y(opt.goal)}"/><text class="gtx" x="${w}" y="${y(opt.goal) - 4}" text-anchor="end">objectif ${fmtN(opt.goal)}</text>`;
    vals.forEach((v, i) => {
      const x = i * (bw + gap), yy = y(v), hh = Math.max(0, hgt - padB - yy);
      const r = Math.min(4, bw / 2, hh);
      if (v > 0) s += `<path class="bar ${opt.sel != null && opt.sel !== i ? 'dim' : ''}" d="M${x} ${hgt - padB}V${yy + r}q0 -${r} ${r} -${r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${hgt - padB}z" style="${opt.color ? `fill:${opt.color}` : ''}"/>`;
      if (labels[i] !== '') s += `<text class="ax" x="${x + bw / 2}" y="${hgt - 5}" text-anchor="middle">${labels[i]}</text>`;
      s += `<rect class="hit" x="${x - gap / 2}" y="0" width="${bw + gap}" height="${hgt}" data-i="${i}"/>`;
    });
    s += `<line class="grid" x1="0" x2="${w}" y1="${hgt - padB}" y2="${hgt - padB}"/>`;
    return `<div class="chart" data-chart="${opt.id || ''}"><svg viewBox="0 0 ${w} ${hgt}" role="img" aria-label="${esc(opt.aria || '')}">${s}</svg><div class="tip"></div></div>`;
  }
  function bindChart(root, id, tipFn, onTap) {
    const c = $(`[data-chart="${id}"]`, root); if (!c) return;
    const tip = $('.tip', c), svg = $('svg', c);
    const show = (rect) => {
      const i = +rect.dataset.i, txt = tipFn(i); if (!txt) { tip.classList.remove('on'); return; }
      const b = rect.getBoundingClientRect(), cb = c.getBoundingClientRect();
      tip.textContent = txt; tip.style.left = (b.left - cb.left + b.width / 2) + 'px'; tip.style.top = '6px'; tip.classList.add('on');
    };
    svg.addEventListener('pointermove', (e) => { const r = e.target.closest('.hit'); if (r) show(r); });
    svg.addEventListener('pointerleave', () => tip.classList.remove('on'));
    svg.addEventListener('click', (e) => { const r = e.target.closest('.hit'); if (r) { show(r); if (onTap) onTap(+r.dataset.i); } });
  }
  PAGES.steps = () => {
    const k = UI.stepsDay, wt = walkTotals(k), goal = P().stepsGoal, walks = walksOf(k), lg = legacySteps(k);
    const week = [...Array(7)].map((_, i) => addDays(dk(), i - 6));
    const left = Math.max(0, goal - wt.steps);
    return `<header class="top"><div><div class="sub">Allure moyenne · 6 km/h</div><h1>Marche</h1></div><span class="tag cyan">${ic('steps', 'xs')} ${fmtN(wt.min)} min</span></header>
    ${daySwitch(k, 'stepsDay')}
    <div class="stg">
      <section class="card walkhero" style="--i:0">
        ${ring(wt.steps / goal, 'var(--cyan)', 128, 12, `<div class="rc"><b data-count="${wt.steps}">0</b><span>/ ${fmtN(goal)} pas</span></div>`)}
        <div class="wstats">
          <div><b>${fmtN(wt.min)}</b><span>minutes</span></div>
          <div><b>${fmtN(wt.km, 1)}</b><span>km</span></div>
          <div><b style="color:var(--fire)">${fmtN(wt.kcal)}</b><span>kcal brûlées</span></div>
        </div>
        <div class="wmsg">${wt.steps >= goal ? '🎯 Objectif atteint, bravo !' : wt.steps ? `Plus que ${fmtN(left)} pas, soit ≈ ${fmtN(stepsInfo(left).min)} min de marche 💪` : 'Ajoute ta première marche de la journée 👟'}</div>
      </section>
      <section class="card" style="--i:1"><h2>Ajouter une marche</h2><p class="small muted" style="margin:2px 0 12px">Tes pas et ta durée : FORGE calcule distance et calories à 6 km/h.</p>
        <div class="form">
          <label>Nombre de pas<input id="wSteps" type="number" inputmode="numeric" placeholder="ex. 8000" min="0" max="80000"></label>
          <label>Durée (minutes)<input id="wMin" type="number" inputmode="numeric" placeholder="ex. 75" min="0" max="600"></label>
        </div>
        <div class="chips" id="wDur" style="margin-top:10px">${[10, 20, 30, 45, 60, 90].map((m) => `<button class="chip" data-m="${m}">${m} min</button>`).join('')}</div>
        <div class="wprev" id="wPv">Saisis tes pas et ta durée</div>
        <button class="btn pri full" data-act="addWalk">${ic('plus', 's')} Ajouter la marche</button>
      </section>
      ${walks.length || lg ? `<section class="card" style="--i:2"><div class="row sb"><h2>Marches du jour</h2><span class="tag cyan">${walks.length + (lg ? 1 : 0)}</span></div>
        ${walks.map((w, i) => { const x = walkInfo(+w.s || 0, +w.m || 0); return `<div class="witem"><span class="e">🚶</span><div class="tx"><b>${fmtN(w.s)} pas · ${fmtN(x.min)} min</b><span>${fmtN(x.km, 1)} km · <b style="color:var(--fire)">${fmtN(x.kcal)} kcal</b>${w.m ? '' : ' · durée estimée'}</span></div><button class="icbtn" style="width:36px;height:36px" data-act="rmWalk" data-i="${i}" aria-label="Supprimer">${ic('trash', 'xs')}</button></div>`; }).join('')}
        ${lg ? `<div class="witem"><span class="e">📊</span><div class="tx"><b>${fmtN(lg)} pas (ancienne saisie)</b><span>${fmtN(stepsInfo(lg).kcal)} kcal</span></div><button class="icbtn" style="width:36px;height:36px" data-act="rmLegacy" aria-label="Supprimer">${ic('trash', 'xs')}</button></div>` : ''}</section>` : ''}
      <section class="card" style="--i:3"><h2>Muscles travaillés par la marche</h2><p class="small muted" style="margin:0 0 10px">À 6 km/h, la marche sollicite toute la chaîne des jambes et la sangle abdominale qui stabilise le bassin.</p>
        <div style="max-width:300px;margin:0 auto 12px">${window.ForgeBody.svg({ p: ['mollets', 'quadriceps', 'fessiers', 'ischios'], s: ['psoas', 'tibial', 'obliques', 'lombaires', 'abdosBas', 'adducteurs'] })}</div>
        <div class="wlist">${WALK_MUS.map(([m, v]) => `<div><div class="row sb tiny" style="margin-bottom:3px"><span>${m}</span><b style="white-space:nowrap">${v} %</b></div>${pbar(v / 100, v >= 60 ? 'fire' : 'cyan')}</div>`).join('')}</div></section>
      <section class="card" style="--i:4"><h2>7 derniers jours</h2><div class="sp"></div>
        ${barChart(week.map(stepsOf), week.map((w) => parseDk(w).toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '')), { id: 'wk', goal, color: 'var(--cyan)', aria: 'Pas sur 7 jours' })}</section>
      <section class="card" style="--i:5"><div class="tipcard"><div class="b" style="background:var(--cyan-bg);color:var(--cyan)">${ic('spark')}</div><div class="small" style="color:var(--tx2)">
        <b>Le secret des physiques secs :</b> la marche brûle du gras sans fatiguer tes muscles pour les pompes. 1 h à 6 km/h ≈ ${fmtN(walkInfo(0, 60).kcal)} kcal pour toi. Marche 10 min après chaque repas : glycémie plus stable, moins de stockage.</div></div></section>
    </div>`;
  };
  PAGES.steps.after = () => {
    const week = [...Array(7)].map((_, i) => addDays(dk(), i - 6));
    bindChart(app, 'wk', (i) => `${dayLabel(week[i])} : ${fmtN(stepsOf(week[i]))} pas`);
    const st = $('#wSteps'), mn = $('#wMin'), pv = $('#wPv');
    const upd = () => {
      const s0 = +st.value || 0, m0 = +mn.value || 0;
      if (!s0 && !m0) { pv.innerHTML = 'Saisis tes pas et ta durée'; return; }
      const x = walkInfo(s0 || Math.round((m0 / 60) * WALK_KMH * 1000 / stride()), m0);
      pv.innerHTML = `<b>${fmtN(x.kcal)} kcal</b><span>${fmtN(x.km, 1)} km · ${fmtN(x.min)} min${m0 ? '' : ' (estimée)'}${s0 ? '' : ` · ≈ ${fmtN(x.steps)} pas`}</span>`;
      pv.classList.remove('bump'); void pv.offsetWidth; pv.classList.add('bump');
    };
    st.addEventListener('input', upd); mn.addEventListener('input', upd);
    $('#wDur').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; mn.value = b.dataset.m; $$('#wDur .chip').forEach((x) => x.classList.toggle('on', x === b)); upd(); });
    [st, mn].forEach((x) => x.addEventListener('keydown', (e) => { if (e.key === 'Enter') ACT.addWalk(); }));
  };
  ACT.addWalk = () => {
    let s0 = Math.round(+$('#wSteps').value || 0); const m0 = Math.round(+$('#wMin').value || 0);
    if (!s0 && !m0) return toast('Saisis tes pas et/ou ta durée', 'info');
    if (s0 > 80000 || m0 > 600) return toast('Valeurs trop grandes', 'info');
    if (!s0) s0 = Math.round((m0 / 60) * WALK_KMH * 1000 / stride());
    const d = day(UI.stepsDay), before = stepsOf(UI.stepsDay);
    d.walks = d.walks || []; d.walks.push({ s: s0, m: m0, t: Date.now() }); save();
    const x = walkInfo(s0, m0);
    if (before < P().stepsGoal && stepsOf(UI.stepsDay) >= P().stepsGoal) { toast(`Objectif de ${fmtN(P().stepsGoal)} pas atteint ! 🎯`, 'trophy'); confetti(); }
    else { toast(`+${fmtN(s0)} pas · ${fmtN(x.kcal)} kcal 🔥`, 'steps'); confetti({ n: 50 }); }
    refresh();
  };
  ACT.rmWalk = (el) => { day(UI.stepsDay).walks.splice(+el.dataset.i, 1); save(); refresh(); toast('Marche supprimée', 'trash'); };
  ACT.rmLegacy = () => { day(UI.stepsDay).steps = {}; save(); refresh(); toast('Ancienne saisie supprimée', 'trash'); };
  function daySwitch(k, key) {
    return `<div class="daysw"><button data-act="dayNav" data-k="${key}" data-d="-1" aria-label="Jour précédent">${ic('chl', 's')}</button><b>${esc(dayLabel(k))}</b><button data-act="dayNav" data-k="${key}" data-d="1" aria-label="Jour suivant" ${k >= dk() ? 'disabled style="opacity:.25"' : ''}>${ic('chr', 's')}</button></div>`;
  }
  ACT.dayNav = (el) => { const key = el.dataset.k, nk = addDays(UI[key], +el.dataset.d); if (nk > dk()) return; UI[key] = nk; refresh(); };

  // ───────────── NUTRITION ─────────────
  const MEALS = [['pdj', 'Petit-déjeuner', '🌅'], ['dej', 'Déjeuner', '☀️'], ['col', 'Collation', '🍏'], ['din', 'Dîner', '🌙']];
  const mealNow = () => { const h = new Date().getHours(); return h < 11 ? 'pdj' : h < 15 ? 'dej' : h < 18 ? 'col' : 'din'; };
  const PIECES = { jambon: { l: 'tranche', min: 30, max: 40, def: 35 }, belvita: { l: 'biscuit', min: 12.5, max: 12.5, def: 12.5 }, oeuf: { l: 'œuf', min: 45, max: 65, def: 50 }, blanc_oeuf: { l: 'blanc', min: 30, max: 36, def: 33 }, carotte: { l: 'carotte', min: 50, max: 130, def: 80 }, kiwi: { l: 'kiwi', min: 60, max: 100, def: 75 }, banane: { l: 'banane', min: 90, max: 150, def: 120 } };
  const QUICK = [
    { id: 'pdj', e: '🥣', n: 'Mon petit-déj', items: [['skyr', 130], ['belvita', 25]], meal: 'pdj' },
    { id: 'jam', e: '🥓', n: '+1 tranche jambon', items: [['jambon', 35]] },
    { id: 'oeuf', e: '🥚', n: '+1 œuf', items: [['oeuf', 50]] },
    { id: 'soja', e: '🥢', n: '+1 c. à soupe soja', items: [['soja', 15]] },
    { id: 'leg', e: '🥦', n: 'Assiette légumes', items: [['brocoli', 150], ['carotte', 80], ['roquette', 20]] },
  ];
  const qKcal = (q) => q.items.reduce((a, [f, g]) => a + (foodById(f).v.kc * g) / 100, 0);
  PAGES.food = () => {
    const k = UI.foodDay, d = peek(k), t = targets(), ft = foodTotals(k), b = balance(k);
    const left = t.kc - ft.kc, pct = ft.kc / t.kc;
    const r = 60, c = 2 * Math.PI * r;
    const alerts = [];
    if (ft.sl > t.sl) alerts.push(['bad', 'info', `Sel : ${fmtN(ft.sl, 1)} g (max conseillé 5 g). Rétention d'eau en vue : réduis sauce soja et jambon, bois davantage et mange des aliments riches en potassium.`]);
    else if (ft.sl > 3.5) alerts.push(['', 'info', `Sel : ${fmtN(ft.sl, 1)} g sur 5 g maximum. Attention à la sauce soja et au jambon pour la suite de la journée.`]);
    if (ft.kc > 300 && ft.p >= t.p) alerts.push(['good', 'check', `Protéines au top : ${fmtN(ft.p)} g. Tes muscles sont protégés pendant le déficit.`]);
    const waterGl = Math.round(t.water / 250), wat = (d.water || 0) / 250;
    return `<header class="top"><div><div class="sub">Suivi alimentaire</div><h1>Nutrition</h1></div><button class="icbtn" data-act="addFood" data-m="${mealNow()}" aria-label="Ajouter un aliment">${ic('plus')}</button></header>
    ${daySwitch(k, 'foodDay')}
    <div class="stg">
      <section class="card" style="--i:0"><div class="kring">
        <svg viewBox="0 0 132 132"><circle class="tr" cx="66" cy="66" r="${r}"/><circle class="pg" cx="66" cy="66" r="${r}" style="stroke:${pct > 1 ? 'var(--bad)' : 'var(--vio)'};stroke-dasharray:${c};stroke-dashoffset:${c}" data-off="${c * (1 - clamp(pct, 0, 1))}"/>
          <text class="ctr" x="66" y="66">${fmtN(Math.abs(left))}</text><text class="ctr2" x="66" y="84">${left >= 0 ? 'KCAL RESTANTES' : 'KCAL EN TROP'}</text></svg>
        <div>
          ${[['Protéines', ft.p, t.p, 'g', 'volt'], ['Glucides', ft.g, t.g, 'g', 'cyan'], ['Lipides', ft.l, t.l, 'g', 'fire']].map(([n, v, tg, u, cl]) => `<div class="macro"><div class="row sb"><span>${n}</span><b>${fmtN(v)} <span class="muted">/ ${tg} ${u}</span></b></div>${pbar(v / tg, cl)}</div>`).join('')}
          <div class="tiny muted">${fmtN(ft.kc)} mangées sur ${fmtN(t.kc)} kcal</div>
        </div></div>
        <div class="statrow"><div class="stat"><b>${fmtN(ft.fi, 1)} g</b><span>Fibres / 30</span></div><div class="stat"><b style="color:${ft.sl > 5 ? 'var(--bad)' : 'var(--tx)'}">${fmtN(ft.sl, 1)} g</b><span>Sel / 5 max</span></div><div class="stat"><b>${fmtN(ft.su)} g</b><span>Sucres</span></div></div>
      </section>
      ${alerts.map(([cl, i, txt]) => `<div class="alert ${cl}">${ic(i, 's')}<div>${esc(txt)}</div></div>`).join('')}
      <div class="quickadd" style="--i:1">${QUICK.map((q) => `<button data-act="quick" data-q="${q.id}"><span class="e">${q.e}</span><div><b>${esc(q.n)}</b><span>${fmtN(qKcal(q))} kcal</span></div></button>`).join('')}
        <button data-act="copyYesterday"><span class="e">↺</span><div><b>Copier hier</b><span>tous les repas</span></div></button></div>
      ${MEALS.map(([m, n, e], mi) => { const items = d.food.map((it, i) => ({ it, i })).filter((x) => x.it.m === m); const kc = items.reduce((a, { it }) => a + (foodById(it.f)?.v.kc || 0) * it.g / 100, 0);
        return `<section class="card meal" style="--i:${mi + 2}"><div class="mh"><b>${e} ${n}</b><div class="row"><span class="small muted">${fmtN(kc)} kcal</span><button class="btn xs sec2" data-act="addFood" data-m="${m}">${ic('plus', 'xs')} Ajouter</button></div></div>
          ${items.length ? items.map(({ it, i }) => { const f = foodById(it.f); if (!f) return ''; return `<button class="fitem" data-act="editFood" data-i="${i}"><span class="e">${f.ic || '🍽️'}</span><div class="tx"><b>${esc(f.n)}</b><span>${fmtN(it.g, 1)} g · P ${fmtN(f.v.p * it.g / 100, 1)} · G ${fmtN(f.v.g * it.g / 100, 1)} · L ${fmtN(f.v.l * it.g / 100, 1)}</span></div><span class="kc">${fmtN(f.v.kc * it.g / 100)}</span></button>`; }).join('') : '<div class="tiny dim">Rien pour l\'instant.</div>'}</section>`; }).join('')}
      <section class="card" style="--i:6"><div class="row sb" style="margin-bottom:10px"><h2>Hydratation</h2><b class="small">${fmtN((d.water || 0) / 1000, 2)} / ${fmtN(t.water / 1000, 2)} L</b></div>
        <div class="water">${[...Array(waterGl)].map((_, i) => `<button class="${i < wat ? 'on' : ''}" data-act="glass" data-i="${i}" aria-label="Verre ${i + 1}"></button>`).join('')}</div>
        <p class="tiny dim" style="margin:10px 0 0">1 verre = 250 ml. Objectif : 35 ml par kg + 750 ml pour l'entraînement.</p></section>
      <section class="card" style="--i:7"><div class="row sb" style="margin-bottom:4px"><h2>Micronutriments</h2><span class="tiny dim">% des repères ANSES</span></div>
        <p class="small muted" style="margin:0 0 6px">Touche un nutriment pour savoir à quoi il sert et où le trouver.</p>
        <div class="legend" style="justify-content:flex-start;margin-bottom:6px"><span><i style="background:var(--vio)"></i>moins de 40 %</span><span><i style="background:var(--fire)"></i>40-80 %</span><span><i style="background:var(--volt)"></i>80 % et +</span></div>
        ${MICROS.map((m) => { const v = ft[m.k] || 0, p = v / rda(m.k); return `<button class="micro" data-act="microInfo" data-k="${m.k}"><span>${esc(m.n)}</span>${pbar(p, p >= 0.8 ? '' : p >= 0.4 ? 'fire' : 'vio')}<span class="v">${fmtN(p * 100)} %</span></button>`; }).join('')}
        <button class="micro" data-act="microInfo" data-k="na"><span>Sodium (max)</span>${pbar(ft.na / 2000, ft.na > 2000 ? 'fire' : 'cyan')}<span class="v" style="color:${ft.na > 2000 ? 'var(--bad)' : 'inherit'}">${fmtN(ft.na)} mg</span></button>
      </section>
      <section class="card" style="--i:8"><div class="row sb"><div><h2>Bilan du jour</h2><div class="small muted">Dépense estimée ${fmtN(b.spent)} kcal</div></div><b style="font-size:22px;color:${b.bal <= 0 ? 'var(--volt)' : 'var(--fire)'}">${b.bal > 0 ? '+' : ''}${fmtN(b.bal)}</b></div></section>
    </div>`;
  };
  function addItems(items, meal, k = UI.foodDay) {
    const d = day(k);
    for (const [f, g] of items) d.food.push({ f, g, m: meal || mealNow(), t: Date.now() });
    save();
  }
  ACT.quick = (el) => {
    const q = QUICK.find((x) => x.id === el.dataset.q);
    addItems(q.items, q.meal || mealNow());
    toast(`${q.n.replace(/^\+/, '')} ajouté · ${fmtN(qKcal(q))} kcal`, 'check');
    refresh();
  };
  ACT.copyYesterday = async () => {
    const y = peek(addDays(UI.foodDay, -1)).food;
    if (!y.length) return toast('Rien à copier pour la veille', 'info');
    if (!(await confirmBox('Copier hier', `Ajouter les ${y.length} aliments de la veille à ce jour ?`, 'Copier'))) return;
    const d = day(UI.foodDay); d.food.push(...y.map((it) => ({ f: it.f, g: it.g, m: it.m, t: Date.now() })));
    save(); refresh(); toast('Repas de la veille copiés', 'check');
  };
  ACT.glass = (el) => { const d = day(UI.foodDay), i = +el.dataset.i; d.water = (i + 1) * 250 === d.water ? i * 250 : (i + 1) * 250; save(); refresh(); };
  ACT.microInfo = (el) => {
    if (el.dataset.k === 'na') return openSheet({ title: 'Sodium', body: `<p>Repère : moins de 2 000 mg de sodium par jour (5 g de sel). L'excès retient l'eau sous la peau et masque les abdos.</p><p class="muted small">Plus gros contributeurs dans tes habitudes : sauce soja (≈ 870 mg par c. à soupe) et jambon (≈ 250 mg par tranche). Le potassium (banane, épinards, avocat) aide à l'équilibrer.</p>` });
    const m = MICROS.find((x) => x.k === el.dataset.k), v = foodTotals(UI.foodDay)[m.k] || 0;
    openSheet({ title: esc(m.n), body: `<div class="statrow" style="margin-top:0"><div class="stat"><b>${fmtN(v, v < 10 ? 1 : 0)}</b><span>${m.u} aujourd'hui</span></div><div class="stat"><b>${fmtN(rda(m.k), 1)}</b><span>${m.u} repère</span></div><div class="stat"><b>${fmtN(v / rda(m.k) * 100)} %</b><span>couvert</span></div></div>
      <p style="margin-top:16px"><b>À quoi ça sert :</b> ${esc(m.r)}</p><p><b>Meilleures sources :</b> ${esc(m.src)}</p>` });
  };
  ACT.addFood = (el) => openFoodPicker(el.dataset.m || mealNow());
  function openFoodPicker(meal) {
    let cat = 'all', q = '';
    const list = () => {
      const qq = q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const items = allFoods().filter((f) => (cat === 'all' || f.cat === cat || (cat === 'mine' && f.custom)) && (!qq || f.n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(qq)));
      return items.map((f) => `<button class="fopt" data-f="${f.id}"><span class="e">${f.ic || '🍽️'}</span><div class="tx"><b>${esc(f.n)}</b><span>${fmtN(f.v.kc)} kcal · P ${fmtN(f.v.p, 1)} g / 100 g</span></div>${ic('chr', 's')}</button>`).join('') || '<div class="empty">Aucun aliment.</div>';
    };
    const body = `<div class="search">${ic('search', 's')}<input id="fq" type="search" placeholder="Rechercher un aliment" autocomplete="off"></div>
      <div class="chips" id="fc"><button class="chip on" data-c="all">Tout</button>${window.FORGE_FOODCATS.map((c) => `<button class="chip" data-c="${c.id}">${esc(c.n)}</button>`).join('')}${S.custom.length ? '<button class="chip" data-c="mine">Mes aliments</button>' : ''}</div>
      <div class="flist" id="fl" style="margin-top:8px">${list()}</div>
      <div class="sp"></div><button class="btn ghost full" id="newFood">${ic('plus', 's')} Créer un aliment</button>`;
    const sh = openSheet({ title: 'Ajouter un aliment', body, full: true });
    const fl = $('#fl', sh);
    $('#fq', sh).addEventListener('input', (e) => { q = e.target.value; fl.innerHTML = list(); });
    $('#fc', sh).addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; $$('#fc .chip', sh).forEach((x) => x.classList.toggle('on', x === b)); fl.innerHTML = list(); });
    fl.addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) { closeSheet(); openPortion(b.dataset.f, meal); } });
    $('#newFood', sh).addEventListener('click', () => { closeSheet(); openCustomFood(meal); });
  }
  function openPortion(fid, meal, editIdx = null) {
    const f = foodById(fid), pc = PIECES[fid];
    const editing = editIdx != null, cur = editing ? peek(UI.foodDay).food[editIdx] : null;
    let g = cur ? cur.g : f.u[0].g, m = cur ? cur.m : meal;
    let cnt = pc ? Math.max(1, Math.round(g / pc.def)) : 0, pw = pc ? (cur ? clamp(g / cnt, pc.min, pc.max) : pc.def) : 0;
    const body = `<div class="row" style="margin-bottom:6px"><span style="font-size:34px">${f.ic || '🍽️'}</span><div><b>${esc(f.n)}</b><div class="small muted">${fmtN(f.v.kc)} kcal pour 100 g</div></div></div>
      ${f.note ? `<div class="alert" style="margin:10px 0">${ic('info', 's')}<div>${esc(f.note)}</div></div>` : ''}
      ${pc ? `<h3 style="margin-top:14px">Nombre de ${pc.l}s</h3><div class="stepper"><button data-d="-1">−</button><input id="cnt" type="number" inputmode="decimal" value="${cnt}"><button data-d="1">+</button></div>
        ${pc.max > pc.min ? `<div class="row sb small" style="margin:14px 0 6px"><span>Poids d'une ${pc.l}</span><b id="pwv">${fmtN(pw, 1)} g</b></div><input type="range" id="pw" min="${pc.min}" max="${pc.max}" step="1" value="${pw}">` : ''}` : ''}
      <h3 style="margin-top:16px">Portions</h3><div class="portion">${f.u.map((u) => `<button class="chip" data-g="${u.g}">${esc(u.l)} · ${fmtN(u.g, 1)} g</button>`).join('')}</div>
      <h3>Quantité en grammes</h3><div class="stepper"><button data-gd="-5">−</button><input id="gr" type="number" inputmode="decimal" value="${rnd(g, 1)}"><button data-gd="5">+</button></div>
      <div class="prev" id="pv"></div>
      <h3>Repas</h3><div class="seg" id="ml">${MEALS.map(([id, n]) => `<button data-m="${id}" class="${id === m ? 'on' : ''}">${n.split('-')[0].replace('Petit', 'P\'tit-déj')}</button>`).join('')}</div>
      <div id="mic" style="margin-top:16px"></div>`;
    const foot = `${editing ? `<button class="btn sec2" id="del" style="flex:none">${ic('trash', 's')}</button>` : ''}<button class="btn pri full" id="ok">${editing ? 'Enregistrer' : 'Ajouter'}</button>`;
    const sh = openSheet({ title: editing ? 'Modifier' : 'Portion', body, foot, full: true });
    const gr = $('#gr', sh);
    const upd = (fromG) => {
      if (!fromG && pc) { g = cnt * pw; gr.value = rnd(g, 1); }
      const v = (n) => (f.v[n] || 0) * g / 100;
      $('#pv', sh).innerHTML = `<div><b style="color:var(--vio)">${fmtN(v('kc'))}</b><span>kcal</span></div><div><b>${fmtN(v('p'), 1)}</b><span>Prot. g</span></div><div><b>${fmtN(v('g'), 1)}</b><span>Gluc. g</span></div><div><b>${fmtN(v('l'), 1)}</b><span>Lip. g</span></div>`;
      const top = MICROS.map((mm) => ({ mm, p: ((f.v[mm.k] || 0) * g / 100) / rda(mm.k) })).filter((x) => x.p >= 0.05).sort((a, b) => b.p - a.p).slice(0, 5);
      $('#mic', sh).innerHTML = top.length ? `<h3>Ce que ça t'apporte</h3>${top.map((x) => `<div class="micro" style="cursor:default"><span>${esc(x.mm.n)}</span>${pbar(x.p, x.p >= 0.8 ? '' : 'fire')}<span class="v">${fmtN(x.p * 100)} %</span></div>`).join('')}${v('sl') >= 0.5 ? `<div class="alert" style="margin-top:8px">${ic('info', 's')}<div>${fmtN(v('sl'), 1)} g de sel, soit ${fmtN(v('sl') / 5 * 100)} % du maximum quotidien.</div></div>` : ''}` : '';
      animateIn(sh);
    };
    sh.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.d && pc) { cnt = Math.max(0.5, cnt + +b.dataset.d); $('#cnt', sh).value = cnt; upd(false); }
      else if (b.dataset.gd) { g = Math.max(1, (+gr.value || 0) + +b.dataset.gd); gr.value = g; if (pc) { cnt = rnd(g / pw, 1); $('#cnt', sh).value = cnt; } upd(true); }
      else if (b.dataset.g) { g = +b.dataset.g; gr.value = g; if (pc) { cnt = rnd(g / pw, 1); $('#cnt', sh).value = cnt; } upd(true); }
      else if (b.dataset.m) { m = b.dataset.m; $$('#ml button', sh).forEach((x) => x.classList.toggle('on', x === b)); }
    });
    gr.addEventListener('input', () => { g = Math.max(0, +gr.value || 0); if (pc) { cnt = rnd(g / pw, 1); $('#cnt', sh).value = cnt; } upd(true); });
    if (pc) {
      $('#cnt', sh).addEventListener('input', (e) => { cnt = Math.max(0, +e.target.value || 0); upd(false); });
      const pr = $('#pw', sh); if (pr) pr.addEventListener('input', () => { pw = +pr.value; $('#pwv', sh).textContent = fmtN(pw, 1) + ' g'; upd(false); });
    }
    $('#ok', sh).addEventListener('click', () => {
      if (!(g > 0)) return toast('Quantité invalide', 'info');
      const d = day(UI.foodDay);
      if (editing) Object.assign(d.food[editIdx], { g: rnd(g, 1), m }); else d.food.push({ f: fid, g: rnd(g, 1), m, t: Date.now() });
      save(); closeSheet(); refresh(); toast(`${f.n} · ${fmtN(f.v.kc * g / 100)} kcal`, 'check');
    });
    const del = $('#del', sh); if (del) del.addEventListener('click', () => { day(UI.foodDay).food.splice(editIdx, 1); save(); closeSheet(); refresh(); toast('Aliment supprimé', 'trash'); });
    upd(true);
  }
  ACT.editFood = (el) => { const it = peek(UI.foodDay).food[+el.dataset.i]; if (it) openPortion(it.f, it.m, +el.dataset.i); };
  function openCustomFood(meal) {
    const fld = (id, l, ph = '') => `<label>${l}<input id="cf_${id}" type="number" inputmode="decimal" placeholder="${ph}"></label>`;
    const body = `<p class="small muted" style="margin-top:0">Recopie l'étiquette (valeurs pour 100 g). Seules les calories sont obligatoires.</p>
      <div class="form"><label class="full">Nom<input id="cf_n" type="text" placeholder="Ex. : Galette de riz"></label>
      ${fld('kc', 'Calories (kcal)', '0')}${fld('p', 'Protéines (g)')}${fld('g', 'Glucides (g)')}${fld('su', 'dont sucres (g)')}${fld('l', 'Lipides (g)')}${fld('ag', 'dont saturés (g)')}${fld('fi', 'Fibres (g)')}${fld('sl', 'Sel (g)')}${fld('u', 'Portion habituelle (g)', '100')}</div>`;
    const sh = openSheet({ title: 'Nouvel aliment', body, foot: '<button class="btn pri full" id="cfok">Créer et ajouter</button>', full: true });
    $('#cfok', sh).addEventListener('click', () => {
      const n = $('#cf_n', sh).value.trim(), val = (k) => Math.max(0, +$('#cf_' + k, sh).value || 0);
      if (!n || !val('kc')) return toast('Nom et calories obligatoires', 'info');
      const f = { id: 'c' + Date.now(), n, cat: 'mine', ic: '⭐', custom: 1, u: [{ l: 'Portion', g: val('u') || 100 }], v: { kc: val('kc'), p: val('p'), g: val('g'), su: val('su'), l: val('l'), ag: val('ag'), fi: val('fi'), sl: val('sl') } };
      S.custom.push(f); save(); closeSheet(); openPortion(f.id, meal);
    });
  }

  // ───────────── PROFIL & PROGRÈS ─────────────
  function bodyFat(w) {
    const p = P(); if (!w || !w.waist || !w.neck) return null;
    if (p.sex === 'f') { if (!w.hip) return null; return 495 / (1.29579 - 0.35004 * Math.log10(w.waist + w.hip - w.neck) + 0.221 * Math.log10(p.height)) - 450; }
    return 495 / (1.0324 - 0.19077 * Math.log10(w.waist - w.neck) + 0.15456 * Math.log10(p.height)) - 450;
  }
  function lineChart(pts) {
    if (pts.length < 2) return '<p class="small muted">Ajoute au moins 2 pesées pour voir ta courbe.</p>';
    const w = 340, hgt = 140, pad = 20;
    const xs = pts.map((p) => daysBetween(pts[0].d, p.d)), ys = pts.map((p) => p.kg);
    const x0 = 0, x1 = Math.max(1, xs[xs.length - 1]), y0 = Math.min(...ys) - 0.5, y1 = Math.max(...ys) + 0.5;
    const X = (v) => pad + (w - 2 * pad) * (v - x0) / (x1 - x0), Y = (v) => 10 + (hgt - 30) * (1 - (v - y0) / (y1 - y0));
    const path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(xs[i]).toFixed(1)} ${Y(p.kg).toFixed(1)}`).join('');
    const area = `${path}L${X(xs[xs.length - 1])} ${hgt - 20}L${X(0)} ${hgt - 20}Z`;
    let goal = '';
    if (P().goal && P().goal > y0 && P().goal < y1) goal = `<line class="gl2" x1="${pad}" x2="${w - pad}" y1="${Y(P().goal)}" y2="${Y(P().goal)}"/><text class="gtx" x="${w - pad}" y="${Y(P().goal) - 4}" text-anchor="end">objectif ${fmtN(P().goal, 1)} kg</text>`;
    return `<div class="chart" data-chart="wt"><svg viewBox="0 0 ${w} ${hgt}" role="img" aria-label="Évolution du poids"><defs><linearGradient id="wg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--volt)" stop-opacity=".28"/><stop offset="1" stop-color="var(--volt)" stop-opacity="0"/></linearGradient></defs>
      <line class="grid" x1="${pad}" x2="${w - pad}" y1="${hgt - 20}" y2="${hgt - 20}"/>${goal}<path d="${area}" fill="url(#wg)"/><path d="${path}" fill="none" stroke="var(--volt)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      ${pts.map((p, i) => `<circle cx="${X(xs[i])}" cy="${Y(p.kg)}" r="4" fill="var(--bg)" stroke="var(--volt)" stroke-width="2"/><rect class="hit" x="${X(xs[i]) - 12}" y="0" width="24" height="${hgt}" data-i="${i}"/>`).join('')}
      <text class="ax" x="${pad}" y="${hgt - 5}">${parseDk(pts[0].d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</text><text class="ax" x="${w - pad}" y="${hgt - 5}" text-anchor="end">${parseDk(pts[pts.length - 1].d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</text></svg><div class="tip"></div></div>`;
  }
  function badges() {
    const days = Object.keys(S.days), t = targets();
    const any = (fn) => days.some((k) => fn(k));
    return [
      ['🔥', 'Première séance', any((k) => peek(k).series.length > 0)],
      ['💯', '20/20 séries', any((k) => peek(k).series.length >= 20)],
      ['🚶', '10 000 pas', any((k) => stepsOf(k) >= 10000)],
      ['🥩', 'Protéines OK', any((k) => foodTotals(k).p >= t.p)],
      ['📅', '3 jours de suite', streak() >= 3],
      ['💧', 'Bien hydraté', any((k) => (peek(k).water || 0) >= t.water)],
      ['⚡', 'Semaine 1', !!S.done[7]],
      ['🏆', 'Défi 21 jours', !!S.done[21]],
    ];
  }
  PAGES.me = () => {
    const p = P(), t = targets(), ws = S.weights.slice().sort((a, b) => (a.d < b.d ? -1 : 1));
    const last = ws[ws.length - 1], first = ws[0];
    const bf = bodyFat(last), adonis = last && last.shoulders && last.waist ? last.shoulders / last.waist : null;
    const avgDef = (() => { const ks = [...Array(7)].map((_, i) => addDays(dk(), -i - 1)).filter((k) => peek(k).food.length); if (!ks.length) return null; return ks.reduce((a, k) => a - balance(k).bal, 0) / ks.length; })();
    const proj = avgDef ? avgDef * 21 / 7700 : P().deficit * 21 / 7700;
    const sw = (id, on, l, sub) => `<div class="row sb" style="padding:10px 0;border-bottom:1px solid var(--line)"><div><b class="small">${l}</b>${sub ? `<div class="tiny muted">${sub}</div>` : ''}</div><label class="switch"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span></span></label></div>`;
    return `<header class="top"><div><div class="sub">Toi</div><h1>Profil & progrès</h1></div><button class="icbtn" data-act="go" data-r="home" aria-label="Retour">${ic('x', 's')}</button></header>
    <div class="stg">
      <section class="card" style="--i:0">
        <div class="row sb"><h2>Poids</h2>${last ? `<span class="tag ${first && last.kg <= first.kg ? 'volt' : 'fire'}">${first && first !== last ? `${last.kg - first.kg > 0 ? '+' : ''}${fmtN(last.kg - first.kg, 1)} kg` : 'Départ'}</span>` : ''}</div>
        <div class="bigstat" style="text-align:left"><div class="big">${fmtN(last ? last.kg : p.weight, 1)}<small> kg</small></div><div class="small muted" style="margin-top:4px">Objectif ${fmtN(p.goal, 1)} kg · projection 21 j : −${fmtN(proj, 1)} kg de gras</div></div>
        <div class="sp"></div>${lineChart(ws)}
        <hr class="sep"><h3>Nouvelle mesure (le matin, à jeun)</h3>
        <div class="form"><label>Poids (kg)<input id="m_kg" type="number" inputmode="decimal" step="0.1" value="${last ? last.kg : p.weight}"></label><label>Tour de taille (cm)<input id="m_waist" type="number" inputmode="decimal" placeholder="au nombril" value="${last && last.waist ? last.waist : ''}"></label>
          <label>Tour de cou (cm)<input id="m_neck" type="number" inputmode="decimal" value="${last && last.neck ? last.neck : ''}"></label><label>Tour d'épaules (cm)<input id="m_shoulders" type="number" inputmode="decimal" value="${last && last.shoulders ? last.shoulders : ''}"></label>
          ${p.sex === 'f' ? `<label>Tour de hanches (cm)<input id="m_hip" type="number" inputmode="decimal" value="${last && last.hip ? last.hip : ''}"></label>` : ''}</div>
        <div class="sp"></div><button class="btn pri full" data-act="saveMeasure">${ic('check', 's')} Enregistrer</button>
      </section>
      <div class="grid2" style="--i:1">
        <section class="card" style="margin:0"><span class="tiny muted">MASSE GRASSE (US Navy)</span><div class="big" style="font-size:30px;font-weight:850;margin-top:4px">${bf ? fmtN(bf, 1) + ' %' : '—'}</div><div class="tiny muted">${bf ? (p.sex === 'f' ? (bf <= 19 ? 'Abdos visibles 🔥' : `Abdos visibles vers 16-19 %`) : (bf <= 12 ? 'Abdos visibles 🔥' : 'Abdos visibles vers 10-12 %')) : 'Renseigne taille et cou'}</div></section>
        <section class="card" style="margin:0"><span class="tiny muted">INDICE D'ADONIS (V)</span><div class="big" style="font-size:30px;font-weight:850;margin-top:4px;color:${adonis >= 1.55 ? 'var(--volt)' : 'var(--tx)'}">${adonis ? fmtN(adonis, 2) : '—'}</div><div class="tiny muted">${adonis ? `Épaules ÷ taille · idéal 1,6${adonis >= 1.55 ? ' ✔' : ''}` : 'Renseigne épaules et taille'}</div></section>
      </div>
      <div class="sp"></div>
      <section class="card" style="--i:2"><h2>Tes chiffres</h2>
        <div class="kv"><span class="muted">Métabolisme de base</span><b>${fmtN(bmr())} kcal</b></div>
        <div class="kv"><span class="muted">Dépense au repos × 1,2</span><b>${fmtN(t.base)} kcal</b></div>
        <div class="kv"><span class="muted">Objectif calorique</span><b style="color:var(--vio)">${fmtN(t.kc)} kcal</b></div>
        <div class="kv"><span class="muted">Protéines (2 g/kg)</span><b>${t.p} g</b></div>
        <div class="kv"><span class="muted">Eau</span><b>${fmtN(t.water / 1000, 2)} L</b></div>
        <div class="kv"><span class="muted">Foulée à 6 km/h</span><b>${fmtN(stride() * 100)} cm · ${fmtN(1000 / stride())} pas/km</b></div>
        <div class="kv"><span class="muted">20 séries de pompes classiques</span><b>≈ ${fmtN(kcal3(EXM.pompe_classique) * 20)} kcal</b></div>
      </section>
      <section class="card" style="--i:3"><h2>Badges</h2><div class="sp"></div><div class="badges">${badges().map(([e, n, on]) => `<div class="badge ${on ? 'on' : ''}"><i>${e}</i>${n}</div>`).join('')}</div></section>
      <section class="card" style="--i:4"><h2>Profil</h2><div class="sp"></div>
        <div class="form">
          <label class="full">Prénom (facultatif)<input id="p_name" type="text" value="${esc(p.name)}" maxlength="20"></label>
          <label>Sexe<select id="p_sex"><option value="h" ${p.sex === 'h' ? 'selected' : ''}>Homme</option><option value="f" ${p.sex === 'f' ? 'selected' : ''}>Femme</option></select></label>
          <label>Âge<input id="p_age" type="number" inputmode="numeric" value="${p.age}"></label>
          <label>Taille (cm)<input id="p_height" type="number" inputmode="numeric" value="${p.height}"></label>
          <label>Poids (kg)<input id="p_weight" type="number" inputmode="decimal" step="0.1" value="${p.weight}"></label>
          <label>Poids visé (kg)<input id="p_goal" type="number" inputmode="decimal" step="0.1" value="${p.goal}"></label>
          <label>Objectif de pas<input id="p_stepsGoal" type="number" inputmode="numeric" step="500" value="${p.stepsGoal}"></label>
          <label>Déficit (kcal/j)<select id="p_deficit">${[300, 400, 500, 600, 750].map((v) => `<option value="${v}" ${+p.deficit === v ? 'selected' : ''}>${v}${v === 500 ? ' (conseillé)' : ''}</option>`).join('')}</select></label>
          <label>Repos entre séries<select id="p_rest">${[0, 15, 30, 45, 60, 90].map((v) => `<option value="${v}" ${+p.rest === v ? 'selected' : ''}>${v ? v + ' s' : 'Aucun'}</option>`).join('')}</select></label>
          <label>Foulée (cm, 0 = auto)<input id="p_stride" type="number" inputmode="numeric" value="${p.stride || 0}"></label>
          <label>Début du défi<input id="p_start" type="date" value="${p.start}"></label>
        </div>
        ${sw('p_voice', p.voice, 'Coach vocal', 'Annonce les séries et encourage pendant la séance')}${sw('p_sound', p.sound, 'Bips sonores', 'Décompte 3-2-1 avant chaque changement')}
        <div class="sp"></div><button class="btn pri full" data-act="saveProfile">Enregistrer le profil</button>
      </section>
      <section class="card" style="--i:5"><h2>Sur ton iPhone</h2>
        <div class="col small" style="margin-top:8px;color:var(--tx2)"><div class="ins">${ic('share', 's')}<span>Dans Safari : touche <b>Partager</b>, puis <b>Sur l'écran d'accueil</b>.</span></div><div class="ins">${ic('bolt', 's')}<span>L'app s'ouvre en plein écran et fonctionne hors ligne.</span></div><div class="ins">${ic('heart', 's')}<span>Tes données restent sur ton téléphone. Exporte-les de temps en temps.</span></div></div>
        <div class="sp"></div><div class="row"><button class="btn sec2 full" data-act="export">${ic('dl', 's')} Exporter</button><button class="btn sec2 full" data-act="import">${ic('ul', 's')} Importer</button></div>
        <div class="sp"></div><button class="btn ghost full" data-act="reset" style="color:var(--bad)">${ic('trash', 's')} Tout effacer</button>
      </section>
      <p class="tiny dim" style="text-align:center;padding:0 10px">Les calories sont des estimations (MET du Compendium of Physical Activities, formule de Mifflin-St Jeor, valeurs nutritionnelles moyennes CIQUAL/USDA). Elles ne remplacent pas l'avis d'un médecin ou d'un diététicien.</p>
    </div>`;
  };
  PAGES.me.after = () => {
    const ws = S.weights.slice().sort((a, b) => (a.d < b.d ? -1 : 1));
    bindChart(app, 'wt', (i) => `${dayLabel(ws[i].d)} : ${fmtN(ws[i].kg, 1)} kg`);
  };
  ACT.saveMeasure = () => {
    const v = (id) => { const e = $('#m_' + id); return e && e.value ? +e.value : null; };
    const kg = v('kg'); if (!kg || kg < 30 || kg > 300) return toast('Poids invalide', 'info');
    const m = { d: dk(), kg, waist: v('waist'), neck: v('neck'), shoulders: v('shoulders'), hip: v('hip') };
    S.weights = S.weights.filter((w) => w.d !== m.d).concat(m);
    P().weight = kg; save(); refresh(); toast('Mesure enregistrée. Continue comme ça !', 'check');
  };
  ACT.saveProfile = () => {
    const p = P(), g = (id) => $('#p_' + id);
    p.name = g('name').value.trim(); p.sex = g('sex').value;
    for (const k of ['age', 'height', 'weight', 'goal', 'stepsGoal', 'deficit', 'rest', 'stride']) { const v = +g(k).value; if (!isNaN(v)) p[k] = v; }
    p.age = clamp(p.age, 14, 99); p.height = clamp(p.height, 120, 230); p.weight = clamp(p.weight, 30, 300); p.stepsGoal = clamp(p.stepsGoal, 1000, 50000);
    if (g('start').value) p.start = g('start').value;
    p.voice = g('voice').checked; p.sound = g('sound').checked;
    save(); refresh(); toast('Profil enregistré', 'check');
  };
  ACT.export = () => {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `forge-sauvegarde-${dk()}.json`;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('Sauvegarde téléchargée', 'dl');
  };
  ACT.import = () => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
    i.onchange = () => {
      const f = i.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = async () => {
        try { const d = JSON.parse(r.result); if (!d || !d.v || !d.profile) throw new Error('format');
          if (await confirmBox('Importer', 'Remplacer les données actuelles par cette sauvegarde ?', 'Importer')) { const def = DEF(); S = Object.assign(def, d, { profile: Object.assign(def.profile, d.profile), watch: Object.assign(def.watch, d.watch || {}) }); save(); refresh(); toast('Données importées', 'check'); }
        } catch (e) { toast('Fichier invalide', 'info'); }
      };
      r.readAsText(f);
    };
    i.click();
  };
  ACT.reset = async () => { if (await confirmBox('Tout effacer', 'Toutes tes données (séances, pas, repas, pesées) seront supprimées de cet appareil.', 'Effacer')) { S = DEF(); save(); location.hash = '#home'; render(); showOnboarding(); } };

  // ───────────── LECTEUR DE SÉANCE ─────────────
  let PL = null, audioCtx = null;
  function beep(f = 880, d = 0.12, v = 0.18) {
    if (!P().sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v, audioCtx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + d);
      o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + d + 0.02);
    } catch (e) { /* audio indisponible */ }
  }
  let frVoice = null;
  function speak(txt) {
    if (!P().voice || !('speechSynthesis' in window)) return;
    try {
      const s = window.speechSynthesis;
      if (!frVoice) frVoice = s.getVoices().find((v) => /^fr(-|_)FR/i.test(v.lang)) || s.getVoices().find((v) => /^fr/i.test(v.lang)) || null;
      s.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'fr-FR'; u.rate = 1.04; if (frVoice) u.voice = frVoice; s.speak(u);
    } catch (e) { /* synthèse vocale indisponible */ }
  }
  async function wake(on) {
    try {
      if (on && 'wakeLock' in navigator) { PL.wl = await navigator.wakeLock.request('screen'); }
      else if (!on && PL && PL.wl) { PL.wl.release(); PL.wl = null; }
    } catch (e) { /* non supporté */ }
  }
  document.addEventListener('visibilitychange', () => { if (PL && !document.hidden && PL.phase !== 'done') wake(true); });

  function startPlayer(queue, opt = {}) {
    if (!queue.length) return;
    if (PL) stopPlayer();
    try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch (e) { /* */ }
    const el = document.createElement('div'); el.className = 'player work';
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    PL = { q: queue, opt, el, i: 0, seg: 0, phase: 'work', paused: false, end: 0, left: 0, len: 0, kind: 'w', logged: [], serSec: 0, last: performance.now(), fig: null, nextFig: null, beeped: -1, cheerT: 0 };
    el.innerHTML = `<div class="pl-top"><button class="icbtn" data-pl="quit" aria-label="Quitter">${ic('x', 's')}</button><div class="t"><b id="plTitle"></b><span class="small muted" id="plSub"></span></div><button class="icbtn" data-pl="voice" aria-label="Son">${ic(P().voice || P().sound ? 'vol' : 'mute', 's')}</button></div>
      <div class="pl-segs" id="plSegs">${queue.map(() => '<i></i>').join('')}</div>
      <div id="plMain" style="display:flex;flex-direction:column;flex:1;min-height:0"></div>`;
    el.addEventListener('click', onPlayerClick);
    wake(true);
    PL.timer = setInterval(tick, 100);
    speak(pick(PG.START_CHEERS));
    startSeries(opt.startAt || 0);
  }
  function plMainSeries() {
    const it = PL.q[PL.i], e = EXM[it.ex];
    const main = $('#plMain', PL.el);
    main.innerHTML = `<div class="pl-name"><h2>${esc(e.n)}</h2><div class="s">${esc(it.slot || catName(e.cat))} · ${esc(PG.FORMATS[it.fmt].n)}</div><div class="s" style="color:var(--tx);opacity:.8">${it.fmt === 'test' ? 'Maximum de pompes propres en 3 min : compte-les !' : 'Objectif : ' + esc(e.rx)}</div></div>
      <div class="pl-stage"><div class="figbox" id="plFig"></div></div>
      <div class="pl-timer"><div class="pl-ring"><svg viewBox="0 0 150 150"><circle class="tr" cx="75" cy="75" r="66"/><circle class="pg" id="plRing" cx="75" cy="75" r="66" stroke-dasharray="${2 * Math.PI * 66}" stroke-dashoffset="0"/><circle class="pg2" id="plRing2" cx="75" cy="75" r="56" stroke-dasharray="${2 * Math.PI * 56}" stroke-dashoffset="0"/></svg>
        <div class="c"><b id="plT">0</b><span id="plK">Effort</span></div></div>
        <div class="pl-side"><div><b id="plSer">3:00</b><span>Série restante</span></div><div><b id="plKc" style="color:var(--fire)">0</b><span>kcal séance</span></div><div><b>${fmtN(kcal3(e))}</b><span>kcal / 3 min</span></div></div></div>
      <div class="pl-cheer" id="plCheer"><span>${esc(pick(PG.CHEERS))}</span></div>
      <div class="pl-ctl"><button class="icbtn" data-pl="prev" aria-label="Série précédente">${ic('prev', 's')}</button><button class="icbtn lg pri" data-pl="pause" id="plPause" aria-label="Pause">${ic(PL.paused ? 'play' : 'pause', 'l')}</button><button class="icbtn" data-pl="next" aria-label="Série suivante">${ic('next', 's')}</button></div>`;
    if (PL.fig) PL.fig.destroy();
    PL.fig = mountBest($('#plFig', PL.el), e.id, exMus(e), { label: false, view: '34' });
    if (PL.paused) PL.fig.pause();
  }
  function plHeader() {
    $('#plTitle', PL.el).textContent = PL.phase === 'between' ? 'Récupération' : `Série ${PL.i + 1} / ${PL.q.length}`;
    $('#plSub', PL.el).textContent = PL.opt.title || '';
    $$('#plSegs i', PL.el).forEach((x, i) => { x.className = PL.logged.includes(i) ? 'd' : i === PL.i ? 'c' : ''; });
  }
  function startSeries(i) {
    PL.i = i; PL.seg = 0; PL.phase = 'work'; PL.serSec = 0;
    plMainSeries(); plHeader(); startSeg();
    const e = EXM[PL.q[i].ex];
    setTimeout(() => speak(`Série ${i + 1} sur ${PL.q.length}. ${e.n}.`), i === (PL.opt.startAt || 0) ? 1600 : 50);
    if (S.watch.live) watchNotify(`Série ${i + 1}/${PL.q.length} · ${e.n}`, `${PG.FORMATS[PL.q[i].fmt].n} · ${PL.q[i].fmt === 'test' ? 'max de pompes' : 'objectif ' + e.rx}`, { tag: 'forge-live', url: '#home' });
  }
  function startSeg() {
    const segs = PG.FORMATS[PL.q[PL.i].fmt].seg, s = segs[PL.seg];
    PL.kind = s[0]; PL.len = s[1]; PL.end = performance.now() + s[1] * 1000; PL.left = s[1]; PL.beeped = -1;
    const work = PL.kind !== 'r';
    PL.el.classList.toggle('work', work); PL.el.classList.toggle('rest', !work);
    const k = $('#plK', PL.el); if (k) k.textContent = PL.kind === 'wg' ? 'Côté gauche' : PL.kind === 'wd' ? 'Côté droit' : work ? 'Effort' : 'Récup';
    if (PL.fig) { if (work && !PL.paused) PL.fig.play(); else PL.fig.pause(); }
    beep(work ? 1046 : 660, work ? 0.22 : 0.18, 0.22);
    if (PL.seg > 0) { if (PL.kind === 'wg' || PL.kind === 'wd') speak(PL.kind === 'wg' ? 'Côté gauche' : 'Côté droit'); else if (work) speak('Go !'); }
  }
  function tick() {
    if (!PL || PL.phase === 'done') return;
    const now = performance.now(), dt = (now - PL.last) / 1000; PL.last = now;
    if (PL.paused) return;
    let guard = 0;
    while (PL.end - now <= 0 && guard++ < 50) { if (!advance()) return; }
    PL.left = (PL.end - now) / 1000;
    if (PL.phase === 'work') PL.serSec += dt;
    const secs = Math.ceil(PL.left);
    if (secs <= 3 && secs >= 1 && PL.beeped !== secs) { PL.beeped = secs; beep(740, 0.09, 0.15); }
    const T = $('#plT', PL.el); if (T) T.textContent = secs;
    const r = $('#plRing', PL.el); if (r) r.setAttribute('stroke-dashoffset', (2 * Math.PI * 66 * (1 - PL.left / PL.len)).toFixed(1));
    if (PL.phase === 'work') {
      const segs = PG.FORMATS[PL.q[PL.i].fmt].seg, done = segs.slice(0, PL.seg).reduce((a, s) => a + s[1], 0) + (PL.len - PL.left);
      const r2 = $('#plRing2', PL.el); if (r2) r2.setAttribute('stroke-dashoffset', (2 * Math.PI * 56 * (1 - done / 180)).toFixed(1));
      const rem = Math.max(0, 180 - done), ser = $('#plSer', PL.el); if (ser) ser.textContent = `${Math.floor(rem / 60)}:${String(Math.floor(rem % 60)).padStart(2, '0')}`;
      const kc = $('#plKc', PL.el); if (kc) kc.textContent = fmtN(sessionKcal() + kcalMin(EXM[PL.q[PL.i].ex].met) * PL.serSec / 60);
      if (now - PL.cheerT > 20000 && PL.kind !== 'r') { PL.cheerT = now; const c = $('#plCheer', PL.el); if (c) c.innerHTML = `<span>${esc(pick(PG.CHEERS))}</span>`; }
    }
  }
  const sessionKcal = () => PL.logged.reduce((a, i) => a + PL.kc[i], 0);
  function logSeries(sec) {
    const it = PL.q[PL.i], e = EXM[it.ex];
    PL.kc = PL.kc || {};
    if (PL.logged.includes(PL.i)) return;
    if (sec < 20) return;
    day().series.push({ ex: it.ex, fmt: it.fmt, sec: Math.round(Math.min(180, sec)), t: Date.now() });
    PL.kc[PL.i] = kcalMin(e.met) * Math.min(180, sec) / 60;
    PL.logged.push(PL.i); save();
  }
  function advance() { // fin du segment courant
    if (PL.phase === 'between') { startSeries(PL.i + 1); return true; }
    const segs = PG.FORMATS[PL.q[PL.i].fmt].seg;
    PL.seg++;
    if (PL.seg < segs.length) { startSeg(); return true; }
    logSeries(180);
    seriesEnd();
    return PL.phase !== 'done';
  }
  function seriesEnd() {
    if (PL.i >= PL.q.length - 1) { finish(); return; }
    if (PL.i === Math.floor(PL.q.length / 2) - 1) speak(pick(PG.HALF_CHEERS));
    const rest = +P().rest;
    if (!rest) { startSeries(PL.i + 1); return; }
    PL.phase = 'between'; PL.len = rest; PL.left = rest; PL.end = performance.now() + rest * 1000; PL.kind = 'r'; PL.beeped = -1;
    PL.el.classList.remove('work'); PL.el.classList.add('rest');
    const nx = PL.q[PL.i + 1], e = EXM[nx.ex];
    if (PL.fig) { PL.fig.destroy(); PL.fig = null; }
    $('#plMain', PL.el).innerHTML = `<div class="pl-name"><h2>Récupère</h2><div class="s">${esc(pick(PG.CHEERS))}</div></div>
      <div class="pl-stage" style="flex:none;margin:10px 0"><div class="pl-timer"><div class="pl-ring"><svg viewBox="0 0 150 150"><circle class="tr" cx="75" cy="75" r="66"/><circle class="pg" id="plRing" cx="75" cy="75" r="66" stroke-dasharray="${2 * Math.PI * 66}" stroke-dashoffset="0"/></svg><div class="c"><b id="plT">${rest}</b><span>Repos</span></div></div></div></div>
      <div class="small muted" style="text-align:center;margin-bottom:6px">À suivre · série ${PL.i + 2} / ${PL.q.length}</div>
      <div class="stage" style="flex:1;min-height:120px;aspect-ratio:auto"><div id="plNext" style="position:absolute;inset:0"></div></div>
      <div class="pl-name" style="margin-top:10px"><h2 style="font-size:21px">${esc(e.n)}</h2><div class="s">${esc(musNames(e.m.p).join(' · '))} · ${fmtN(kcal3(e))} kcal</div></div>
      <div class="row" style="margin-top:14px"><button class="btn sec2 full" data-pl="more">+15 s</button><button class="btn pri full" data-pl="skipRest">Go maintenant</button></div>`;
    PL.nextFig = window.ForgeAnim.mount($('#plNext', PL.el), e.id, exMus(e), { label: false });
    plHeader();
    speak(`Récupération. Ensuite : ${e.n}.`);
  }
  function finish() {
    PL.phase = 'done'; clearInterval(PL.timer); wake(false);
    if (PL.fig) { PL.fig.destroy(); PL.fig = null; }
    const n = PL.logged.length, kc = sessionKcal(), min = PL.logged.reduce((a, i) => a + 3, 0);
    if (PL.opt.planDay && (n >= 16 || peek(dk()).series.length >= 20)) S.done[PL.opt.planDay] = dk();
    if (PL.opt.planDay) delete S.resume;
    if (n >= 10) { S.sess = S.sess || {}; S.sess[dk()] = 1; }
    save();
    const cnt = {}; PL.logged.forEach((i) => { const e = EXM[PL.q[i].ex]; e.m.p.forEach((m) => { cnt[m] = (cnt[m] || 0) + 2; }); e.m.s.forEach((m) => { cnt[m] = (cnt[m] || 0) + 1; }); });
    const sorted = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
    const mp = sorted.slice(0, 6).map((x) => x[0]), ms = sorted.slice(6).map((x) => x[0]);
    PL.el.className = 'player work';
    $('#plSegs', PL.el).innerHTML = PL.q.map((_, i) => `<i class="${PL.logged.includes(i) ? 'd' : ''}"></i>`).join('');
    $('#plTitle', PL.el).textContent = 'Séance terminée';
    const isTest = PL.q.some((q) => q.fmt === 'test') && PL.opt.planDay;
    $('#plMain', PL.el).innerHTML = `<div class="pl-done"><div class="trophy">${ic('trophy')}</div><h2>${esc(pick(PG.END_CHEERS))}</h2>
      <p class="muted">${n} série${n > 1 ? 's' : ''} · ${min} min d'effort</p>
      <div class="statrow"><div class="stat"><b style="color:var(--fire)">${fmtN(kc)}</b><span>kcal brûlées</span></div><div class="stat"><b style="color:var(--volt)">${n}</b><span>séries</span></div><div class="stat"><b>${fmtN(kc / 7.7)} g</b><span>gras (équiv.)</span></div></div>
      ${isTest ? `<div class="card" style="margin-top:14px;text-align:left"><h3>Ton test de pompes (3 min)</h3><div class="addrow" style="margin:0"><input id="testIn" type="number" inputmode="numeric" placeholder="Nombre de pompes" value="${S.test[PL.opt.planDay] || ''}"><button class="btn pri" data-pl="saveTest">OK</button></div>${S.test[1] && PL.opt.planDay === 21 ? `<p class="small muted" style="margin:8px 0 0">Jour 1 : ${S.test[1]} pompes.</p>` : ''}</div>` : ''}
      <div class="card" style="margin-top:14px;background:var(--s1)"><h3 style="text-align:left">Muscles travaillés</h3>${window.ForgeBody.svg({ p: mp, s: ms })}</div>
      <button class="btn pri full" data-pl="close">Terminer</button><div class="sp"></div></div>`;
    speak(`Séance terminée. ${n} séries, ${Math.round(kc)} calories. Bravo !`);
    if (S.watch.end) watchNotify('Séance terminée 🏆', `${n} séries · ${min} min · ${fmtN(kc)} kcal. ${pick(PG.END_CHEERS)}`, { tag: 'forge-live', url: '#home' });
    beep(784, 0.15); setTimeout(() => beep(1046, 0.3), 160);
    confetti();
  }
  function stopPlayer() {
    if (!PL) return;
    clearInterval(PL.timer); wake(false);
    if (PL.phase !== 'done' && PL.opt.planDay) { const nx = PL.logged.length ? Math.max(...PL.logged) + 1 : PL.i; S.resume = { n: PL.opt.planDay, d: dk(), i: Math.min(nx, PL.q.length - 1) }; save(); }
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* */ }
    if (PL.fig) PL.fig.destroy(); if (PL.nextFig) PL.nextFig.destroy();
    PL.el.remove(); PL = null; document.body.style.overflow = '';
    refresh();
  }
  async function onPlayerClick(ev) {
    const b = ev.target.closest('[data-pl]'); if (!b || !PL) return;
    const a = b.dataset.pl;
    if (a === 'pause') {
      PL.paused = !PL.paused;
      if (PL.paused) { PL.left = (PL.end - performance.now()) / 1000; if (PL.fig) PL.fig.pause(); speak('Pause'); }
      else { PL.end = performance.now() + PL.left * 1000; PL.last = performance.now(); if (PL.fig && PL.kind !== 'r') PL.fig.play(); }
      b.innerHTML = ic(PL.paused ? 'play' : 'pause', 'l');
    } else if (a === 'next') {
      if (PL.phase === 'work') { logSeries(PL.serSec); seriesEnd(); }
      else if (PL.phase === 'between') startSeries(PL.i + 1);
    } else if (a === 'prev') {
      if (PL.phase === 'work' && PL.serSec > 5) startSeries(PL.i); else startSeries(Math.max(0, PL.i - (PL.phase === 'between' ? 0 : 1)));
    } else if (a === 'skipRest') { startSeries(PL.i + 1); }
    else if (a === 'more') { PL.end += 15000; PL.len += 15; }
    else if (a === 'voice') { const on = !(P().voice || P().sound); P().voice = on; P().sound = on; save(); b.innerHTML = ic(on ? 'vol' : 'mute', 's'); toast(on ? 'Son activé' : 'Son coupé', on ? 'vol' : 'mute'); }
    else if (a === 'saveTest') { const v = +$('#testIn', PL.el).value; if (v > 0) { S.test[PL.opt.planDay] = v; save(); toast(S.test[1] && PL.opt.planDay === 21 ? `${v} pompes : ${v - S.test[1] >= 0 ? '+' : ''}${v - S.test[1]} depuis le jour 1 !` : `${v} pompes enregistrées`, 'trophy'); } }
    else if (a === 'close') stopPlayer();
    else if (a === 'quit') {
      if (PL.phase === 'done') return stopPlayer();
      const was = PL.paused; if (!was) b.closest('.player').querySelector('[data-pl="pause"]')?.click();
      if (await confirmBox('Arrêter la séance ?', `${PL.logged.length} série${PL.logged.length > 1 ? 's' : ''} déjà enregistrée${PL.logged.length > 1 ? 's' : ''}. Tu pourras reprendre où tu en étais.`, 'Arrêter')) stopPlayer();
      else if (!was && PL) PL.el.querySelector('[data-pl="pause"]')?.click();
    }
  }

  // ───────────── Confettis ─────────────
  function confetti(o = {}) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'); c.id = 'confetti'; document.body.appendChild(c);
    const x = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr; x.scale(dpr, dpr);
    const cols = ['#ff8a00', '#ff4d2e', '#ff2d78', '#06b6d4', '#7c5cff', '#16a34a', '#ffd23f'];
    const ox = o.x != null ? o.x : innerWidth / 2, oy = o.y != null ? o.y : innerHeight * 0.35, small = o.n && o.n < 100;
    const ps = Array.from({ length: o.n || 150 }, () => ({ x: ox + (Math.random() - 0.5) * (small ? 30 : 120), y: oy, vx: (Math.random() - 0.5) * (small ? 9 : 13), vy: -Math.random() * (small ? 10 : 15) - 3, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, c: pick(cols) }));
    const t0 = performance.now();
    const step = (t) => {
      const k = (t - t0) / 1000; x.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of ps) { p.vy += 0.42; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - k / 3); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); }
      if (k < 3) requestAnimationFrame(step); else c.remove();
    };
    requestAnimationFrame(step);
  }

  // ───────────── Accueil premier lancement ─────────────
  function showOnboarding() {
    const o = document.createElement('div'); o.className = 'onb';
    const p = P();
    o.innerHTML = `<div class="in">
      <div class="logo"><i>${ic('bolt', 's')}</i>FORGE</div>
      <h1>Forge ton corps.<br><em>21 jours.</em></h1>
      <p class="muted" style="margin:0 0 14px">Ton coach poids du corps : pompes, dos en V, abdos dessinés, pas et nutrition.</p>
      <div style="height:170px;margin:0 -8px 6px" id="onbFig"></div>
      <div class="feat"><div class="b" style="background:var(--volt-bg);color:var(--volt)">${ic('dumb')}</div><div><b>80 exercices animés</b><span>28 variantes de pompes, fiches, muscles, calories</span></div></div>
      <div class="feat"><div class="b" style="background:var(--fire-bg);color:var(--fire)">${ic('timer')}</div><div><b>Séances de 20 × 3 min guidées</b><span>Chrono, coach vocal, encouragements</span></div></div>
      <div class="feat"><div class="b" style="background:var(--cyan-bg);color:var(--cyan)">${ic('steps')}</div><div><b>Marche à 6 km/h</b><span>Pas + minutes = calories et muscles</span></div></div>
      <div class="feat"><div class="b" style="background:var(--vio-bg);color:var(--vio)">${ic('food')}</div><div><b>Calories et micronutriments</b><span>Skyr, belVita, jambon, œufs, légumes déjà prêts</span></div></div>
      <h3 style="margin:18px 0 10px">Pour des calories justes</h3>
      <div class="form">
        <label>Sexe<select id="o_sex"><option value="h">Homme</option><option value="f">Femme</option></select></label>
        <label>Âge<input id="o_age" type="number" inputmode="numeric" value="${p.age}"></label>
        <label>Taille (cm)<input id="o_height" type="number" inputmode="numeric" value="${p.height}"></label>
        <label>Poids (kg)<input id="o_weight" type="number" inputmode="decimal" step="0.1" value="${p.weight}"></label>
        <label class="full">Prénom (facultatif)<input id="o_name" type="text" maxlength="20"></label>
      </div>
      <div class="sp"></div><button class="btn pri full glow" id="o_go">${ic('bolt', 's')} Commencer le défi</button>
      <p class="tiny dim" style="text-align:center;margin-top:12px">Tout reste sur ton téléphone. Modifiable à tout moment dans ton profil.</p>
    </div>`;
    document.body.appendChild(o);
    window.ForgeAnim.mount($('#onbFig', o), 'pompe_hindu', exMus(EXM.pompe_hindu), { label: false });
    $('#o_go', o).addEventListener('click', () => {
      const v = (id) => +$('#o_' + id, o).value;
      Object.assign(p, { sex: $('#o_sex', o).value, age: clamp(v('age') || 30, 14, 99), height: clamp(v('height') || 178, 120, 230), weight: clamp(v('weight') || 80, 30, 300), name: $('#o_name', o).value.trim(), onb: true, start: dk() });
      p.goal = Math.round((p.weight - 4) * 10) / 10;
      if (!S.weights.length) S.weights.push({ d: dk(), kg: p.weight });
      save(); o.style.transition = 'opacity .4s'; o.style.opacity = '0'; setTimeout(() => o.remove(), 400);
      render(); toast(`C'est parti${p.name ? ', ' + p.name : ''} ! Jour 1.`, 'bolt');
    });
  }

  // ───────────── MONTRE (REDMI Watch 6) ─────────────
  const FW = window.ForgeWatch, RM = window.ForgeReminders;
  const API = location.hostname === 'forge-coach-21j.netlify.app' ? '' : 'https://forge-coach-21j.netlify.app';
  const WS = () => S.watch;
  const nearestDayN = (k) => daysBetween(P().start, k) + 1;
  function remText(id) {
    const t = targets();
    const pdj = (foodById('skyr').v.kc * 130 + foodById('belvita').v.kc * 25) / 100;
    switch (id) {
      case 'seance': return ['FORGE · Séance du jour', '20 séries de 3 min : pompes, dos et abdos. Lance-la depuis FORGE.'];
      case 'vacuum': return ['Vacuum du matin', '5 × 20 s à jeun : expire tout, rentre le nombril vers la colonne.'];
      case 'pdj': return ['Petit-déjeuner', `Skyr 130 g + 2 belVita ≈ ${fmtN(pdj)} kcal. Note-le en un geste dans FORGE.`];
      case 'eau': return ['Hydratation 💧', `Un grand verre d'eau (250 ml). Objectif : ${fmtN(t.water / 1000, 1)} L aujourd'hui.`];
      case 'marche': return ['Pause marche', `10 min à 6 km/h ≈ ${fmtN(Math.round(1000 / stride() / 10) * 10)} pas et ${fmtN(walkInfo(0, 10).kcal)} kcal.`];
      case 'dej': return ['Déjeuner', 'Moitié légumes, une portion de protéines. Pense à noter ton repas.'];
      case 'diner': return ['Dîner', 'Léger et protéiné. Doucement sur le sel : sauce soja et jambon.'];
      case 'bilan': return ['Bilan du soir', `20 séries et ${fmtN(P().stepsGoal)} pas : c'est fait ? Ouvre FORGE pour voir ton bilan.`];
      case 'dodo': return ['Coucher dans 15 min', '7 à 9 h de sommeil : c\'est la nuit que le gras fond et que le muscle se construit.'];
      case 'pesee': return ['Pesée du lundi', 'À jeun, après les toilettes. Note aussi ton tour de taille dans FORGE.'];
      case 'cadran': return ['Ton cadran du jour', 'Ouvre FORGE › Montre pour mettre ta REDMI Watch à jour.'];
      default: return ['FORGE', ''];
    }
  }
  /** Liste complète des rappels (catalogue + réglages de l'utilisateur + messages du jour). */
  function reminderList() {
    return FW.CATALOG.map((c) => {
      const u = WS().rem[c.id] || {};
      const [title, body] = remText(c.id);
      const r = { id: c.id, on: u.on != null ? u.on : c.on, title, body, url: c.url };
      if (c.every) Object.assign(r, { every: u.every || c.every, from: u.from || c.from, to: u.to || c.to }); else r.at = u.at || c.at;
      if (c.days) r.days = c.days;
      if (c.id === 'seance') {
        r.dates = {};
        for (let i = 0; i < 21; i++) {
          const d = addDays(P().start, i), n = i + 1;
          if (d < dk()) continue;
          const p = PG.day(n), kc = p.series.reduce((a, s) => a + kcal3(EXM[s.ex]), 0);
          const top = [...new Set(p.series.filter((s) => s.slot !== 'Échauffement').map((s) => EXM[s.ex].n))].slice(0, 3).join(', ');
          r.dates[d] = { title: `J${n}/21 · ${p.t.n}`, body: `20 × 3 min · ≈ ${fmtN(kc)} kcal · ${top}. On y va !` };
        }
      }
      return r;
    });
  }
  const prefsPayload = () => ({ tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris', reminders: reminderList() });
  function todayReminders() {
    const now = `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`, wd = new Date().getDay(), out = [];
    for (const r of reminderList()) {
      if (!r.on || (r.days && !r.days.includes(wd))) continue;
      for (const hm of RM.slots(r)) if (hm > now) out.push({ hm, n: FW.CATALOG.find((c) => c.id === r.id).n });
    }
    return out.sort((a, b) => (a.hm < b.hm ? -1 : 1));
  }
  function faceData() {
    const k = dk(), cd = Math.min(challengeDay(), 21), p = PG.day(cd), t = targets(), ft = foodTotals(k), n = stepsOf(k), si = walkTotals(k), w = workoutOf(k);
    const heroId = (p.series.find((s) => ['pecs', 'epaules', 'bras', 'dos'].includes(EXM[s.ex].cat) && EXM[s.ex].pompe && s.fmt !== 'test') || { ex: 'pompe_classique' }).ex, he = EXM[heroId];
    const st = window.ForgeAnim.staticSVG(heroId, exMus(he), 0.12);
    const ws = S.weights.slice().sort((a, b) => (a.d < b.d ? -1 : 1)), last = ws[ws.length - 1];
    return {
      dateLabel: new Date().toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase(),
      day: { n: cd, today: challengeDay(), title: p.t.n, phase: p.phase.n, kcal: p.series.reduce((a, s) => a + kcal3(EXM[s.ex]), 0), steps: p.steps },
      series: p.series.map((s) => ({ n: EXM[s.ex].n, k: kcal3(EXM[s.ex]) })),
      cal: { done: Object.keys(S.done).map(Number), types: PG.SCHEDULE },
      rings: { series: { v: w.n, g: 20, txt: `${w.n}/20` }, steps: { v: n, g: P().stepsGoal, txt: n >= 1000 ? fmtN(n / 1000, 1) + 'k' : String(n) }, kcal: { v: ft.kc, g: t.kc, txt: fmtN(ft.kc) }, water: { v: peek(k).water || 0, g: t.water, txt: fmtN((peek(k).water || 0) / 1000, 1) + ' L' } },
      food: { kc: ft.kc, target: t.kc, p: ft.p, g: ft.g, l: ft.l, tp: t.p, tg: t.g, tl: t.l },
      steps: { n, goal: P().stepsGoal, km: si.km, min: si.min, kcal: si.kcal },
      hero: { n: he.n, k: kcal3(he), m: musNames(he.m.p).slice(0, 2).join(', ') }, heroSvg: st.svg, heroRatio: st.ratio,
      progress: { kg: last ? last.kg : P().weight, start: ws.length ? ws[0].kg : P().weight, goal: P().goal, adonis: last && last.shoulders && last.waist ? last.shoulders / last.waist : null },
      reminders: todayReminders(),
      quote: PG.CHEERS[(daysBetween('2026-01-01', k) * 7) % PG.CHEERS.length],
    };
  }
  async function watchNotify(title, body, o = {}) { return FW.notify(title, body, o); }

  // Service push (rappels app fermée)
  const b64u = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const u8 = (b64) => { const p = '='.repeat((4 - (b64.length % 4)) % 4), raw = atob((b64 + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...raw].map((ch) => ch.charCodeAt(0))); };
  async function api(path, body, ms = 6000) {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const tm = setTimeout(() => ctl && ctl.abort(), ms);
    try {
      const r = await fetch(API + '/api/' + path, Object.assign(body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}, ctl ? { signal: ctl.signal } : {}));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(tm); }
  }
  async function checkServer() { try { UI.server = await api('status', null, 4000); } catch (e) { UI.server = { ok: false, down: true }; } return UI.server; }
  async function pushOn() {
    if (!FW.pushCapable()) throw new Error(FW.isIOS() && !FW.standalone() ? 'install' : 'unsupported');
    if (Notification.permission !== 'granted' && (await Notification.requestPermission()) !== 'granted') throw new Error('denied');
    const reg = await navigator.serviceWorker.ready;
    const { publicKey } = await api('vapid');
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(publicKey) });
    await api('subscribe', { subscription: sub.toJSON(), prefs: prefsPayload() });
    WS().push = true; WS().synced = Date.now(); save();
  }
  async function pushOff() {
    try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) { await api('unsubscribe', { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); } } catch (e) { /* */ }
    WS().push = false; save();
  }
  let syncT = 0;
  function pushSync(delay = 800) {
    if (!WS().push || !FW.pushCapable()) return;
    clearTimeout(syncT);
    syncT = setTimeout(async () => {
      try {
        const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
        if (!sub) { WS().push = false; save(); return; }
        await api('subscribe', { subscription: sub.toJSON(), prefs: prefsPayload() });
        WS().synced = Date.now(); save();
      } catch (e) { /* hors ligne : nouvel essai au prochain lancement */ }
    }, delay);
  }
  function openCalendar() {
    const payload = { tz: prefsPayload().tz, start: dk(), days: 21, reminders: reminderList() };
    if (UI.server && UI.server.ok !== undefined && !UI.server.down) { location.href = `${API || location.origin}/api/ics?p=${b64u(JSON.stringify(payload))}`; return; }
    const blob = new Blob([RM.ics(payload.reminders, payload.start, 21)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'forge-rappels.ics'; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 4000);
    openSheet({ title: 'Rappels dans le calendrier', body: `<p>Le fichier <b>forge-rappels.ics</b> contient ${RM.events(payload.reminders, payload.start, 21).length} rappels sur 21 jours, chacun avec une alerte.</p><ol class="steps"><li>Ouvre le fichier puis touche <b>Ajouter tout</b> (Calendrier iPhone).</li><li>Dans Mi Fitness › Notifications et appels, active les notifications du <b>Calendrier</b>.</li><li>Chaque alerte vibrera sur ta REDMI Watch 6.</li></ol><p class="small muted">Si rien ne s'ouvre, partage le fichier depuis Fichiers › Téléchargements vers Calendrier.</p>` });
  }

  // Page
  const WIDGET_N = Object.fromEntries(FW.WIDGETS.map((w) => [w.id, w.n]));
  function watchStatus() {
    const perm = FW.canNotify() ? Notification.permission : 'unsupported';
    const nOn = reminderList().filter((r) => r.on).length;
    return { perm, nOn, installed: FW.standalone(), push: WS().push };
  }
  PAGES.watch = () => {
    const st = watchStatus(), d = WS().design, srv = UI.server;
    const stepRow = (ok, n, title, body, act) => `<div class="wstep ${ok ? 'ok' : ''}"><span class="n">${ok ? ic('check', 'xs') : n}</span><div class="tx"><b>${title}</b><div class="small muted">${body}</div>${act || ''}</div></div>`;
    const seg = (key, opts) => `<div class="seg" data-wseg="${key}">${opts.map((o) => `<button class="${String(d[key]) === String(o.id) ? 'on' : ''}" data-v="${o.id}">${esc(o.n)}</button>`).join('')}</div>`;
    const wchips = (slot) => `<div class="chips" data-wslot="${slot}">${FW.WIDGETS.map((w) => `<button class="chip ${d[slot] === w.id ? 'on' : ''}" data-v="${w.id}">${esc(w.n)}</button>`).join('')}</div>`;
    const faceAgo = WS().faceAt ? Math.round((Date.now() - WS().faceAt) / 36e5) : null;
    return `<header class="top"><div><div class="sub">Montre connectée</div><h1>${FW.DEVICE.name}</h1></div><span class="tag">${FW.DEVICE.w} × ${FW.DEVICE.h}</span></header>
    <div class="stg">
      <section class="card watchhero" style="--i:0">
        <div class="watchdev"><span class="crown"></span><div class="scr"><canvas id="wPrev" width="${FW.W}" height="${FW.H}"></canvas></div></div>
        <div class="wstat">
          <div class="row"><span class="dot ${st.perm === 'granted' ? 'on' : ''}"></span><span><b>Notifications</b><br><span class="small muted">${st.perm === 'granted' ? 'Autorisées' : st.perm === 'denied' ? 'Refusées (Réglages iPhone)' : st.perm === 'unsupported' ? 'Non disponibles ici' : 'À autoriser'}</span></span></div>
          <div class="row"><span class="dot ${st.nOn ? 'on' : ''}"></span><span><b>${st.nOn} rappels actifs</b><br><span class="small muted">${st.push ? 'Push, même app fermée' : 'Calendrier ou push'}</span></span></div>
          <div class="row"><span class="dot ${faceAgo != null && faceAgo < 24 ? 'on' : ''}"></span><span><b>Cadran</b><br><span class="small muted">${faceAgo == null ? 'Pas encore créé' : faceAgo < 1 ? 'Créé à l\'instant' : `Créé il y a ${faceAgo} h`}</span></span></div>
          <button class="btn sm pri" data-act="wTest">${ic('bolt', 'xs')} Tester sur la montre</button>
        </div>
      </section>

      <section class="card" style="--i:1"><h2>Connexion en 3 étapes</h2><p class="small muted" style="margin:2px 0 12px">Ta montre affiche les notifications de l'iPhone grâce à Mi Fitness. FORGE s'en sert pour lui parler.</p>
        ${stepRow(st.installed, 1, 'Installer FORGE sur l\'écran d\'accueil', 'Safari › Partager › Sur l\'écran d\'accueil. Sur iPhone, les notifications web ne marchent que depuis l\'icône.')}
        ${stepRow(st.perm === 'granted', 2, 'Autoriser les notifications', 'FORGE pourra envoyer rappels et annonces de séries.', st.perm === 'granted' ? '' : `<button class="btn xs sec2" data-act="wPerm" style="margin-top:8px">Autoriser</button>`)}
        ${stepRow(!!WS().mifit, 3, 'Activer FORGE dans Mi Fitness', 'Mi Fitness › Appareil › Notifications et appels › Notifications d\'applications : active FORGE (ou « Autres applications ») et Calendrier.', `<label class="row small" style="margin-top:8px;gap:8px"><input type="checkbox" id="wMifit" style="width:auto" ${WS().mifit ? 'checked' : ''}> C'est fait</label>`)}
      </section>

      <section class="card" style="--i:2"><div class="row sb"><h2>Studio de cadrans</h2><span class="tag volt">Widgets</span></div>
        <p class="small muted" style="margin:2px 0 12px">Compose ton cadran avec les widgets FORGE, à la résolution exacte de la montre. L'image se pose sur le cadran « Personnalisé » de Mi Fitness, qui dessine l'heure par-dessus.</p>
        <div class="chips" id="wPresets">${FW.PRESETS.map((p) => `<button class="chip" data-p="${p.id}">${esc(p.n)}</button>`).join('')}</div>
        ${(WS().saved || []).length ? `<div class="lab" style="margin-top:12px">Mes cadrans</div><div class="chips" id="wSaved">${WS().saved.map((x, i) => `<span class="chip" style="padding-right:4px"><button data-ap="${i}">${esc(x.n)}</button><button data-rm="${i}" aria-label="Supprimer" style="margin-left:6px;opacity:.6">${ic('x', 'xs')}</button></span>`).join('')}</div>` : ''}
        <div class="col" style="gap:12px;margin-top:12px">
          <div><div class="lab">Zone de l'heure</div>${seg('clock', FW.CLOCKS)}</div>
          <div><div class="lab">Disposition</div>${seg('full', [{ id: false, n: '2 widgets' }, { id: true, n: '1 grand widget' }])}</div>
          <div><div class="lab">${d.full ? 'Widget' : 'Widget du haut'} · ${esc(WIDGET_N[d.a])}</div>${wchips('a')}</div>
          ${d.full ? '' : `<div><div class="lab">Widget du bas · ${esc(WIDGET_N[d.b])}</div>${wchips('b')}</div>`}
          <div><div class="lab">Couleur</div><div class="swatches" data-wseg="accent">${FW.ACCENTS.map((a) => `<button class="${d.accent === a.id ? 'on' : ''}" data-v="${a.id}" style="--c:${a.c}" aria-label="${esc(a.n)}"></button>`).join('')}</div></div>
          <div><div class="lab">Fond</div>${seg('bg', FW.BGS)}</div>
        </div>
        <div class="sp"></div>
        <div class="row"><button class="btn sec2" data-act="wGuide" style="flex:none" aria-label="Comment poser le cadran">${ic('info', 's')}</button><button class="btn sec2" data-act="wSave" style="flex:none">${ic('plus', 's')} Sauver</button><button class="btn pri full" data-act="wExport">${ic('dl', 's')} Envoyer à la montre</button></div>
        <p class="tiny dim" style="margin:10px 0 0">Les chiffres sont ceux du moment où tu crées l'image : régénère ton cadran chaque matin (rappel « Cadran du jour »).</p>
      </section>

      <section class="card" style="--i:3"><div class="row sb"><h2>Rappels sur la montre</h2><span class="tag">${st.nOn} actifs</span></div>
        <div class="deliv">
          <div class="dv"><div><b>${ic('bolt', 'xs')} Push · même app fermée</b><div class="tiny muted">${!FW.pushCapable() ? (FW.isIOS() && !st.installed ? 'Installe d\'abord FORGE sur l\'écran d\'accueil' : 'Non disponible dans ce navigateur') : srv && srv.down ? 'Serveur de rappels pas encore en ligne' : st.push ? `Actif · synchronisé${WS().synced ? ' ' + new Date(WS().synced).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''}` : 'Envoie chaque rappel à l\'heure pile'}</div></div>
            <label class="switch"><input type="checkbox" id="wPush" ${st.push ? 'checked' : ''} ${FW.pushCapable() ? '' : 'disabled'}><span></span></label></div>
          <div class="dv"><div><b>${ic('cal', 'xs')} Calendrier iPhone</b><div class="tiny muted">Sans serveur : 21 jours de rappels avec alerte</div></div><button class="btn xs sec2" data-act="wCal">Ajouter</button></div>
        </div>
        <div class="rlist">${reminderList().map((r) => { const c = FW.CATALOG.find((x) => x.id === r.id); return `<div class="rem ${r.on ? '' : 'off'}">
          <span class="ri">${ic(c.ic, 's')}</span>
          <div class="tx"><b>${esc(c.n)}</b><div class="tiny muted">${r.id === 'seance' ? 'Message du jour du défi (J1 à J21)' : esc(r.body)}</div></div>
          <label class="switch"><input type="checkbox" data-rem="${r.id}" data-k="on" ${r.on ? 'checked' : ''}><span></span></label>
          <div class="ctl">${r.every ? `<span class="tiny muted">Toutes les</span><select data-rem="${r.id}" data-k="every" aria-label="Fréquence">${[1, 1.5, 2, 3, 4].map((v) => `<option value="${v}" ${+r.every === v ? 'selected' : ''}>${fmtN(v, 1)} h</option>`).join('')}</select><span class="tiny muted">${r.from}–${r.to}</span>` : `<span class="tiny muted">${r.days ? 'Lundi à' : 'Chaque jour à'}</span><input type="time" data-rem="${r.id}" data-k="at" value="${r.at}" aria-label="Heure">`}
            <button class="btn xs sec2" data-act="wTry" data-id="${r.id}">${ic('play', 'xs')} Essayer</button></div></div>`; }).join('')}</div>
      </section>

      <section class="card" style="--i:4"><h2>Pendant la séance</h2>
        <div class="row sb" style="padding:10px 0;border-bottom:1px solid var(--line)"><div><b class="small">Annoncer chaque série sur la montre</b><div class="tiny muted">« Série 6/20 · Pompe diamant » vibre au poignet</div></div><label class="switch"><input type="checkbox" id="wLive" ${WS().live ? 'checked' : ''}><span></span></label></div>
        <div class="row sb" style="padding:10px 0"><div><b class="small">Bilan de fin de séance</b><div class="tiny muted">Séries, durée et calories envoyées à la montre</div></div><label class="switch"><input type="checkbox" id="wEnd" ${WS().end ? 'checked' : ''}><span></span></label></div>
      </section>

      <details class="fold" style="--i:5"><summary>Et une vraie app installée sur la montre ? ${ic('chd', 's')}</summary><div class="in">
        <p>La REDMI Watch 6 tourne sous HyperOS 3 (Xiaomi Vela). Xiaomi n'autorise l'installation d'apps tierces qu'aux partenaires sous contrat : le menu d'installation de Mi Fitness est réservé aux développeurs approuvés, et la liaison montre ↔ téléphone exige une app Android signée avec le même certificat. Rien de tout ça n'est possible depuis un iPhone aujourd'hui.</p>
        <p>FORGE passe donc par les deux portes ouvertes : les <b>notifications</b> (relayées par Mi Fitness, même app fermée grâce au push) et le <b>cadran personnalisé</b> (tes widgets en image, posés par Mi Fitness).</p>
        <p class="small muted">Si Xiaomi ouvre son kit aux développeurs indépendants, le programme et les données de FORGE sont prêts à être portés sur une app montre.</p>
      </div></details>
    </div>`;
  };
  PAGES.watch.after = () => {
    const prev = $('#wPrev');
    const draw = () => FW.render(prev, WS().design, faceData(), { ghost: true }).catch(() => {});
    draw();
    const setD = (k, v) => { WS().design[k] = v; save(); refresh(); };
    $$('[data-wseg]').forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; const k = g.dataset.wseg, v = b.dataset.v; setD(k, k === 'full' ? v === 'true' : v); }));
    $$('[data-wslot]').forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) setD(g.dataset.wslot, b.dataset.v); }));
    const sv = $('#wSaved');
    if (sv) sv.addEventListener('click', (e) => {
      const a = e.target.closest('[data-ap]'), r = e.target.closest('[data-rm]');
      if (a) { Object.assign(WS().design, WS().saved[+a.dataset.ap].design); save(); refresh(); toast(`Cadran « ${WS().saved[+a.dataset.ap].n} » chargé`, 'check'); }
      else if (r) { WS().saved.splice(+r.dataset.rm, 1); save(); refresh(); toast('Cadran supprimé', 'trash'); }
    });
    $('#wPresets').addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (!b) return; const p = FW.PRESETS.find((x) => x.id === b.dataset.p); Object.assign(WS().design, { clock: p.clock, a: p.a, b: p.b, full: p.full, accent: p.accent, bg: p.bg }); save(); refresh(); toast(`Modèle « ${p.n} » appliqué`, 'spark'); });
    $$('[data-rem]').forEach((el) => el.addEventListener('change', () => {
      const id = el.dataset.rem, k = el.dataset.k, u = (WS().rem[id] = WS().rem[id] || {});
      u[k] = k === 'on' ? el.checked : k === 'every' ? +el.value : el.value;
      save(); pushSync(); if (k === 'on') refresh();
    }));
    const mi = $('#wMifit'); if (mi) mi.addEventListener('change', () => { WS().mifit = mi.checked; save(); refresh(); });
    $('#wLive').addEventListener('change', (e) => { WS().live = e.target.checked; save(); });
    $('#wEnd').addEventListener('change', (e) => { WS().end = e.target.checked; save(); });
    $('#wPush').addEventListener('change', async (e) => {
      const on = e.target.checked;
      try {
        if (on) { await pushOn(); toast('Rappels push activés : ta montre les recevra à l\'heure', 'bolt'); await api('test', { endpoint: (await (await navigator.serviceWorker.ready).pushManager.getSubscription()).endpoint }).catch(() => {}); }
        else { await pushOff(); toast('Rappels push désactivés', 'mute'); }
      } catch (err) {
        e.target.checked = false; WS().push = false; save();
        const m = String(err && err.message);
        toast(m === 'install' ? 'Installe FORGE sur l\'écran d\'accueil puis réessaie' : m === 'denied' ? 'Notifications refusées : Réglages › FORGE' : 'Serveur de rappels injoignable : utilise le calendrier', 'info');
      }
      refresh();
    });
    if (!UI.server) checkServer().then(() => { if (route() === 'watch') refresh(); });
  };
  ACT.wPerm = async () => {
    if (!FW.canNotify()) return toast('Notifications non disponibles ici. Installe FORGE sur l\'écran d\'accueil.', 'info');
    if (FW.isIOS() && !FW.standalone()) return toast('Sur iPhone, installe d\'abord FORGE sur l\'écran d\'accueil', 'info');
    const p = await Notification.requestPermission();
    toast(p === 'granted' ? 'Notifications autorisées' : 'Notifications refusées', p === 'granted' ? 'check' : 'info');
    refresh();
  };
  ACT.wTest = async () => {
    const ok = await watchNotify('FORGE ⌚ Ta montre est connectée', `${FW.DEVICE.name} reçoit FORGE. Jour ${Math.min(challengeDay(), 21)}/21 : on lâche rien !`, { tag: 'test', url: '#watch' });
    if (ok) toast('Notification envoyée : regarde ta montre', 'bolt');
    else toast(FW.canNotify() ? 'Autorise d\'abord les notifications (étape 2)' : 'Notifications non disponibles ici : installe FORGE sur l\'écran d\'accueil', 'info');
    if (WS().push) { try { const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (sub) await api('test', { endpoint: sub.endpoint }); } catch (e) { /* */ } }
  };
  ACT.wTry = async (el) => {
    const r = reminderList().find((x) => x.id === el.dataset.id);
    const m = r.dates && r.dates[dk()] ? r.dates[dk()] : r;
    const ok = await watchNotify(m.title, m.body, { tag: r.id, url: r.url });
    toast(ok ? `« ${m.title} » envoyé à la montre` : 'Autorise les notifications pour essayer', ok ? 'bolt' : 'info');
  };
  ACT.wCal = () => openCalendar();
  ACT.wSave = () => {
    const d = WS().design, n = d.full ? WIDGET_N[d.a] : `${WIDGET_N[d.a]} + ${WIDGET_N[d.b]}`;
    WS().saved = (WS().saved || []).filter((x) => x.n !== n).concat({ n, design: Object.assign({}, d) }).slice(-12);
    save(); refresh(); toast(`« ${n} » ajouté à Mes cadrans`, 'plus');
  };
  ACT.wGuide = () => openSheet({ title: 'Poser le cadran', body: `<ol class="steps">
      <li>Touche <b>Enregistrer pour la montre</b>, puis <b>Enregistrer l'image</b> (Photos).</li>
      <li>Ouvre <b>Mi Fitness</b> › Appareil › <b>Gérer les cadrans</b>.</li>
      <li><b>En ligne</b> › <b>Tous</b> › <b>Personnalisé</b> : choisis le style dont l'heure est ${WS().design.clock === 'bottom' ? 'en bas' : 'en haut'}.</li>
      <li><b>Modifier</b> › <b>Ajouter une photo</b> › choisis l'image FORGE, ajuste le cadrage.</li>
      <li>Touche <b>Appliquer</b> : ton cadran FORGE s'affiche sur la REDMI Watch 6.</li></ol>
      <div class="coach" style="margin-top:14px">${ic('spark')}<div class="small">Fond <b>Noir AMOLED</b> = autonomie maximale. Pour garder les chiffres à jour, active le rappel « Cadran du jour » et recrée l'image chaque matin (30 secondes).</div></div>
      <p class="tiny dim" style="margin-top:12px">Image ${FW.W} × ${FW.H} px, la définition exacte de l'écran 2,07" (324 ppp). Mi Fitness limite le nombre de cadrans stockés : supprime les anciens si l'ajout échoue.</p>` });
  ACT.wExport = async () => {
    const cv = document.createElement('canvas');
    await FW.render(cv, WS().design, faceData(), { ghost: false });
    const blob = await FW.toBlob(cv);
    if (!blob) return toast('Impossible de créer l\'image', 'info');
    WS().faceAt = Date.now(); save();
    const file = new File([blob], `forge-cadran-${dk()}.png`, { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Cadran FORGE' }); toast('Choisis « Enregistrer l\'image », puis pose-la dans Mi Fitness', 'check'); refresh(); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const url = URL.createObjectURL(blob);
    openSheet({ title: 'Ton cadran', body: `<p class="small muted" style="margin-top:0">Appui long sur l'image › <b>Ajouter à Photos</b>. Ensuite : Mi Fitness › Gérer les cadrans › Personnalisé.</p>
      <div style="display:grid;place-items:center"><img src="${url}" alt="Cadran FORGE ${FW.W} × ${FW.H}" style="width:min(78%,300px);border-radius:22%;border:6px solid #1c2027"></div>
      <div class="sp"></div><a class="btn sec2 full" href="${url}" download="forge-cadran-${dk()}.png">${ic('dl', 's')} Télécharger le PNG</a>`, onClose: () => setTimeout(() => URL.revokeObjectURL(url), 1000) });
    refresh();
  };


  // ───────────── Démarrage ─────────────
  render();
  if (!P().onb) showOnboarding();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  window.addEventListener('focus', () => { if (!PL && !sheetStack.length && dk() !== (window.__lastDay || dk())) render(true); window.__lastDay = dk(); });
  // les messages du défi changent chaque jour : on resynchronise les rappels push au lancement
  if (S.watch.push && Date.now() - (S.watch.synced || 0) > 6 * 36e5) pushSync(2500);
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.open) location.hash = e.data.open; });
  window.__lastDay = dk();
})();
