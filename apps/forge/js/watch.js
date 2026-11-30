/* FORGE · Montre connectée (REDMI Watch 6, écran 432 × 514).
   - Studio de cadrans : des widgets dessinés à la résolution exacte de la montre, exportés en image
     pour le cadran « Personnalisé » de Mi Fitness.
   - Notifications locales : l'iPhone les affiche et Mi Fitness les relaie à la montre. */
(() => {
  'use strict';
  const W = 432, H = 514, PAD = 18;
  const FONT = '-apple-system, "SF Pro Display", "Helvetica Neue", Inter, Arial, sans-serif';

  const DEVICE = { name: 'REDMI Watch 6', w: W, h: H, ppi: 324, inch: '2,07"', os: 'HyperOS 3' };
  const ACCENTS = [
    { id: 'volt', n: 'Volt', c: '#d4ff3f' }, { id: 'feu', n: 'Feu', c: '#ff6a3d' }, { id: 'cyan', n: 'Glacier', c: '#3dd8ff' },
    { id: 'violet', n: 'Violet', c: '#a78bfa' }, { id: 'blanc', n: 'Blanc', c: '#f3f5f8' },
  ];
  const BGS = [{ id: 'noir', n: 'Noir AMOLED' }, { id: 'carbone', n: 'Carbone' }, { id: 'aura', n: 'Aura' }];
  const CLOCKS = [{ id: 'top', n: 'Heure en haut' }, { id: 'bottom', n: 'Heure en bas' }, { id: 'none', n: 'Sans zone heure' }];
  const WIDGETS = [
    { id: 'defi', n: 'Jour du défi', d: 'Jour, programme, progression sur 21 jours' },
    { id: 'anneaux', n: 'Anneaux', d: 'Séries, pas, calories, eau' },
    { id: 'seance', n: 'Séance du jour', d: 'Les exercices et leurs calories' },
    { id: 'calendrier', n: 'Calendrier 21 j', d: 'Jours faits et à venir' },
    { id: 'nutrition', n: 'Nutrition', d: 'Calories restantes et macros' },
    { id: 'pas', n: 'Pas', d: 'Pas, distance, calories de marche' },
    { id: 'silhouette', n: 'Mannequin', d: "L'exercice phare du jour" },
    { id: 'progres', n: 'Progrès', d: 'Poids, objectif, indice V' },
    { id: 'rappels', n: 'Prochains rappels', d: "Ce qui t'attend aujourd'hui" },
    { id: 'citation', n: 'Motivation', d: 'La phrase du jour' },
  ];
  const PRESETS = [
    { id: 'defi', n: 'Défi du jour', clock: 'top', a: 'defi', b: 'seance', full: false, accent: 'volt', bg: 'aura' },
    { id: 'activite', n: 'Activité', clock: 'top', a: 'anneaux', b: 'pas', full: false, accent: 'cyan', bg: 'noir' },
    { id: 'coach', n: 'Coach', clock: 'bottom', a: 'silhouette', b: 'defi', full: true, accent: 'feu', bg: 'aura' },
    { id: 'plan', n: 'Plan 21 j', clock: 'top', a: 'calendrier', b: 'defi', full: true, accent: 'volt', bg: 'carbone' },
    { id: 'nutri', n: 'Nutrition', clock: 'top', a: 'nutrition', b: 'rappels', full: false, accent: 'violet', bg: 'noir' },
    { id: 'mental', n: 'Mental', clock: 'bottom', a: 'citation', b: 'progres', full: false, accent: 'blanc', bg: 'carbone' },
  ];

  // Rappels proposés (les textes sont complétés par l'app avec les données du jour)
  const CATALOG = [
    { id: 'seance', n: 'Séance du jour', ic: 'bolt', at: '18:30', on: true, url: '#home' },
    { id: 'vacuum', n: 'Vacuum du matin', ic: 'spark', at: '07:30', on: true, url: '#ex' },
    { id: 'pdj', n: 'Petit-déjeuner', ic: 'food', at: '08:00', on: true, url: '#food' },
    { id: 'eau', n: 'Hydratation', ic: 'drop', every: 2, from: '09:00', to: '21:00', on: true, url: '#food' },
    { id: 'marche', n: 'Pause marche', ic: 'steps', every: 2, from: '10:00', to: '18:00', on: false, url: '#steps' },
    { id: 'dej', n: 'Déjeuner', ic: 'food', at: '12:30', on: true, url: '#food' },
    { id: 'diner', n: 'Dîner', ic: 'food', at: '19:45', on: true, url: '#food' },
    { id: 'bilan', n: 'Bilan du soir', ic: 'chart', at: '21:30', on: true, url: '#home' },
    { id: 'dodo', n: 'Coucher', ic: 'moon', at: '22:45', on: false, url: '#home' },
    { id: 'pesee', n: 'Pesée du lundi', ic: 'scale', at: '07:15', days: [1], on: true, url: '#me' },
    { id: 'cadran', n: 'Cadran du jour', ic: 'clock', at: '07:00', on: false, url: '#watch' },
  ];

  // ---------- dessin ----------
  const font = (size, weight = 700) => `${weight} ${size}px ${FONT}`;
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function text(c, s, x, y, o = {}) {
    c.font = font(o.size || 20, o.weight || 700); c.fillStyle = o.color || '#fff'; c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic';
    if (o.track) { try { c.letterSpacing = o.track + 'px'; } catch (e) { /* ancien moteur */ } }
    let str = String(s);
    if (o.max) while (str.length > 1 && c.measureText(str).width > o.max) str = str.slice(0, -2) + '…';
    c.fillText(str, x, y);
    if (o.track) { try { c.letterSpacing = '0px'; } catch (e) { /* */ } }
    return c.measureText(str).width;
  }
  function wrap(c, s, x, y, maxW, lh, maxLines, o = {}) {
    c.font = font(o.size || 20, o.weight || 700);
    const words = String(s).split(/\s+/), lines = [];
    let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    const shown = lines.slice(0, maxLines);
    if (lines.length > maxLines) shown[maxLines - 1] = shown[maxLines - 1].replace(/\s*\S*$/, '') + '…';
    shown.forEach((l, i) => text(c, l, x, y + i * lh, o));
    return shown.length;
  }
  function ring(c, cx, cy, r, sw, pct, color) {
    c.lineCap = 'round'; c.lineWidth = sw;
    c.strokeStyle = '#20252d'; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
    const p = Math.max(0, Math.min(1, pct));
    if (p > 0.005) { c.strokeStyle = color; c.beginPath(); c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); c.stroke(); }
  }
  function bar(c, x, y, w, h, pct, color) {
    rr(c, x, y, w, h, h / 2); c.fillStyle = '#20252d'; c.fill();
    const p = Math.max(0, Math.min(1, pct));
    if (p > 0.01) { rr(c, x, y, Math.max(h, w * p), h, h / 2); c.fillStyle = color; c.fill(); }
  }
  const nf = (v, d = 0) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('fr-FR', { maximumFractionDigits: d });
  function card(c, b, T) { rr(c, b.x, b.y, b.w, b.h, 26); c.fillStyle = T.card; c.fill(); c.lineWidth = 1.5; c.strokeStyle = T.line; c.stroke(); }
  function label(c, s, x, y, T) { text(c, s.toUpperCase(), x, y, { size: 15, weight: 800, color: T.acc, track: 1.6 }); }
  function loadImg(svg) { return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }); }

  // ---------- widgets ----------
  const DRAW = {
    defi(c, b, D, T, full) {
      card(c, b, T);
      const x = b.x + 22;
      label(c, `Défi 21 j · ${D.day.phase}`, x, b.y + 34, T);
      text(c, `J${D.day.n}`, x - 2, b.y + 96, { size: 62, weight: 900 });
      const jw = (() => { c.font = font(62, 900); return c.measureText(`J${D.day.n}`).width; })();
      text(c, '/21', x + jw + 2, b.y + 96, { size: 24, weight: 800, color: T.mut });
      const tx = x + jw + 64;
      wrap(c, D.day.title, tx, b.y + 66, b.x + b.w - 22 - tx, 24, 2, { size: 20, weight: 800 });
      const dy = full ? b.y + b.h - 30 : b.y + b.h - 26, step = (b.w - 44) / 21;
      for (let i = 0; i < 21; i++) {
        const cx = x + step * i + step / 2, n = i + 1, done = D.cal.done.includes(n);
        c.beginPath(); c.arc(cx, dy, full ? 6.5 : 5.5, 0, Math.PI * 2);
        c.fillStyle = done ? T.acc : n < D.day.n ? '#3a2a2a' : '#252a33'; c.fill();
        if (n === D.day.today) { c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); }
      }
      if (full) {
        text(c, `20 × 3 min · ≈ ${nf(D.day.kcal)} kcal`, x, b.y + 140, { size: 21, weight: 700, color: '#d8dde5' });
        text(c, `Objectif ${nf(D.day.steps)} pas`, x, b.y + 170, { size: 21, weight: 700, color: '#d8dde5' });
        D.series.slice(0, 4).forEach((s, i) => text(c, `• ${s.n}`, x, b.y + 210 + i * 28, { size: 19, weight: 650, color: T.mut, max: b.w - 44 }));
      }
    },
    anneaux(c, b, D, T, full) {
      card(c, b, T);
      const items = [['Séries', D.rings.series, T.acc], ['Pas', D.rings.steps, '#3dd8ff'], ['Kcal', D.rings.kcal, '#a78bfa'], ['Eau', D.rings.water, '#5ee6ff']];
      if (!full) {
        const cw = b.w / 4;
        items.forEach(([l, v, col], i) => {
          const cx = b.x + cw * i + cw / 2, cy = b.y + 58;
          ring(c, cx, cy, 31, 9, v.v / v.g, col);
          text(c, v.txt, cx, b.y + 122, { size: 19, weight: 800, align: 'center' });
          text(c, l.toUpperCase(), cx, b.y + 144, { size: 12, weight: 750, color: T.mut, align: 'center', track: 1 });
        });
      } else {
        const cw = b.w / 2, chh = b.h / 2;
        items.forEach(([l, v, col], i) => {
          const cx = b.x + cw * (i % 2) + cw / 2, cy = b.y + chh * Math.floor(i / 2) + chh / 2 - 12;
          ring(c, cx, cy, 48, 12, v.v / v.g, col);
          text(c, v.txt, cx, cy + 8, { size: 22, weight: 850, align: 'center' });
          text(c, l.toUpperCase(), cx, cy + 82, { size: 14, weight: 750, color: T.mut, align: 'center', track: 1 });
        });
      }
    },
    seance(c, b, D, T, full) {
      card(c, b, T);
      const x = b.x + 22;
      label(c, 'Séance · 20 × 3 min', x, b.y + 34, T);
      text(c, `${nf(D.day.kcal)} kcal`, b.x + b.w - 22, b.y + 34, { size: 16, weight: 800, color: '#ff6a3d', align: 'right' });
      const n = full ? 9 : 4, lh = full ? 30 : 28;
      D.series.slice(0, n).forEach((s, i) => {
        const y = b.y + 66 + i * lh;
        text(c, String(i + 1), x + 8, y, { size: 15, weight: 800, color: T.mut, align: 'center' });
        text(c, s.n, x + 26, y, { size: 18, weight: 700, max: b.w - 120 });
        text(c, nf(s.k), b.x + b.w - 22, y, { size: 16, weight: 750, color: T.mut, align: 'right' });
      });
    },
    calendrier(c, b, D, T, full) {
      card(c, b, T);
      const x = b.x + 22;
      label(c, `Défi · ${D.cal.done.length}/21 jours`, x, b.y + 34, T);
      const typeL = { A: 'PUSH', B: 'DOS', C: 'BURN', R: 'RÉCUP', T: 'TEST' };
      if (full) {
        const gw = (b.w - 44 - 6 * 8) / 7, gh = Math.min(70, (b.h - 70 - 2 * 10) / 3);
        for (let i = 0; i < 21; i++) {
          const n = i + 1, cx = x + (i % 7) * (gw + 8), cy = b.y + 54 + Math.floor(i / 7) * (gh + 10), done = D.cal.done.includes(n);
          rr(c, cx, cy, gw, gh, 12); c.fillStyle = done ? T.acc : '#1b1f26'; c.fill();
          if (n === D.day.today) { c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); }
          text(c, done ? '✓' : String(n), cx + gw / 2, cy + gh / 2 + 4, { size: 22, weight: 850, color: done ? '#0b0d08' : '#fff', align: 'center' });
          text(c, typeL[D.cal.types[i]] || '', cx + gw / 2, cy + gh - 9, { size: 10, weight: 800, color: done ? 'rgba(11,13,8,.7)' : T.mut, align: 'center' });
        }
      } else {
        const cw = (b.w - 44 - 10 * 4) / 11;
        for (let i = 0; i < 21; i++) {
          const n = i + 1, row = i < 11 ? 0 : 1, col = row ? i - 11 : i;
          const cx = x + col * (cw + 4) + (row ? cw / 2 : 0), cy = b.y + 52 + row * (cw + 8), done = D.cal.done.includes(n);
          rr(c, cx, cy, cw, cw, 9); c.fillStyle = done ? T.acc : '#1b1f26'; c.fill();
          if (n === D.day.today) { c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); }
          text(c, String(n), cx + cw / 2, cy + cw / 2 + 6, { size: 15, weight: 800, color: done ? '#0b0d08' : '#cfd4dc', align: 'center' });
        }
      }
    },
    nutrition(c, b, D, T, full) {
      card(c, b, T);
      const x = b.x + 22, f = D.food, left = f.target - f.kc;
      label(c, 'Nutrition', x, b.y + 34, T);
      text(c, nf(Math.abs(left)), x, b.y + (full ? 110 : 96), { size: full ? 64 : 50, weight: 900 });
      text(c, left >= 0 ? 'KCAL RESTANTES' : 'KCAL EN TROP', x, b.y + (full ? 138 : 122), { size: 13, weight: 800, color: T.mut, track: 1 });
      const bx = full ? x : b.x + b.w * 0.5, bw = full ? b.w - 44 : b.w * 0.5 - 22, by = full ? b.y + 178 : b.y + 58, gap = full ? 46 : 32;
      [['Protéines', f.p, f.tp, T.acc], ['Glucides', f.g, f.tg, '#3dd8ff'], ['Lipides', f.l, f.tl, '#ff6a3d']].forEach(([l, v, t, col], i) => {
        const y = by + i * gap;
        text(c, l, bx, y, { size: full ? 17 : 14, weight: 700, color: '#cfd4dc' });
        text(c, `${nf(v)}/${nf(t)} g`, bx + bw, y, { size: full ? 16 : 13, weight: 750, color: T.mut, align: 'right' });
        bar(c, bx, y + 7, bw, full ? 10 : 8, v / t, col);
      });
    },
    pas(c, b, D, T, full) {
      card(c, b, T);
      const x = b.x + 22, s = D.steps;
      label(c, 'Marche · 6 km/h', x, b.y + 34, T);
      const w1 = text(c, nf(s.n), x - 2, b.y + (full ? 120 : 92), { size: full ? 76 : 54, weight: 900, color: '#3dd8ff' });
      text(c, `/ ${nf(s.goal)}`, x + w1 + 8, b.y + (full ? 120 : 92), { size: 20, weight: 750, color: T.mut });
      bar(c, x, b.y + (full ? 150 : 110), b.w - 44, 10, s.n / s.goal, '#3dd8ff');
      text(c, `${nf(s.km, 1)} km · ${nf(s.min)} min · ${nf(s.kcal)} kcal`, x, b.y + (full ? 190 : 142), { size: full ? 20 : 16, weight: 700, color: '#cfd4dc' });
    },
    silhouette(c, b, D, T, full) {
      card(c, b, T);
      const x = b.x + 22;
      label(c, 'Exercice phare', x, b.y + 34, T);
      if (D.heroImg) {
        const ih = b.h - (full ? 120 : 84), iw = Math.min(b.w - 30, ih * D.heroRatio), ix = b.x + (b.w - iw) / 2, iy = b.y + 44;
        c.drawImage(D.heroImg, ix, iy, iw, iw / D.heroRatio);
      }
      text(c, D.hero.n, x, b.y + b.h - (full ? 48 : 22), { size: full ? 24 : 18, weight: 800, max: b.w - 44 });
      if (full) text(c, `${nf(D.hero.k)} kcal / 3 min · ${D.hero.m}`, x, b.y + b.h - 20, { size: 16, weight: 650, color: T.mut, max: b.w - 44 });
    },
    progres(c, b, D, T, full) {
      card(c, b, T);
      const x = b.x + 22, p = D.progress;
      label(c, 'Progrès', x, b.y + 34, T);
      const w1 = text(c, nf(p.kg, 1), x - 2, b.y + 98, { size: 56, weight: 900 });
      text(c, 'kg', x + w1 + 6, b.y + 98, { size: 20, weight: 800, color: T.mut });
      const d = p.kg - p.start;
      text(c, `${d > 0 ? '+' : ''}${nf(d, 1)} kg depuis le départ`, x, b.y + 128, { size: 16, weight: 700, color: d <= 0 ? T.acc : '#ff6a3d' });
      const rx = b.x + b.w - 22;
      text(c, `Objectif ${nf(p.goal, 1)}`, rx, b.y + 64, { size: 16, weight: 750, color: T.mut, align: 'right' });
      if (p.adonis) text(c, `Indice V ${nf(p.adonis, 2)}`, rx, b.y + 92, { size: 16, weight: 750, color: T.mut, align: 'right' });
      if (full) { bar(c, x, b.y + 160, b.w - 44, 12, (p.start - p.kg) / Math.max(0.1, p.start - p.goal), T.acc); text(c, `${nf(Math.max(0, p.kg - p.goal), 1)} kg avant l'objectif`, x, b.y + 200, { size: 18, weight: 700, color: '#cfd4dc' }); }
    },
    rappels(c, b, D, T, full) {
      card(c, b, T);
      const x = b.x + 22;
      label(c, "Aujourd'hui", x, b.y + 34, T);
      const list = D.reminders.slice(0, full ? 8 : 3);
      if (!list.length) text(c, 'Aucun autre rappel aujourd\'hui', x, b.y + 72, { size: 17, weight: 650, color: T.mut });
      list.forEach((r, i) => {
        const y = b.y + 70 + i * (full ? 34 : 30);
        text(c, r.hm, x, y, { size: 18, weight: 800, color: T.acc });
        text(c, r.n, x + 70, y, { size: 18, weight: 700, max: b.w - 114 });
      });
    },
    citation(c, b, D, T, full) {
      card(c, b, T);
      const x = b.x + 24;
      text(c, '“', x - 4, b.y + (full ? 78 : 62), { size: full ? 90 : 66, weight: 900, color: T.acc });
      wrap(c, D.quote, x, b.y + (full ? 120 : 82), b.w - 48, full ? 40 : 27, full ? 5 : 3, { size: full ? 32 : 22, weight: 800 });
    },
  };

  function theme(design) {
    const acc = (ACCENTS.find((a) => a.id === design.accent) || ACCENTS[0]).c;
    return { acc, mut: '#8d96a5', card: design.bg === 'noir' ? '#0c0e12' : 'rgba(18,21,26,.86)', line: 'rgba(255,255,255,.07)' };
  }
  function background(c, design, acc) {
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    if (design.bg === 'carbone') {
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#11151a'); g.addColorStop(1, '#030405'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(255,255,255,.025)'; c.lineWidth = 2;
      for (let i = -H; i < W; i += 14) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + H, H); c.stroke(); }
    } else if (design.bg === 'aura') {
      let g = c.createRadialGradient(W * 0.85, 30, 10, W * 0.85, 30, 380); g.addColorStop(0, acc + '55'); g.addColorStop(1, acc + '00'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      g = c.createRadialGradient(40, H - 20, 10, 40, H - 20, 320); g.addColorStop(0, '#ff6a3d33'); g.addColorStop(1, '#ff6a3d00'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
  }
  function layout(design) {
    const clockH = 168, x = PAD, w = W - PAD * 2;
    let y0 = PAD, h = H - PAD * 2, clock = null;
    if (design.clock === 'top') { clock = { y: 0, h: clockH }; y0 = clockH + 6; h = H - y0 - PAD; }
    else if (design.clock === 'bottom') { clock = { y: H - clockH, h: clockH }; h = H - clockH - 6 - PAD; }
    if (design.full) return { clock, boxes: [{ x, y: y0, w, h, full: true, id: design.a }] };
    const hh = (h - 10) / 2;
    return { clock, boxes: [{ x, y: y0, w, h: hh, id: design.a }, { x, y: y0 + hh + 10, w, h: hh, id: design.b }] };
  }
  /** Dessine le cadran. opts.ghost : affiche l'heure fictive (aperçu seulement, jamais exportée). */
  async function render(canvas, design, D, opts = {}) {
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d');
    const T = theme(design);
    const L = layout(design);
    if (L.boxes.some((b) => b.id === 'silhouette') && D.heroSvg && !D.heroImg) D.heroImg = await loadImg(D.heroSvg);
    background(c, design, T.acc);
    for (const b of L.boxes) (DRAW[b.id] || DRAW.citation)(c, b, D, T, !!b.full);
    if (L.clock) {
      const cy = L.clock.y + L.clock.h / 2;
      if (opts.ghost) {
        c.globalAlpha = 0.9;
        text(c, '10:09', W / 2, cy + 30, { size: 92, weight: 800, align: 'center' });
        text(c, D.dateLabel || '', W / 2, cy - 46, { size: 18, weight: 700, color: T.acc, align: 'center' });
        c.globalAlpha = 1;
      } else {
        // repère discret sous l'heure que la montre affichera
        c.globalAlpha = 0.5; bar(c, W / 2 - 22, L.clock.y + (design.clock === 'top' ? L.clock.h - 12 : 10), 44, 4, 1, T.acc); c.globalAlpha = 1;
      }
    }
    return canvas;
  }
  const toBlob = (canvas) => new Promise((res) => canvas.toBlob(res, 'image/png'));

  // ---------- notifications ----------
  const canNotify = () => 'Notification' in window;
  async function notify(title, body, o = {}) {
    if (!canNotify() || Notification.permission !== 'granted') return false;
    const opts = { body, tag: o.tag, renotify: !!o.tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: o.url || '' }, silent: false };
    try {
      const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
      if (reg && reg.showNotification) { await reg.showNotification(title, opts); return true; }
      new Notification(title, opts); return true;
    } catch (e) { return false; }
  }
  const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = () => window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  const pushCapable = () => 'serviceWorker' in navigator && 'PushManager' in window && canNotify();

  window.ForgeWatch = { DEVICE, ACCENTS, BGS, CLOCKS, WIDGETS, PRESETS, CATALOG, render, toBlob, notify, canNotify, isIOS, standalone, pushCapable, W, H };
})();
