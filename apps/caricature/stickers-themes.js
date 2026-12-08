// Accessoires par thème. Même convention que stickers.js : boîte unité centrée,
// largeur 1, hauteur = ratio. s = accessoire (s.color, s.text).
export const TAU = Math.PI * 2;

// ---------- Outils de dessin ----------
export function lin(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) g.addColorStop(o, c); return g; }
export function radial(ctx, x, y, r, stops, fx = x, fy = y) { const g = ctx.createRadialGradient(fx, fy, 0, x, y, r); for (const [o, c] of stops) g.addColorStop(o, c); return g; }
export const gold = (ctx, y0, y1) => lin(ctx, 0, y0, 0, y1, [[0, '#fff2a8'], [0.45, '#f2b827'], [1, '#a5640c']]);
export const outline = (ctx, w = 0.025, c = 'rgba(40,20,10,0.85)') => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); };
export function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function shine(ctx, x, y, rx, ry, rot = -0.5, a = 0.55) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fill(); }
const circle = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
// Éclaircit (a > 0) ou assombrit (a < 0) une couleur #rrggbb.
export function shade(hex, a) {
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(a > 0 ? v + (255 - v) * a : v * (1 + a));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
// Texte centré qui se coupe en lignes et rétrécit pour tenir dans maxW x maxH.
// Le dessin passe par une échelle x100 : Safari n'aime pas les polices de 0,1 px.
export function textFit(ctx, text, cx, cy, maxW, maxH, font, start, o = {}) {
  const t = String(text || '').trim(); if (!t) return;
  const K = 100, lh = o.lh || 1.05, words = [];
  // La ponctuation française (« ! », « ? », « : ») reste collée au mot qui précède.
  for (const w of t.split(/[ \t\n]+/)) { if (words.length && /^[!?:;»%]+$/.test(w)) words[words.length - 1] += '\u00a0' + w; else words.push(w); }
  ctx.save(); ctx.scale(1 / K, 1 / K);
  let size = start * K, lines = [t];
  for (let k = 0; k < 20; k++) {
    ctx.font = font(size);
    if (o.oneLine) lines = [t];
    else {
      lines = []; let cur = '';
      for (const w of words) { const n = cur ? cur + ' ' + w : w; if (ctx.measureText(n).width > maxW * K && cur) { lines.push(cur); cur = w; } else cur = n; }
      if (cur) lines.push(cur);
    }
    if (lines.length * size * lh <= maxH * K && lines.every((l) => ctx.measureText(l).width <= maxW * K)) break;
    size *= 0.9;
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  lines.forEach((l, i) => {
    const y = cy * K + (i - (lines.length - 1) / 2) * size * lh;
    if (o.stroke) { ctx.lineWidth = (o.sw || 0.18) * size; ctx.strokeStyle = o.stroke; ctx.strokeText(l, cx * K, y); }
    ctx.fillStyle = o.fill || '#1d1416'; ctx.fillText(l, cx * K, y);
  });
  ctx.restore();
}
const ANTON = (s) => `${s}px Anton, Impact, sans-serif`;
const FRAUNCES = (s) => `800 ${s}px Fraunces, Georgia, serif`;
const CINZEL = (s) => `700 ${s}px Cinzel, Georgia, serif`;
const PLAYFAIR = (s) => `italic 400 ${s}px "Playfair Display", Georgia, serif`;
const RYE = (s) => `${s}px Rye, Georgia, serif`;
const DMSANS = (s) => `700 ${s}px "DM Sans", sans-serif`;

// Petits motifs réutilisés
function flower(ctx, x, y, r, c, petals = 5, center = '#ffd23f') {
  for (let k = 0; k < petals; k++) {
    const a = (k / petals) * TAU - Math.PI / 2;
    ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.55, r * 0.36, a, 0, TAU);
    ctx.fillStyle = c; ctx.fill(); outline(ctx, r * 0.07, 'rgba(60,20,30,0.55)');
  }
  circle(ctx, x, y, r * 0.24); ctx.fillStyle = center; ctx.fill();
}
function leaf(ctx, x, y, len, wid, a, c) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -wid, len, 0); ctx.quadraticCurveTo(len * 0.5, wid, 0, 0); ctx.closePath();
  ctx.fillStyle = c; ctx.fill(); outline(ctx, wid * 0.18, 'rgba(20,50,20,0.7)');
  ctx.beginPath(); ctx.moveTo(len * 0.05, 0); ctx.lineTo(len * 0.85, 0); ctx.lineWidth = wid * 0.12; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke();
  ctx.restore();
}
function heart(ctx, x, y, r, c) {
  ctx.save(); ctx.translate(x, y); ctx.scale(r, r);
  ctx.beginPath(); ctx.moveTo(0, 0.35); ctx.bezierCurveTo(-0.6, -0.05, -0.35, -0.6, 0, -0.25); ctx.bezierCurveTo(0.35, -0.6, 0.6, -0.05, 0, 0.35); ctx.closePath();
  ctx.fillStyle = c; ctx.fill(); outline(ctx, 0.06); ctx.restore();
}
function sparkle(ctx, x, y, r, c = '#fff') {
  ctx.beginPath();
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, rr = k % 2 ? r * 0.25 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = c; ctx.fill();
}
// Bulle de bande dessinée (texte libre).
export function drawBubble(ctx, text) {
  ctx.beginPath(); ctx.ellipse(0, -0.05, 0.5, 0.25, 0, 0, TAU);
  ctx.moveTo(-0.18, 0.15); ctx.lineTo(-0.34, 0.32); ctx.lineTo(-0.05, 0.19);
  ctx.fillStyle = '#fff'; ctx.fill(); outline(ctx, 0.022);
  ctx.beginPath(); ctx.ellipse(0, -0.05, 0.48, 0.23, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  textFit(ctx, text, 0, -0.05, 0.78, 0.34, FRAUNCES, 0.11);
}
// Explosion de BD avec texte.
function burst(ctx, text, ratio, c1, c2, tc) {
  const star = (sc) => {
    ctx.beginPath();
    for (let k = 0; k < 22; k++) { const a = (k / 22) * TAU - Math.PI / 2, r = (k % 2 ? 0.38 : 0.5) * sc * (1 - 0.05 * ((k * 7) % 3)); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * ratio); }
    ctx.closePath();
  };
  star(1); ctx.fillStyle = c1; ctx.fill(); outline(ctx, 0.022);
  star(0.8); ctx.fillStyle = c2; ctx.fill();
  ctx.save(); ctx.rotate(-0.08);
  textFit(ctx, text, 0, 0, 0.56, ratio * 0.5, ANTON, 0.15, { fill: tc, stroke: '#1d1416', sw: 0.16 });
  ctx.restore();
}
// Tube « dessiné au pinceau » : cercles le long d'une courbe de Bézier cubique.
function tube(ctx, p, r0, r1, c, edge) {
  const at = (t) => { const u = 1 - t; return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]]; };
  for (const pass of [0, 1]) for (let i = 0; i <= 60; i++) {
    const t = i / 60, q = at(t), r = r0 + (r1 - r0) * t;
    circle(ctx, q[0], q[1], pass ? r : r + 0.018); ctx.fillStyle = pass ? c : edge; ctx.fill();
  }
}

// ---------- Thèmes ----------
export const CATS = [
  { k: 'fete', name: 'Fête' }, { k: 'surf', name: 'Surf' }, { k: 'justice', name: 'Avocat' }, { k: 'medecin', name: 'Médecin' },
  { k: 'vege', name: 'Végé' }, { k: 'mariage', name: 'Mariage' }, { k: 'apero', name: 'Apéro' }, { k: 'lille', name: 'Lille' },
  { k: 'musique', name: 'Musique' }, { k: 'humour', name: 'Humour' },
];

export const THEMED = {
  // ===== Surf et Hossegor =====
  surfboard: { name: 'Planche de surf', cat: 'surf', ratio: 2.6, anchor: 'hand', size: 0.42, tilt: 0.3, draw(ctx, s) {
    const board = () => { ctx.beginPath(); ctx.moveTo(0, -1.28); ctx.bezierCurveTo(0.36, -1.02, 0.5, -0.25, 0.46, 0.45); ctx.bezierCurveTo(0.43, 1.0, 0.26, 1.26, 0, 1.28); ctx.bezierCurveTo(-0.26, 1.26, -0.43, 1.0, -0.46, 0.45); ctx.bezierCurveTo(-0.5, -0.25, -0.36, -1.02, 0, -1.28); ctx.closePath(); };
    const c = s.color || '#27b8d0';
    board(); ctx.fillStyle = lin(ctx, -0.5, 0, 0.5, 0, [[0, shade(c, 0.3)], [0.5, c], [1, shade(c, -0.3)]]); ctx.fill();
    ctx.save(); board(); ctx.clip();
    ctx.fillStyle = '#fff'; ctx.fillRect(-0.6, -0.95, 1.2, 0.09); ctx.fillStyle = '#ff6b4a'; ctx.fillRect(-0.6, -0.82, 1.2, 0.05);
    ctx.fillStyle = '#fff'; ctx.fillRect(-0.6, 0.95, 1.2, 0.06);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(0, -1.26); ctx.lineTo(0, 1.26); ctx.lineWidth = 0.014; ctx.strokeStyle = 'rgba(80,40,10,.5)'; ctx.stroke();
    flower(ctx, 0, 0.35, 0.22, '#ff4f7b');
    shine(ctx, -0.24, -0.3, 0.05, 0.5, 0.08, 0.35);
    board(); outline(ctx, 0.035);
  } },
  wave: { name: 'Vague', cat: 'surf', ratio: 0.8, anchor: 'crop', at: [0.24, 0.84], size: 0.42, draw(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.5, 0.4); ctx.lineTo(-0.5, 0.08);
    ctx.bezierCurveTo(-0.46, -0.24, -0.12, -0.42, 0.16, -0.37);
    ctx.bezierCurveTo(0.42, -0.33, 0.52, -0.08, 0.38, 0.02);
    ctx.bezierCurveTo(0.28, 0.09, 0.14, 0.02, 0.18, -0.09);
    ctx.bezierCurveTo(0.21, -0.17, 0.31, -0.14, 0.3, -0.07);
    ctx.bezierCurveTo(0.22, -0.22, 0.02, -0.16, 0.02, 0.04);
    ctx.bezierCurveTo(0.02, 0.22, 0.28, 0.3, 0.5, 0.24);
    ctx.lineTo(0.5, 0.4); ctx.closePath();
    ctx.fillStyle = lin(ctx, 0, -0.4, 0, 0.4, [[0, '#3fd0e6'], [0.55, '#1577b8'], [1, '#0c3f78']]); ctx.fill(); outline(ctx, 0.022);
    // creux du rouleau
    ctx.beginPath(); ctx.moveTo(0.3, -0.07); ctx.bezierCurveTo(0.22, -0.22, 0.02, -0.16, 0.02, 0.04); ctx.bezierCurveTo(0.02, 0.2, 0.22, 0.27, 0.42, 0.25); ctx.bezierCurveTo(0.3, 0.16, 0.24, 0.02, 0.3, -0.07);
    ctx.fillStyle = lin(ctx, 0, -0.2, 0, 0.27, [[0, '#0f5e9e'], [1, '#08325f']]); ctx.fill();
    // écume
    ctx.fillStyle = '#fff';
    for (const [x, y, r] of [[-0.22, -0.33, 0.05], [-0.1, -0.37, 0.06], [0.04, -0.39, 0.06], [0.17, -0.38, 0.06], [0.29, -0.34, 0.055], [0.38, -0.26, 0.05], [0.43, -0.16, 0.045], [0.41, -0.06, 0.04]]) { circle(ctx, x, y, r); ctx.fill(); }
    for (let x = -0.46; x <= 0.5; x += 0.08) { circle(ctx, x, 0.37, 0.045); ctx.fill(); }
    ctx.lineWidth = 0.018; ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    for (const [x, y] of [[-0.38, -0.02], [-0.28, 0.12], [-0.4, 0.22], [-0.16, 0.24]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 0.07, y - 0.05, x + 0.14, y); ctx.stroke(); }
  } },
  hossegor: { name: 'Panneau Hossegor', cat: 'surf', ratio: 0.72, anchor: 'crop', at: [0.22, 0.8], size: 0.4, text: true, defText: 'HOSSEGOR', textLabel: 'Texte du panneau', draw(ctx, s) {
    rrect(ctx, -0.05, -0.05, 0.1, 0.41, 0.01); ctx.fillStyle = lin(ctx, -0.05, 0, 0.05, 0, [[0, '#8a5a32'], [1, '#5a3418']]); ctx.fill(); outline(ctx, 0.018);
    rrect(ctx, -0.49, -0.35, 0.98, 0.4, 0.05); ctx.fillStyle = lin(ctx, 0, -0.35, 0, 0.05, [[0, '#e7b47c'], [1, '#b0703c']]); ctx.fill(); outline(ctx, 0.025);
    ctx.save(); rrect(ctx, -0.49, -0.35, 0.98, 0.4, 0.05); ctx.clip();
    ctx.lineWidth = 0.008; ctx.strokeStyle = 'rgba(90,50,20,0.35)';
    for (const y of [-0.27, -0.16, -0.05]) { ctx.beginPath(); ctx.moveTo(-0.5, y); ctx.bezierCurveTo(-0.2, y - 0.02, 0.1, y + 0.025, 0.5, y - 0.01); ctx.stroke(); }
    circle(ctx, 0.43, -0.33, 0.1); ctx.fillStyle = '#ffd23f'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.5, 0.0); ctx.quadraticCurveTo(-0.43, -0.07, -0.36, 0.0); ctx.quadraticCurveTo(-0.29, -0.07, -0.22, 0.0); ctx.lineWidth = 0.025; ctx.strokeStyle = '#1b8fc7'; ctx.stroke();
    ctx.restore();
    for (const [x, y] of [[-0.44, -0.3], [0.44, -0.3], [-0.44, 0.0], [0.44, 0.0]]) { circle(ctx, x, y, 0.014); ctx.fillStyle = '#5a3418'; ctx.fill(); }
    textFit(ctx, s.text || 'HOSSEGOR', 0, -0.15, 0.8, 0.26, ANTON, 0.2, { fill: '#fff', stroke: '#0f5e8a', sw: 0.2 });
  } },
  lei: { name: 'Collier de fleurs', cat: 'surf', ratio: 0.55, anchor: 'neck', size: 0.85, dy: 0.12, draw() {} },
  sun: { name: 'Soleil', cat: 'surf', ratio: 1, anchor: 'crop', at: [0.82, 0.14], size: 0.26, draw(ctx) {
    for (let k = 0; k < 12; k++) {
      ctx.save(); ctx.rotate((k / 12) * TAU);
      ctx.beginPath(); ctx.moveTo(-0.06, -0.3); ctx.lineTo(0, -0.49); ctx.lineTo(0.06, -0.3); ctx.closePath(); ctx.fillStyle = k % 2 ? '#ffb02e' : '#ffd23f'; ctx.fill(); outline(ctx, 0.015);
      ctx.restore();
    }
    circle(ctx, 0, 0, 0.3); ctx.fillStyle = radial(ctx, -0.08, -0.08, 0.36, [[0, '#fff3a0'], [0.6, '#ffd23f'], [1, '#ff9f1c']]); ctx.fill(); outline(ctx, 0.022);
    for (const x of [-0.11, 0.11]) { rrect(ctx, x - 0.1, -0.08, 0.2, 0.1, 0.04); ctx.fillStyle = '#1b1b2e'; ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-0.02, -0.05); ctx.lineTo(0.02, -0.05); ctx.lineWidth = 0.02; ctx.strokeStyle = '#1b1b2e'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0.06, 0.12, 0.25, Math.PI - 0.25); ctx.lineWidth = 0.025; ctx.strokeStyle = '#8a3b0c'; ctx.stroke();
    circle(ctx, -0.17, 0.08, 0.04); circle(ctx, 0.17, 0.08, 0.04); ctx.fillStyle = 'rgba(255,90,90,0.45)';
    circle(ctx, -0.17, 0.08, 0.04); ctx.fill(); circle(ctx, 0.17, 0.08, 0.04); ctx.fill();
  } },

  // ===== Avocat, juriste =====
  robe: { name: "Robe d'avocat", cat: 'justice', ratio: 0.75, anchor: 'neck', size: 1.2, dy: 0.34, draw(ctx) {
    const body = () => { ctx.beginPath(); ctx.moveTo(-0.5, 0.375); ctx.lineTo(-0.5, 0.0); ctx.bezierCurveTo(-0.48, -0.24, -0.3, -0.33, -0.12, -0.36); ctx.lineTo(0.12, -0.36); ctx.bezierCurveTo(0.3, -0.33, 0.48, -0.24, 0.5, 0.0); ctx.lineTo(0.5, 0.375); ctx.closePath(); };
    body(); ctx.fillStyle = lin(ctx, -0.5, 0, 0.5, 0, [[0, '#24242c'], [0.5, '#101014'], [1, '#24242c']]); ctx.fill(); outline(ctx, 0.022);
    ctx.lineWidth = 0.012; ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    for (const x of [-0.3, -0.18, 0.2, 0.33]) { ctx.beginPath(); ctx.moveTo(x, -0.12); ctx.quadraticCurveTo(x + 0.02, 0.15, x - 0.01, 0.37); ctx.stroke(); }
    for (let y = -0.06; y < 0.37; y += 0.055) { circle(ctx, 0, y, 0.014); ctx.fillStyle = '#3a3a44'; ctx.fill(); }
    // rabat blanc
    rrect(ctx, -0.11, -0.37, 0.22, 0.06, 0.02); ctx.fillStyle = '#fbfbfb'; ctx.fill(); outline(ctx, 0.01, 'rgba(0,0,0,0.4)');
    for (const x of [-0.078, 0.006]) { rrect(ctx, x, -0.33, 0.072, 0.24, 0.012); ctx.fillStyle = '#ffffff'; ctx.fill(); outline(ctx, 0.01, 'rgba(0,0,0,0.4)'); }
    // épitoge sur l'épaule gauche (à droite sur l'image)
    ctx.beginPath(); ctx.moveTo(0.14, -0.35); ctx.bezierCurveTo(0.3, -0.33, 0.42, -0.24, 0.45, -0.08); ctx.lineTo(0.39, -0.06); ctx.bezierCurveTo(0.36, -0.2, 0.27, -0.27, 0.16, -0.29); ctx.closePath();
    ctx.fillStyle = '#050507'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.22, -0.31); ctx.bezierCurveTo(0.27, -0.2, 0.28, -0.05, 0.27, 0.08); ctx.lineWidth = 0.07; ctx.strokeStyle = '#050507'; ctx.stroke();
    rrect(ctx, 0.2, 0.06, 0.14, 0.17, 0.02); ctx.fillStyle = '#ffffff'; ctx.fill(); outline(ctx, 0.01, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = '#111';
    for (const [x, y] of [[0.24, 0.11], [0.3, 0.13], [0.26, 0.19], [0.31, 0.2]]) { ctx.beginPath(); ctx.moveTo(x, y - 0.018); ctx.lineTo(x + 0.01, y + 0.012); ctx.lineTo(x - 0.01, y + 0.012); ctx.closePath(); ctx.fill(); }
  } },
  gavel: { name: 'Marteau de juge', cat: 'justice', ratio: 0.85, anchor: 'hand', size: 0.6, tilt: 0, draw(ctx) {
    ctx.beginPath(); ctx.ellipse(0.06, 0.33, 0.36, 0.08, 0, 0, TAU); ctx.fillStyle = '#6b3a1c'; ctx.fill(); outline(ctx, 0.018);
    ctx.beginPath(); ctx.ellipse(0.06, 0.3, 0.36, 0.08, 0, 0, TAU); ctx.fillStyle = '#9a5a2c'; ctx.fill(); outline(ctx, 0.018);
    ctx.save(); ctx.translate(-0.02, -0.06); ctx.rotate(-0.55);
    rrect(ctx, -0.035, -0.02, 0.07, 0.58, 0.03); ctx.fillStyle = lin(ctx, -0.035, 0, 0.035, 0, [[0, '#c98a4b'], [1, '#7a4420']]); ctx.fill(); outline(ctx, 0.018);
    rrect(ctx, -0.3, -0.16, 0.6, 0.2, 0.06); ctx.fillStyle = lin(ctx, 0, -0.16, 0, 0.04, [[0, '#d9995a'], [0.5, '#a8632f'], [1, '#6b3a1c']]); ctx.fill(); outline(ctx, 0.02);
    for (const x of [-0.2, 0.17]) { ctx.fillStyle = gold(ctx, -0.16, 0.04); ctx.fillRect(x, -0.16, 0.035, 0.2); }
    shine(ctx, -0.05, -0.12, 0.18, 0.02, 0, 0.35);
    ctx.restore();
  } },
  scales: { name: 'Balance de la justice', cat: 'justice', ratio: 0.95, anchor: 'crop', at: [0.82, 0.18], size: 0.3, draw(ctx) {
    const g = gold(ctx, -0.47, 0.47);
    ctx.beginPath(); ctx.moveTo(-0.2, 0.47); ctx.lineTo(0.2, 0.47); ctx.lineTo(0.08, 0.38); ctx.lineTo(-0.08, 0.38); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); outline(ctx, 0.016);
    rrect(ctx, -0.025, -0.36, 0.05, 0.76, 0.02); ctx.fillStyle = g; ctx.fill(); outline(ctx, 0.016);
    rrect(ctx, -0.42, -0.34, 0.84, 0.04, 0.02); ctx.fillStyle = g; ctx.fill(); outline(ctx, 0.016);
    circle(ctx, 0, -0.39, 0.045); ctx.fillStyle = g; ctx.fill(); outline(ctx, 0.016);
    for (const x of [-0.38, 0.38]) {
      ctx.beginPath(); ctx.moveTo(x, -0.31); ctx.lineTo(x - 0.15, 0.04); ctx.moveTo(x, -0.31); ctx.lineTo(x + 0.15, 0.04); ctx.lineWidth = 0.012; ctx.strokeStyle = '#8a5a12'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 0.17, 0.04); ctx.lineTo(x + 0.17, 0.04); ctx.quadraticCurveTo(x, 0.2, x - 0.17, 0.04); ctx.fillStyle = g; ctx.fill(); outline(ctx, 0.016);
    }
  } },
  codecivil: { name: 'Code civil', cat: 'justice', ratio: 1.3, anchor: 'hand', size: 0.45, tilt: -0.15, draw(ctx) {
    ctx.beginPath(); ctx.moveTo(0.35, -0.6); ctx.lineTo(0.44, -0.55); ctx.lineTo(0.44, 0.62); ctx.lineTo(0.35, 0.64); ctx.closePath(); ctx.fillStyle = '#f5ecd6'; ctx.fill(); outline(ctx, 0.016);
    ctx.lineWidth = 0.004; ctx.strokeStyle = 'rgba(120,100,70,0.5)';
    for (let y = -0.5; y < 0.6; y += 0.05) { ctx.beginPath(); ctx.moveTo(0.36, y); ctx.lineTo(0.43, y + 0.02); ctx.stroke(); }
    rrect(ctx, -0.42, -0.63, 0.8, 1.27, 0.03); ctx.fillStyle = lin(ctx, -0.42, 0, 0.38, 0, [[0, '#7d0d14'], [0.15, '#b3161f'], [1, '#c8222b']]); ctx.fill(); outline(ctx, 0.022);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-0.42, -0.63, 0.09, 1.27);
    ctx.lineWidth = 0.012; ctx.strokeStyle = '#f2c94c'; ctx.strokeRect(-0.26, -0.5, 0.56, 1.0);
    textFit(ctx, 'CODE', 0.02, -0.22, 0.48, 0.15, CINZEL, 0.13, { fill: '#f2c94c' });
    textFit(ctx, 'CIVIL', 0.02, -0.06, 0.48, 0.15, CINZEL, 0.13, { fill: '#f2c94c' });
    textFit(ctx, String(new Date().getFullYear() + 1), 0.02, 0.36, 0.3, 0.08, CINZEL, 0.07, { fill: '#f2c94c' });
    shine(ctx, -0.2, -0.45, 0.12, 0.03, -0.3, 0.25);
  } },
  plaque: { name: 'Plaque de Maître', cat: 'justice', ratio: 0.36, anchor: 'crop', at: [0.5, 0.9], size: 0.55, text: true, defText: (d) => `Maître ${d.name || ''}`.trim(), iconText: 'Maître', textLabel: 'Texte de la plaque', draw(ctx, s) {
    rrect(ctx, -0.49, -0.17, 0.98, 0.34, 0.03); ctx.fillStyle = lin(ctx, 0, -0.17, 0, 0.17, [[0, '#fff0b0'], [0.4, '#e5b443'], [1, '#9c6a14']]); ctx.fill(); outline(ctx, 0.018);
    rrect(ctx, -0.45, -0.135, 0.9, 0.27, 0.02); ctx.lineWidth = 0.008; ctx.strokeStyle = 'rgba(90,60,10,0.7)'; ctx.stroke();
    for (const [x, y] of [[-0.47, -0.15], [0.47, -0.15], [-0.47, 0.15], [0.47, 0.15]]) { circle(ctx, x * 0.94, y * 0.8, 0.014); ctx.fillStyle = '#7a5410'; ctx.fill(); }
    textFit(ctx, s.text || 'Maître', 0, -0.03, 0.82, 0.13, CINZEL, 0.11, { fill: '#3b2606' });
    textFit(ctx, 'AVOCAT À LA COUR', 0, 0.08, 0.6, 0.05, CINZEL, 0.04, { fill: '#5a3d0c' });
  } },
  objection: { name: 'Objection !', cat: 'justice', ratio: 0.72, anchor: 'side', size: 0.7, text: true, defText: 'OBJECTION !', textLabel: "Texte de l'explosion", draw(ctx, s) { burst(ctx, s.text || 'OBJECTION !', 0.72, '#e8132b', '#ffd23f', '#e8132b'); } },

  // ===== Médecin =====
  stetho: { name: 'Stéthoscope', cat: 'medecin', ratio: 0.95, anchor: 'neck', size: 0.82, dy: 0.2, draw(ctx) {
    ctx.lineCap = 'round';
    const tubePath = (f) => { ctx.beginPath(); f(); ctx.lineWidth = 0.06; ctx.strokeStyle = '#1e222b'; ctx.stroke(); ctx.lineWidth = 0.02; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke(); };
    tubePath(() => { ctx.moveTo(-0.3, -0.42); ctx.quadraticCurveTo(0, -0.5, 0.3, -0.42); });
    tubePath(() => { ctx.moveTo(-0.3, -0.42); ctx.bezierCurveTo(-0.44, -0.15, -0.38, 0.16, -0.18, 0.28); });
    tubePath(() => { ctx.moveTo(0.3, -0.42); ctx.bezierCurveTo(0.44, -0.15, 0.4, 0.04, 0.3, 0.12); });
    ctx.lineWidth = 0.028; ctx.strokeStyle = '#c9ced6';
    ctx.beginPath(); ctx.moveTo(0.3, 0.12); ctx.quadraticCurveTo(0.2, 0.2, 0.2, 0.34); ctx.moveTo(0.3, 0.12); ctx.quadraticCurveTo(0.4, 0.2, 0.4, 0.34); ctx.stroke();
    for (const x of [0.2, 0.4]) { circle(ctx, x, 0.36, 0.032); ctx.fillStyle = '#222'; ctx.fill(); }
    circle(ctx, -0.14, 0.33, 0.1); ctx.fillStyle = radial(ctx, -0.14, 0.33, 0.1, [[0, '#ffffff'], [0.5, '#c9ced6'], [1, '#7c838f']], -0.17, 0.3); ctx.fill(); outline(ctx, 0.018);
    circle(ctx, -0.14, 0.33, 0.06); ctx.lineWidth = 0.012; ctx.strokeStyle = '#7c838f'; ctx.stroke();
  } },
  headmirror: { name: 'Miroir frontal', cat: 'medecin', ratio: 0.55, anchor: 'forehead', size: 1.35, draw(ctx) {
    ctx.beginPath(); ctx.moveTo(-0.5, 0.06); ctx.quadraticCurveTo(0, -0.08, 0.5, 0.06); ctx.lineWidth = 0.08; ctx.strokeStyle = '#2e3138'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = 0.02; ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.stroke();
    circle(ctx, 0, -0.04, 0.23); ctx.fillStyle = '#3a3e46'; ctx.fill(); outline(ctx, 0.016);
    circle(ctx, 0, -0.04, 0.19); ctx.fillStyle = radial(ctx, 0, -0.04, 0.2, [[0, '#ffffff'], [0.55, '#dfe6ee'], [1, '#8e9aa8']], -0.07, -0.11); ctx.fill();
    circle(ctx, 0, -0.04, 0.035); ctx.fillStyle = '#2e3138'; ctx.fill();
    shine(ctx, -0.08, -0.13, 0.06, 0.025, -0.6, 0.8);
  } },
  syringe: { name: 'Seringue', cat: 'medecin', ratio: 0.3, anchor: 'hand', size: 0.75, tilt: -0.5, draw(ctx) {
    ctx.fillStyle = '#9aa3ad'; ctx.fillRect(-0.47, -0.022, 0.2, 0.044);
    rrect(ctx, -0.5, -0.1, 0.05, 0.2, 0.015); ctx.fillStyle = '#c4ccd4'; ctx.fill(); outline(ctx, 0.012);
    rrect(ctx, -0.31, -0.13, 0.03, 0.26, 0.01); ctx.fillStyle = '#d7dde3'; ctx.fill(); outline(ctx, 0.012);
    rrect(ctx, -0.28, -0.08, 0.5, 0.16, 0.02); ctx.fillStyle = 'rgba(230,245,255,0.8)'; ctx.fill();
    rrect(ctx, -0.06, -0.065, 0.27, 0.13, 0.015); ctx.fillStyle = 'rgba(40,150,230,0.85)'; ctx.fill();
    rrect(ctx, -0.28, -0.08, 0.5, 0.16, 0.02); outline(ctx, 0.014);
    ctx.lineWidth = 0.008; ctx.strokeStyle = 'rgba(30,40,60,0.6)';
    for (let x = -0.22; x < 0.2; x += 0.05) { ctx.beginPath(); ctx.moveTo(x, -0.08); ctx.lineTo(x, -0.035); ctx.stroke(); }
    rrect(ctx, 0.22, -0.035, 0.07, 0.07, 0.01); ctx.fillStyle = '#c4ccd4'; ctx.fill(); outline(ctx, 0.012);
    ctx.beginPath(); ctx.moveTo(0.29, 0); ctx.lineTo(0.5, 0); ctx.lineWidth = 0.012; ctx.strokeStyle = '#7c838f'; ctx.stroke();
    shine(ctx, -0.05, -0.05, 0.2, 0.012, 0, 0.7);
  } },
  thermo: { name: 'Thermomètre', cat: 'medecin', ratio: 0.18, anchor: 'mouth', size: 1.1, draw(ctx) {
    rrect(ctx, -0.44, -0.05, 0.94, 0.1, 0.05); ctx.fillStyle = 'rgba(245,250,255,0.92)'; ctx.fill(); outline(ctx, 0.014);
    ctx.fillStyle = '#e8132b'; ctx.fillRect(-0.44, -0.016, 0.62, 0.032);
    circle(ctx, -0.43, 0, 0.065); ctx.fillStyle = radial(ctx, -0.43, 0, 0.065, [[0, '#ff6b6b'], [1, '#b30c1c']], -0.45, -0.02); ctx.fill(); outline(ctx, 0.012);
    ctx.lineWidth = 0.006; ctx.strokeStyle = 'rgba(30,40,60,0.7)';
    for (let x = -0.25; x < 0.45; x += 0.05) { ctx.beginPath(); ctx.moveTo(x, -0.05); ctx.lineTo(x, -0.025); ctx.stroke(); }
    shine(ctx, 0.05, -0.03, 0.3, 0.008, 0, 0.8);
  } },
  drbadge: { name: 'Badge Docteur', cat: 'medecin', ratio: 0.5, anchor: 'chest', size: 0.42, text: true, defText: (d) => `Dr ${d.name || ''}`.trim(), iconText: 'Dr', textLabel: 'Nom sur le badge', draw(ctx, s) {
    rrect(ctx, -0.48, -0.24, 0.96, 0.48, 0.06); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.save(); rrect(ctx, -0.48, -0.24, 0.96, 0.48, 0.06); ctx.clip(); ctx.fillStyle = '#1f6fd1'; ctx.fillRect(-0.5, -0.25, 1, 0.13); ctx.restore();
    rrect(ctx, -0.48, -0.24, 0.96, 0.48, 0.06); outline(ctx, 0.016);
    textFit(ctx, 'HÔPITAL DES COUSINS', 0, -0.18, 0.8, 0.07, DMSANS, 0.06, { fill: '#fff' });
    ctx.fillStyle = '#e8132b'; ctx.fillRect(-0.4, 0.02, 0.18, 0.06); ctx.fillRect(-0.34, -0.04, 0.06, 0.18);
    textFit(ctx, s.text || 'Dr', 0.1, 0.05, 0.62, 0.2, FRAUNCES, 0.12);
  } },
  bandage: { name: 'Pansement', cat: 'medecin', ratio: 0.9, anchor: 'cheek', size: 0.6, draw(ctx) {
    for (const a of [0.75, -0.75]) {
      ctx.save(); ctx.rotate(a);
      rrect(ctx, -0.48, -0.11, 0.96, 0.22, 0.11); ctx.fillStyle = '#f0c49a'; ctx.fill(); outline(ctx, 0.016, 'rgba(120,70,30,0.7)');
      rrect(ctx, -0.14, -0.08, 0.28, 0.16, 0.03); ctx.fillStyle = '#f8dcc0'; ctx.fill();
      ctx.fillStyle = 'rgba(150,90,40,0.35)';
      for (const x of [-0.36, -0.28, 0.28, 0.36]) for (const y of [-0.04, 0.04]) { circle(ctx, x, y, 0.012); ctx.fill(); }
      ctx.restore();
    }
  } },

  // ===== Végé =====
  carrot: { name: 'Carotte', cat: 'vege', ratio: 1, anchor: 'hand', size: 0.5, tilt: 0, draw(ctx) {
    ctx.save(); ctx.rotate(0.75);
    for (const [a, c] of [[-0.45, '#3f9a2f'], [0.05, '#2f7d22'], [0.5, '#4db33a']]) leaf(ctx, 0, -0.3, 0.3, 0.07, -Math.PI / 2 + a, c);
    ctx.beginPath(); ctx.moveTo(-0.14, -0.3); ctx.quadraticCurveTo(-0.12, 0.12, 0, 0.5); ctx.quadraticCurveTo(0.12, 0.12, 0.14, -0.3); ctx.quadraticCurveTo(0, -0.36, -0.14, -0.3); ctx.closePath();
    ctx.fillStyle = lin(ctx, -0.14, 0, 0.14, 0, [[0, '#ffad4a'], [0.5, '#ff8a1c'], [1, '#d9630a']]); ctx.fill(); outline(ctx, 0.02);
    ctx.lineWidth = 0.012; ctx.strokeStyle = 'rgba(150,60,0,0.6)';
    for (const [y, w] of [[-0.18, 0.06], [-0.05, 0.05], [0.1, 0.045], [0.25, 0.03]]) { ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(w * 0.3, y + 0.01); ctx.stroke(); }
    ctx.restore();
  } },
  broccoli: { name: 'Brocoli', cat: 'vege', ratio: 1, anchor: 'hand', size: 0.5, tilt: 0.2, draw(ctx) {
    ctx.beginPath(); ctx.moveTo(-0.1, 0.0); ctx.lineTo(-0.13, 0.46); ctx.quadraticCurveTo(0, 0.5, 0.13, 0.46); ctx.lineTo(0.1, 0.0); ctx.closePath();
    ctx.fillStyle = lin(ctx, -0.13, 0, 0.13, 0, [[0, '#b7e07a'], [1, '#7fb546']]); ctx.fill(); outline(ctx, 0.02);
    const clumps = [[-0.27, -0.02, 0.17], [0.27, -0.02, 0.17], [-0.14, -0.22, 0.18], [0.14, -0.22, 0.18], [0, -0.05, 0.19], [0, -0.32, 0.15]];
    for (const [x, y, r] of clumps) { circle(ctx, x, y, r); ctx.fillStyle = '#2f7d22'; ctx.fill(); outline(ctx, 0.02, 'rgba(20,50,15,0.85)'); }
    for (const [x, y, r] of clumps) for (let k = 0; k < 5; k++) { const a = k * 1.3 + x * 9; circle(ctx, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.3); ctx.fillStyle = k % 2 ? '#4caf3a' : '#3b9a2c'; ctx.fill(); }
    for (const [x, y, r] of clumps) shine(ctx, x - r * 0.3, y - r * 0.4, r * 0.25, r * 0.12, -0.5, 0.3);
  } },
  avocado: { name: 'Avocat (le fruit)', cat: 'vege', ratio: 1.25, anchor: 'hand', size: 0.42, tilt: 0.25, draw(ctx) {
    const shape = (k) => { ctx.beginPath(); ctx.moveTo(0, -0.6 * k); ctx.bezierCurveTo(0.22 * k, -0.6 * k, 0.24 * k, -0.3 * k, 0.3 * k, -0.05 * k); ctx.bezierCurveTo(0.46 * k, 0.25 * k, 0.36 * k, 0.6 * k, 0, 0.6 * k); ctx.bezierCurveTo(-0.36 * k, 0.6 * k, -0.46 * k, 0.25 * k, -0.3 * k, -0.05 * k); ctx.bezierCurveTo(-0.24 * k, -0.3 * k, -0.22 * k, -0.6 * k, 0, -0.6 * k); ctx.closePath(); };
    shape(1); ctx.fillStyle = '#2f5a17'; ctx.fill(); outline(ctx, 0.022);
    ctx.save(); ctx.translate(0, 0.02); shape(0.86); ctx.fillStyle = radial(ctx, 0, 0.15, 0.55, [[0, '#f4f7b0'], [0.55, '#d4e67a'], [1, '#93c23f']]); ctx.fill(); ctx.restore();
    circle(ctx, 0, 0.2, 0.17); ctx.fillStyle = radial(ctx, 0, 0.2, 0.17, [[0, '#b0703c'], [1, '#6b3a1c']], -0.05, 0.14); ctx.fill(); outline(ctx, 0.016);
    shine(ctx, -0.06, 0.13, 0.05, 0.03, -0.6, 0.5);
  } },
  leafcrown: { name: 'Couronne de feuilles', cat: 'vege', ratio: 0.42, anchor: 'top', size: 0.86, lift: 0.02, draw(ctx) {
    for (let i = 0; i <= 14; i++) {
      const t = -1 + (2 * i) / 14, x = 0.44 * t, y = 0.08 - 0.08 * (1 - t * t);
      leaf(ctx, x, y, 0.17, 0.05, -Math.PI / 2 + t * 0.9 + (i % 2 ? 0.35 : -0.35), i % 3 === 0 ? '#5cb84a' : i % 3 === 1 ? '#3f9a2f' : '#79c95c');
    }
    for (const [x, c] of [[-0.3, '#ffffff'], [-0.1, '#ff8fb1'], [0.1, '#ffffff'], [0.3, '#ff8fb1']]) flower(ctx, x, 0.0 - 0.07 * (1 - (x / 0.44) ** 2), 0.055, c);
  } },
  vegebadge: { name: 'Badge végé', cat: 'vege', ratio: 1, anchor: 'crop', at: [0.84, 0.16], size: 0.24, text: true, defText: '100 % VÉGÉ', textLabel: 'Texte du badge', draw(ctx, s) {
    circle(ctx, 0, 0, 0.48); ctx.fillStyle = radial(ctx, 0, 0, 0.48, [[0, '#6cc24a'], [1, '#2e7d22']], -0.12, -0.15); ctx.fill(); outline(ctx, 0.022);
    circle(ctx, 0, 0, 0.41); ctx.setLineDash([0.03, 0.025]); ctx.lineWidth = 0.014; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke(); ctx.setLineDash([]);
    leaf(ctx, -0.1, -0.2, 0.22, 0.07, -0.5, '#b6f08a');
    textFit(ctx, s.text || '100 % VÉGÉ', 0, 0.08, 0.6, 0.32, ANTON, 0.16, { fill: '#fff' });
  } },

  // ===== Mariage =====
  rings: { name: 'Alliances', cat: 'mariage', ratio: 0.7, anchor: 'side', size: 0.55, draw(ctx) {
    const ring = (x) => { ctx.beginPath(); ctx.ellipse(x, 0.06, 0.22, 0.2, 0, 0, TAU); ctx.lineWidth = 0.09; ctx.strokeStyle = 'rgba(80,45,5,0.9)'; ctx.stroke(); ctx.lineWidth = 0.065; ctx.strokeStyle = gold(ctx, -0.2, 0.3); ctx.stroke(); };
    ring(-0.13); ring(0.13);
    ctx.save(); ctx.beginPath(); ctx.rect(-0.5, -0.4, 0.5, 0.42); ctx.clip(); ring(-0.13); ctx.restore();
    ctx.beginPath(); ctx.moveTo(0.13, -0.11); ctx.lineTo(0.06, -0.2); ctx.lineTo(0.09, -0.26); ctx.lineTo(0.17, -0.26); ctx.lineTo(0.2, -0.2); ctx.closePath();
    ctx.fillStyle = lin(ctx, 0.06, -0.26, 0.2, -0.11, [[0, '#ffffff'], [0.5, '#bfe8ff'], [1, '#7cc8f0']]); ctx.fill(); outline(ctx, 0.012);
    sparkle(ctx, 0.27, -0.27, 0.06); sparkle(ctx, -0.32, -0.2, 0.045);
  } },
  veil: { name: 'Voile de mariée', cat: 'mariage', ratio: 1.3, anchor: 'veil', size: 1.5, draw(ctx) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.strokeStyle = 'rgba(190,190,210,0.9)'; ctx.lineWidth = 0.008;
    ctx.beginPath(); ctx.moveTo(-0.24, -0.55); ctx.quadraticCurveTo(0, -0.68, 0.24, -0.55); ctx.quadraticCurveTo(0, -0.6, -0.24, -0.55); ctx.fill(); ctx.stroke();
    for (const sg of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sg * 0.22, -0.56); ctx.bezierCurveTo(sg * 0.42, -0.46, sg * 0.46, 0.1, sg * 0.5, 0.65); ctx.lineTo(sg * 0.31, 0.65); ctx.bezierCurveTo(sg * 0.33, 0.2, sg * 0.3, -0.25, sg * 0.18, -0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sg * 0.3, -0.4); ctx.bezierCurveTo(sg * 0.38, -0.1, sg * 0.38, 0.3, sg * 0.42, 0.62); ctx.stroke();
    }
    for (let i = 0; i <= 8; i++) { const t = -1 + i / 4, x = 0.23 * t, y = -0.56 + 0.04 * t * t; if (i % 2) { circle(ctx, x, y, 0.018); ctx.fillStyle = '#f4f0ff'; ctx.fill(); outline(ctx, 0.006, 'rgba(150,150,170,0.9)'); } else flower(ctx, x, y, 0.05, '#ffffff', 5, '#f6d36b'); }
  } },
  tophat: { name: 'Haut-de-forme', cat: 'mariage', ratio: 0.85, anchor: 'top', size: 0.6, lift: 0.1, draw(ctx, s) {
    ctx.beginPath(); ctx.ellipse(0, 0.32, 0.5, 0.1, 0, 0, TAU); ctx.fillStyle = '#16161c'; ctx.fill(); outline(ctx, 0.02);
    ctx.beginPath(); ctx.moveTo(-0.32, 0.31); ctx.lineTo(-0.34, -0.38); ctx.ellipse(0, -0.38, 0.34, 0.07, 0, Math.PI, 0); ctx.lineTo(0.32, 0.31); ctx.ellipse(0, 0.31, 0.32, 0.06, 0, 0, Math.PI); ctx.closePath();
    ctx.fillStyle = lin(ctx, -0.34, 0, 0.34, 0, [[0, '#33333d'], [0.3, '#1b1b22'], [1, '#09090c']]); ctx.fill(); outline(ctx, 0.02);
    ctx.save(); ctx.beginPath(); ctx.rect(-0.4, 0.13, 0.8, 0.14); ctx.clip();
    ctx.beginPath(); ctx.moveTo(-0.33, 0.1); ctx.lineTo(0.33, 0.1); ctx.lineTo(0.33, 0.31); ctx.ellipse(0, 0.31, 0.33, 0.06, 0, 0, Math.PI); ctx.closePath(); ctx.fillStyle = s.color || '#f2efe9'; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, -0.38, 0.34, 0.07, 0, 0, TAU); ctx.fillStyle = '#26262e'; ctx.fill(); outline(ctx, 0.016);
    shine(ctx, -0.2, -0.05, 0.03, 0.25, 0, 0.18);
  } },
  bouquet: { name: 'Bouquet', cat: 'mariage', ratio: 1.25, anchor: 'hand', size: 0.5, tilt: 0.15, draw(ctx) {
    ctx.lineWidth = 0.025; ctx.strokeStyle = '#3f7d2a';
    for (const x of [-0.12, -0.05, 0.03, 0.1]) { ctx.beginPath(); ctx.moveTo(x, -0.05); ctx.lineTo(x * 0.3, 0.6); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-0.26, 0.0); ctx.lineTo(0.26, 0.0); ctx.lineTo(0.05, 0.5); ctx.lineTo(-0.05, 0.5); ctx.closePath(); ctx.fillStyle = lin(ctx, -0.26, 0, 0.26, 0, [[0, '#fffaf0'], [1, '#e8dcc4']]); ctx.fill(); outline(ctx, 0.016);
    for (const sg of [-1, 1]) leaf(ctx, sg * 0.18, 0.18, 0.2, 0.06, sg > 0 ? -0.2 : Math.PI + 0.2, '#ff8fb1');
    circle(ctx, 0, 0.2, 0.045); ctx.fillStyle = '#ff6b9a'; ctx.fill();
    for (const [x, y, a] of [[-0.3, -0.12, 3.6], [0.3, -0.12, -0.5], [-0.24, -0.38, 4.0], [0.25, -0.38, -0.9]]) leaf(ctx, x * 0.8, y + 0.04, 0.18, 0.06, a, '#4c9a36');
    const roses = [[-0.18, -0.2, 0.13, '#ffffff'], [0.18, -0.2, 0.13, '#ffd1dc'], [0, -0.1, 0.14, '#ffb3c6'], [-0.08, -0.36, 0.13, '#ffd1dc'], [0.11, -0.38, 0.12, '#ffffff'], [0, -0.24, 0.12, '#fff0e0']];
    for (const [x, y, r, c] of roses) {
      circle(ctx, x, y, r); ctx.fillStyle = c; ctx.fill(); outline(ctx, 0.014, 'rgba(150,60,90,0.6)');
      ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0.3, 4.8); ctx.arc(x + r * 0.08, y, r * 0.28, 4.8, 0.3 + TAU, false); ctx.lineWidth = 0.01; ctx.strokeStyle = 'rgba(150,60,90,0.5)'; ctx.stroke();
    }
  } },
  justmarried: { name: 'Banderole', cat: 'mariage', ratio: 0.34, anchor: 'crop', at: [0.5, 0.88], size: 0.7, text: true, defText: 'Just Married', textLabel: 'Texte de la banderole', draw(ctx, s) {
    const c = s.color || '#ff7aa2';
    for (const sg of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sg * 0.34, -0.06); ctx.lineTo(sg * 0.5, -0.06); ctx.lineTo(sg * 0.44, 0.04); ctx.lineTo(sg * 0.5, 0.15); ctx.lineTo(sg * 0.34, 0.15); ctx.closePath(); ctx.fillStyle = shade(c, -0.25); ctx.fill(); outline(ctx, 0.014);
      ctx.beginPath(); ctx.moveTo(sg * 0.4, 0.11); ctx.lineTo(sg * 0.34, 0.15); ctx.lineTo(sg * 0.34, 0.11); ctx.closePath(); ctx.fillStyle = shade(c, -0.5); ctx.fill();
    }
    rrect(ctx, -0.4, -0.13, 0.8, 0.24, 0.02); ctx.fillStyle = lin(ctx, 0, -0.13, 0, 0.11, [[0, shade(c, 0.25)], [1, c]]); ctx.fill(); outline(ctx, 0.016);
    heart(ctx, -0.33, -0.01, 0.07, '#fff'); heart(ctx, 0.33, -0.01, 0.07, '#fff');
    textFit(ctx, s.text || 'Just Married', 0, -0.01, 0.56, 0.18, PLAYFAIR, 0.14, { fill: '#fff' });
  } },
  cake: { name: 'Pièce montée', cat: 'mariage', ratio: 1.2, anchor: 'crop', at: [0.82, 0.78], size: 0.3, draw(ctx) {
    ctx.beginPath(); ctx.ellipse(0, 0.55, 0.48, 0.06, 0, 0, TAU); ctx.fillStyle = '#d8d8e0'; ctx.fill(); outline(ctx, 0.014);
    const tiers = [[0.42, 0.52, 0.28], [0.32, 0.24, 0.24], [0.22, 0.0, 0.2]];
    for (const [hw, yb, h] of tiers) {
      rrect(ctx, -hw, yb - h, 2 * hw, h, 0.03); ctx.fillStyle = lin(ctx, -hw, 0, hw, 0, [[0, '#fffdf8'], [1, '#efe4d2']]); ctx.fill(); outline(ctx, 0.014);
      ctx.beginPath(); ctx.moveTo(-hw, yb - h + 0.03);
      for (let x = -hw; x < hw - 0.001; x += hw / 4) ctx.quadraticCurveTo(x + hw / 8, yb - h + 0.1, x + hw / 4, yb - h + 0.03);
      ctx.lineTo(hw, yb - h); ctx.lineTo(-hw, yb - h); ctx.closePath(); ctx.fillStyle = '#ffc2d4'; ctx.fill();
      for (let x = -hw + 0.04; x < hw; x += 0.07) { circle(ctx, x, yb - 0.03, 0.014); ctx.fillStyle = '#f5f0ff'; ctx.fill(); }
    }
    heart(ctx, -0.06, -0.3, 0.13, '#ff3b6b'); heart(ctx, 0.07, -0.33, 0.11, '#ff7aa2');
  } },

  // ===== Apéro =====
  chipsbag: { name: 'Paquet de chips', cat: 'apero', ratio: 1.25, anchor: 'hand', size: 0.5, tilt: 0.15, text: true, defText: 'Vico', textLabel: 'Nom sur le paquet', draw(ctx, s) {
    const c = s.color || '#e8132b';
    const bag = () => {
      ctx.beginPath(); ctx.moveTo(-0.4, -0.55);
      for (let i = 0; i < 10; i++) ctx.lineTo(-0.4 + (i + 0.5) * 0.08, -0.6 + (i % 2) * 0.0), ctx.lineTo(-0.4 + (i + 1) * 0.08, -0.55);
      ctx.bezierCurveTo(0.48, -0.3, 0.48, 0.3, 0.4, 0.55);
      for (let i = 0; i < 10; i++) ctx.lineTo(0.4 - (i + 0.5) * 0.08, 0.6), ctx.lineTo(0.4 - (i + 1) * 0.08, 0.55);
      ctx.bezierCurveTo(-0.48, 0.3, -0.48, -0.3, -0.4, -0.55); ctx.closePath();
    };
    bag(); ctx.fillStyle = radial(ctx, -0.05, -0.05, 0.6, [[0, shade(c, 0.25)], [0.7, c], [1, shade(c, -0.35)]]); ctx.fill();
    ctx.save(); bag(); ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-0.5, -0.62, 1, 0.1); ctx.fillRect(-0.5, 0.5, 1, 0.12);
    ctx.lineWidth = 0.008; ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    for (let x = -0.38; x < 0.4; x += 0.04) { ctx.beginPath(); ctx.moveTo(x, -0.62); ctx.lineTo(x, -0.52); ctx.moveTo(x, 0.5); ctx.lineTo(x, 0.62); ctx.stroke(); }
    ctx.restore();
    bag(); outline(ctx, 0.022);
    ctx.beginPath(); ctx.ellipse(0, -0.18, 0.34, 0.16, -0.06, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
    ctx.save(); ctx.rotate(-0.06); textFit(ctx, s.text || 'Vico', 0, -0.18, 0.56, 0.2, ANTON, 0.18, { fill: shade(c, -0.3) }); ctx.restore();
    textFit(ctx, 'CHIPS', 0, 0.06, 0.4, 0.09, ANTON, 0.09, { fill: '#fff' });
    for (const [x, y, a] of [[-0.14, 0.32, -0.4], [0.06, 0.34, 0.3], [0.18, 0.26, -0.2]]) chip(ctx, x, y, 0.11, a, x * 10);
    shine(ctx, -0.3, -0.1, 0.04, 0.3, 0.1, 0.3);
  } },
  chipsfly: { name: 'Chips qui volent', cat: 'apero', ratio: 0.75, anchor: 'side', size: 0.6, draw(ctx) {
    for (const [x, y, r, a] of [[-0.3, 0.1, 0.15, -0.5], [0.0, -0.18, 0.18, 0.4], [0.3, 0.12, 0.14, 1.2], [-0.05, 0.2, 0.12, 2.0], [0.32, -0.22, 0.1, -1.0]]) chip(ctx, x, y, r, a, x * 13 + y * 7);
    ctx.fillStyle = '#e9b04a';
    for (const [x, y] of [[-0.42, -0.1], [-0.15, -0.3], [0.17, 0.3], [0.44, -0.02], [-0.2, 0.32]]) { circle(ctx, x, y, 0.015); ctx.fill(); }
  } },
  chope: { name: 'Chope de bière', cat: 'apero', ratio: 1.1, anchor: 'hand', size: 0.48, tilt: 0.1, draw(ctx) {
    ctx.beginPath(); ctx.moveTo(0.22, -0.2); ctx.bezierCurveTo(0.52, -0.22, 0.52, 0.32, 0.22, 0.3); ctx.lineWidth = 0.1; ctx.strokeStyle = 'rgba(40,20,10,0.85)'; ctx.stroke(); ctx.lineWidth = 0.06; ctx.strokeStyle = 'rgba(235,245,255,0.9)'; ctx.stroke();
    rrect(ctx, -0.34, -0.3, 0.6, 0.82, 0.06); ctx.fillStyle = lin(ctx, 0, -0.3, 0, 0.52, [[0, '#ffd34d'], [1, '#e0860a']]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const [x, y, r] of [[-0.2, 0.3, 0.02], [-0.1, 0.1, 0.015], [0.05, 0.35, 0.018], [0.12, 0.0, 0.014], [-0.22, -0.05, 0.012], [0.0, 0.2, 0.01]]) { circle(ctx, x, y, r); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-0.26, -0.22, 0.05, 0.66); ctx.fillRect(0.12, -0.22, 0.04, 0.66);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-0.34, 0.44, 0.6, 0.08);
    rrect(ctx, -0.34, -0.3, 0.6, 0.82, 0.06); outline(ctx, 0.022);
    ctx.beginPath();
    for (const [x, y, r] of [[-0.3, -0.33, 0.1], [-0.15, -0.42, 0.13], [0.04, -0.43, 0.13], [0.2, -0.35, 0.11], [-0.32, -0.2, 0.06], [0.24, -0.22, 0.05]]) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
    ctx.fillStyle = '#fffaf0'; ctx.fill(); outline(ctx, 0.016, 'rgba(120,90,40,0.6)');
    ctx.beginPath(); for (const [x, y, r] of [[-0.3, -0.33, 0.1], [-0.15, -0.42, 0.13], [0.04, -0.43, 0.13], [0.2, -0.35, 0.11]]) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.fillStyle = '#fffaf0'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.28, -0.25); ctx.quadraticCurveTo(-0.27, -0.08, -0.24, -0.06); ctx.quadraticCurveTo(-0.21, -0.1, -0.21, -0.25); ctx.fillStyle = '#fffaf0'; ctx.fill();
  } },
  triple: { name: 'Bière triple', cat: 'apero', ratio: 1.6, anchor: 'hand', size: 0.42, tilt: 0.12, text: true, defText: 'Tripel Karmeliet', textLabel: 'Nom de la bière', draw(ctx, s) {
    const bowl = () => { ctx.beginPath(); ctx.moveTo(-0.27, -0.56); ctx.bezierCurveTo(-0.36, -0.2, -0.33, 0.12, -0.08, 0.3); ctx.lineTo(0.08, 0.3); ctx.bezierCurveTo(0.33, 0.12, 0.36, -0.2, 0.27, -0.56); ctx.closePath(); };
    ctx.beginPath(); ctx.ellipse(0, 0.72, 0.26, 0.065, 0, 0, TAU); ctx.fillStyle = 'rgba(235,245,255,0.95)'; ctx.fill(); outline(ctx, 0.016);
    rrect(ctx, -0.035, 0.28, 0.07, 0.44, 0.02); ctx.fillStyle = 'rgba(235,245,255,0.95)'; ctx.fill(); outline(ctx, 0.016);
    bowl(); ctx.fillStyle = lin(ctx, 0, -0.45, 0, 0.3, [[0, '#ffcf4a'], [1, '#e2860c']]); ctx.fill();
    ctx.save(); bowl(); ctx.clip(); ctx.fillStyle = '#fffaf0'; ctx.fillRect(-0.4, -0.6, 0.8, 0.16);
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (const [x, y] of [[-0.12, 0.1], [0.05, -0.1], [0.14, 0.15], [-0.05, -0.25], [0.02, 0.22]]) { circle(ctx, x, y, 0.012); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-0.24, -0.45, 0.05, 0.6); ctx.restore();
    bowl(); outline(ctx, 0.02);
    ctx.beginPath(); for (const [x, y, r] of [[-0.2, -0.6, 0.09], [-0.07, -0.67, 0.11], [0.08, -0.66, 0.11], [0.2, -0.59, 0.09]]) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
    ctx.fillStyle = '#fffaf0'; ctx.fill(); outline(ctx, 0.014, 'rgba(120,90,40,0.6)');
    ctx.beginPath(); for (const [x, y, r] of [[-0.2, -0.6, 0.09], [-0.07, -0.67, 0.11], [0.08, -0.66, 0.11], [0.2, -0.59, 0.09]]) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.fillStyle = '#fffaf0'; ctx.fill();
    rrect(ctx, -0.2, -0.24, 0.4, 0.26, 0.03); ctx.fillStyle = 'rgba(255,250,235,0.92)'; ctx.fill(); ctx.lineWidth = 0.01; ctx.strokeStyle = '#a5640c'; ctx.stroke();
    textFit(ctx, s.text || 'Tripel Karmeliet', 0, -0.11, 0.34, 0.2, CINZEL, 0.08, { fill: '#7a4a0c' });
  } },
  tournee: { name: 'Tournée générale', cat: 'apero', ratio: 0.72, anchor: 'side', size: 0.7, text: true, defText: 'TOURNÉE GÉNÉRALE !', textLabel: "Texte de l'explosion", draw(ctx, s) { burst(ctx, s.text || 'TOURNÉE GÉNÉRALE !', 0.72, '#ffb02e', '#fff3a0', '#e8132b'); } },

  // ===== Lille =====
  beffroi: { name: 'Beffroi de Lille', cat: 'lille', ratio: 1.9, anchor: 'crop', at: [0.86, 0.6], size: 0.2, draw(ctx) {
    const brick = lin(ctx, -0.3, 0, 0.3, 0, [[0, '#d9825a'], [1, '#a9532f']]), stone = '#efe0c4';
    ctx.beginPath(); ctx.moveTo(0, -0.95); ctx.lineTo(0.13, -0.7); ctx.lineTo(-0.13, -0.7); ctx.closePath(); ctx.fillStyle = '#4f6b5e'; ctx.fill(); outline(ctx, 0.016);
    ctx.beginPath(); ctx.moveTo(0, -0.95); ctx.lineTo(0, -1.0); ctx.lineWidth = 0.012; ctx.strokeStyle = '#333'; ctx.stroke();
    rrect(ctx, -0.17, -0.72, 0.34, 0.2, 0.01); ctx.fillStyle = stone; ctx.fill(); outline(ctx, 0.016);
    for (const x of [-0.1, 0.0, 0.1]) { rrect(ctx, x - 0.03, -0.68, 0.06, 0.12, 0.03); ctx.fillStyle = '#3b2a22'; ctx.fill(); }
    for (const x of [-0.24, 0.24]) { rrect(ctx, x - 0.05, -0.55, 0.1, 0.1, 0.01); ctx.fillStyle = stone; ctx.fill(); outline(ctx, 0.012); ctx.beginPath(); ctx.moveTo(x - 0.05, -0.55); ctx.lineTo(x, -0.66); ctx.lineTo(x + 0.05, -0.55); ctx.fillStyle = '#4f6b5e'; ctx.fill(); outline(ctx, 0.012); }
    rrect(ctx, -0.27, -0.52, 0.54, 0.06, 0.01); ctx.fillStyle = stone; ctx.fill(); outline(ctx, 0.014);
    ctx.fillStyle = brick; ctx.fillRect(-0.22, -0.46, 0.44, 0.86); ctx.strokeStyle = 'rgba(40,20,10,0.85)'; ctx.lineWidth = 0.016; ctx.strokeRect(-0.22, -0.46, 0.44, 0.86);
    ctx.lineWidth = 0.004; ctx.strokeStyle = 'rgba(90,30,10,0.35)';
    for (let y = -0.42; y < 0.4; y += 0.04) { ctx.beginPath(); ctx.moveTo(-0.22, y); ctx.lineTo(0.22, y); ctx.stroke(); }
    circle(ctx, 0, -0.32, 0.1); ctx.fillStyle = '#fffaf0'; ctx.fill(); outline(ctx, 0.014);
    ctx.beginPath(); ctx.moveTo(0, -0.32); ctx.lineTo(0, -0.39); ctx.moveTo(0, -0.32); ctx.lineTo(0.05, -0.3); ctx.lineWidth = 0.012; ctx.strokeStyle = '#1d1416'; ctx.stroke();
    for (const y of [-0.12, 0.08, 0.26]) for (const x of [-0.1, 0.1]) { rrect(ctx, x - 0.025, y - 0.06, 0.05, 0.12, 0.025); ctx.fillStyle = '#3b2a22'; ctx.fill(); }
    ctx.fillStyle = lin(ctx, -0.32, 0, 0.32, 0, [[0, '#cf7650'], [1, '#9c4a28']]); ctx.fillRect(-0.32, 0.4, 0.64, 0.55); ctx.lineWidth = 0.016; ctx.strokeStyle = 'rgba(40,20,10,0.85)'; ctx.strokeRect(-0.32, 0.4, 0.64, 0.55);
    rrect(ctx, -0.33, 0.38, 0.66, 0.05, 0.01); ctx.fillStyle = stone; ctx.fill(); outline(ctx, 0.012);
    ctx.beginPath(); ctx.moveTo(-0.09, 0.95); ctx.lineTo(-0.09, 0.72); ctx.arc(0, 0.72, 0.09, Math.PI, 0); ctx.lineTo(0.09, 0.95); ctx.fillStyle = '#3b2a22'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -1.0); ctx.lineTo(0.12, -0.97); ctx.lineTo(0, -0.93); ctx.fillStyle = '#e8132b'; ctx.fill();
  } },
  blason: { name: 'Blason de Lille', cat: 'lille', ratio: 1.15, anchor: 'crop', at: [0.84, 0.18], size: 0.22, draw(ctx) {
    const shield = () => { ctx.beginPath(); ctx.moveTo(-0.42, -0.52); ctx.lineTo(0.42, -0.52); ctx.lineTo(0.42, 0.0); ctx.bezierCurveTo(0.42, 0.3, 0.2, 0.48, 0, 0.56); ctx.bezierCurveTo(-0.2, 0.48, -0.42, 0.3, -0.42, 0.0); ctx.closePath(); };
    shield(); ctx.fillStyle = radial(ctx, -0.1, -0.2, 0.7, [[0, '#ef3a45'], [1, '#a50f1c']]); ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = gold(ctx, -0.5, 0.5); ctx.stroke(); outline(ctx, 0.012);
    fleurDeLys(ctx, 0, 0.0, 0.62, '#ffffff');
  } },
  plaquerue: { name: 'Plaque de rue', cat: 'lille', ratio: 0.42, anchor: 'crop', at: [0.27, 0.9], size: 0.46, text: true, defText: 'Rue Solférino', textLabel: 'Nom de la rue', draw(ctx, s) {
    rrect(ctx, -0.49, -0.2, 0.98, 0.4, 0.05); ctx.fillStyle = lin(ctx, 0, -0.2, 0, 0.2, [[0, '#2f63b8'], [1, '#173f86']]); ctx.fill(); outline(ctx, 0.016);
    rrect(ctx, -0.45, -0.165, 0.9, 0.33, 0.035); ctx.lineWidth = 0.014; ctx.strokeStyle = '#fff'; ctx.stroke();
    textFit(ctx, 'LILLE', 0, -0.11, 0.3, 0.05, DMSANS, 0.045, { fill: '#fff' });
    textFit(ctx, s.text || 'Rue Solférino', 0, 0.03, 0.82, 0.18, DMSANS, 0.13, { fill: '#fff' });
    shine(ctx, -0.25, -0.13, 0.16, 0.02, 0, 0.25);
  } },
  moulesfrites: { name: 'Moules-frites', cat: 'lille', ratio: 0.85, anchor: 'crop', at: [0.8, 0.8], size: 0.36, draw(ctx) {
    ctx.save(); ctx.translate(0.27, 0.0); ctx.rotate(0.25);
    ctx.fillStyle = '#f2b636';
    for (const [x, a, l] of [[-0.09, -0.25, 0.3], [-0.04, -0.08, 0.36], [0.02, 0.05, 0.32], [0.07, 0.2, 0.28], [-0.01, -0.15, 0.25]]) { ctx.save(); ctx.translate(x, -0.12); ctx.rotate(a); rrect(ctx, -0.022, -l, 0.044, l, 0.01); ctx.fill(); outline(ctx, 0.01, 'rgba(120,70,10,0.8)'); ctx.restore(); }
    ctx.beginPath(); ctx.moveTo(-0.15, -0.14); ctx.lineTo(0.15, -0.14); ctx.lineTo(0.02, 0.38); ctx.lineTo(-0.02, 0.38); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#e8132b'; for (let x = -0.15; x < 0.16; x += 0.06) ctx.fillRect(x, -0.15, 0.03, 0.55); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-0.15, -0.14); ctx.lineTo(0.15, -0.14); ctx.lineTo(0.02, 0.38); ctx.lineTo(-0.02, 0.38); ctx.closePath(); outline(ctx, 0.014);
    ctx.restore();
    ctx.save(); ctx.translate(-0.12, 0.0);
    const shell = (x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 0.09, 0.045, 0, 0, TAU); ctx.fillStyle = '#1c2340'; ctx.fill(); outline(ctx, 0.008, '#000'); ctx.beginPath(); ctx.ellipse(0.01, -0.005, 0.055, 0.024, 0, 0, TAU); ctx.fillStyle = '#f29a3a'; ctx.fill(); ctx.restore(); };
    for (const [x, y, a] of [[-0.22, -0.02, 0.4], [-0.08, -0.07, -0.3], [0.07, -0.04, 0.5], [0.2, -0.02, -0.4], [-0.15, -0.12, -0.8], [0.0, -0.15, 0.2], [0.14, -0.12, 0.9], [-0.04, -0.22, -0.2], [0.09, -0.21, 0.6]]) shell(x, y, a);
    ctx.beginPath(); ctx.moveTo(-0.32, 0.0); ctx.lineTo(0.32, 0.0); ctx.lineTo(0.27, 0.32); ctx.quadraticCurveTo(0, 0.38, -0.27, 0.32); ctx.closePath(); ctx.fillStyle = lin(ctx, -0.32, 0, 0.32, 0, [[0, '#3a3d44'], [0.4, '#202227'], [1, '#0d0e11']]); ctx.fill(); outline(ctx, 0.018);
    rrect(ctx, -0.34, -0.03, 0.68, 0.06, 0.03); ctx.fillStyle = '#2a2c32'; ctx.fill(); outline(ctx, 0.014);
    for (const sg of [-1, 1]) { rrect(ctx, sg * 0.36 - 0.04, 0.03, 0.08, 0.05, 0.02); ctx.fillStyle = '#2a2c32'; ctx.fill(); outline(ctx, 0.01); }
    ctx.restore();
  } },
  biloute: { name: 'Hé biloute !', cat: 'lille', ratio: 0.62, anchor: 'side', size: 0.7, text: true, defText: 'Hé biloute !', textLabel: 'Texte de la bulle', draw(ctx, s) { drawBubble(ctx, s.text || 'Hé biloute !'); } },

  // ===== Musique =====
  guitar: { name: 'Guitare', cat: 'musique', ratio: 2.3, anchor: 'hand', size: 0.5, tilt: 0.45, draw(ctx, s) {
    const c = s.color || '#d9822b';
    const body = () => { ctx.beginPath(); ctx.ellipse(0, 0.62, 0.44, 0.47, 0, 0, TAU); ctx.moveTo(0.33, 0.1); ctx.ellipse(0, 0.1, 0.33, 0.32, 0, 0, TAU); };
    rrect(ctx, -0.07, -1.0, 0.14, 1.05, 0.02); ctx.fillStyle = lin(ctx, -0.07, 0, 0.07, 0, [[0, '#7a4420'], [1, '#4a2410']]); ctx.fill(); outline(ctx, 0.016);
    ctx.lineWidth = 0.008; ctx.strokeStyle = '#d8d0b8'; for (let y = -0.92; y < -0.1; y += 0.09) { ctx.beginPath(); ctx.moveTo(-0.07, y); ctx.lineTo(0.07, y); ctx.stroke(); }
    rrect(ctx, -0.1, -1.15, 0.2, 0.18, 0.04); ctx.fillStyle = '#4a2410'; ctx.fill(); outline(ctx, 0.016);
    for (const y of [-1.1, -1.05, -1.0]) for (const sg of [-1, 1]) { circle(ctx, sg * 0.13, y, 0.025); ctx.fillStyle = '#e6e6e6'; ctx.fill(); outline(ctx, 0.006); }
    body(); ctx.lineWidth = 0.045; ctx.strokeStyle = 'rgba(40,20,10,0.9)'; ctx.stroke();
    body(); ctx.fillStyle = radial(ctx, 0, 0.45, 0.6, [[0, shade(c, 0.45)], [0.6, c], [1, shade(c, -0.55)]]); ctx.fill('nonzero');
    ctx.beginPath(); ctx.moveTo(0.12, 0.45); ctx.bezierCurveTo(0.3, 0.42, 0.34, 0.62, 0.22, 0.66); ctx.bezierCurveTo(0.14, 0.6, 0.1, 0.52, 0.12, 0.45); ctx.fillStyle = 'rgba(40,15,5,0.55)'; ctx.fill();
    circle(ctx, 0, 0.26, 0.14); ctx.lineWidth = 0.03; ctx.strokeStyle = '#2a1608'; ctx.stroke();
    circle(ctx, 0, 0.26, 0.105); ctx.fillStyle = '#140a04'; ctx.fill();
    rrect(ctx, -0.17, 0.74, 0.34, 0.06, 0.02); ctx.fillStyle = '#3a1d0c'; ctx.fill();
    ctx.lineWidth = 0.005; ctx.strokeStyle = 'rgba(240,240,240,0.9)';
    for (let k = 0; k < 6; k++) { const x = -0.05 + k * 0.02; ctx.beginPath(); ctx.moveTo(x, -1.05); ctx.lineTo(x * 1.6, 0.77); ctx.stroke(); }
  } },
  micro: { name: 'Micro', cat: 'musique', ratio: 2.0, anchor: 'hand', size: 0.3, tilt: -0.35, draw(ctx) {
    ctx.beginPath(); ctx.moveTo(-0.13, -0.32); ctx.lineTo(0.13, -0.32); ctx.lineTo(0.08, 0.96); ctx.quadraticCurveTo(0, 1.0, -0.08, 0.96); ctx.closePath();
    ctx.fillStyle = lin(ctx, -0.13, 0, 0.13, 0, [[0, '#4a4d56'], [0.35, '#1e2026'], [1, '#0a0b0e']]); ctx.fill(); outline(ctx, 0.022);
    rrect(ctx, -0.17, -0.38, 0.34, 0.1, 0.03); ctx.fillStyle = lin(ctx, -0.17, 0, 0.17, 0, [[0, '#f0f0f0'], [1, '#8a8f99']]); ctx.fill(); outline(ctx, 0.016);
    circle(ctx, 0, -0.64, 0.32); ctx.fillStyle = radial(ctx, 0, -0.64, 0.32, [[0, '#f4f6f8'], [0.6, '#b9bec6'], [1, '#6b707a']], -0.1, -0.74); ctx.fill();
    ctx.save(); circle(ctx, 0, -0.64, 0.32); ctx.clip(); ctx.lineWidth = 0.008; ctx.strokeStyle = 'rgba(60,64,72,0.55)';
    for (let k = -0.32; k <= 0.32; k += 0.05) { ctx.beginPath(); ctx.moveTo(k, -0.98); ctx.lineTo(k, -0.3); ctx.moveTo(-0.35, -0.64 + k); ctx.lineTo(0.35, -0.64 + k); ctx.stroke(); }
    ctx.restore();
    circle(ctx, 0, -0.64, 0.32); outline(ctx, 0.022);
    shine(ctx, -0.12, -0.76, 0.08, 0.05, -0.6, 0.7);
  } },
  sax: { name: 'Saxophone', cat: 'musique', ratio: 1.7, anchor: 'hand', size: 0.45, tilt: 0.1, draw(ctx) {
    tube(ctx, [-0.32, -0.78, -0.18, -0.8, -0.06, -0.72, -0.02, -0.55], 0.025, 0.035, '#e3a92b', 'rgba(70,40,5,0.9)');
    tube(ctx, [-0.02, -0.55, -0.02, -0.1, -0.03, 0.4, 0.04, 0.55], 0.05, 0.09, '#e3a92b', 'rgba(70,40,5,0.9)');
    tube(ctx, [0.04, 0.55, 0.12, 0.72, 0.34, 0.66, 0.34, 0.4], 0.09, 0.11, '#e3a92b', 'rgba(70,40,5,0.9)');
    tube(ctx, [0.34, 0.4, 0.34, 0.25, 0.35, 0.15, 0.37, 0.05], 0.11, 0.15, '#e3a92b', 'rgba(70,40,5,0.9)');
    ctx.beginPath(); ctx.ellipse(0.37, 0.0, 0.17, 0.07, -0.05, 0, TAU); ctx.fillStyle = gold(ctx, -0.07, 0.07); ctx.fill(); outline(ctx, 0.018);
    ctx.beginPath(); ctx.ellipse(0.37, 0.0, 0.12, 0.04, -0.05, 0, TAU); ctx.fillStyle = '#5a3606'; ctx.fill();
    rrect(ctx, -0.42, -0.81, 0.11, 0.06, 0.02); ctx.fillStyle = '#1d1416'; ctx.fill();
    for (let k = 0; k < 6; k++) { const y = -0.42 + k * 0.13; circle(ctx, -0.0, y, 0.035); ctx.fillStyle = '#fff6e0'; ctx.fill(); outline(ctx, 0.012, '#8a5a12'); }
    ctx.lineWidth = 0.02; ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.moveTo(-0.05, -0.5); ctx.lineTo(-0.06, 0.38); ctx.stroke();
  } },
  notes: { name: 'Notes de musique', cat: 'musique', ratio: 0.85, anchor: 'side', size: 0.55, draw(ctx, s) {
    const c = s.color || '#1d1416';
    const note = (x, y, k, beam) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      ctx.lineWidth = 0.06; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round';
      const shape = () => {
        ctx.beginPath(); ctx.ellipse(0, 0, 0.11, 0.08, -0.4, 0, TAU);
        if (beam) { ctx.ellipse(0.32, -0.06, 0.11, 0.08, -0.4, 0, TAU); ctx.rect(0.08, -0.55, 0.035, 0.55); ctx.rect(0.4, -0.61, 0.035, 0.55); ctx.moveTo(0.08, -0.55); ctx.lineTo(0.435, -0.61); ctx.lineTo(0.435, -0.5); ctx.lineTo(0.08, -0.44); ctx.closePath(); }
        else { ctx.rect(0.08, -0.55, 0.035, 0.55); ctx.moveTo(0.115, -0.55); ctx.bezierCurveTo(0.2, -0.45, 0.3, -0.4, 0.24, -0.22); ctx.bezierCurveTo(0.24, -0.33, 0.18, -0.38, 0.115, -0.42); ctx.closePath(); }
      };
      shape(); ctx.stroke(); shape(); ctx.fillStyle = c; ctx.fill();
      ctx.restore();
    };
    note(-0.3, 0.3, 0.7, false); note(-0.02, 0.05, 0.8, true); note(0.3, 0.32, 0.55, false);
  } },
  casque: { name: 'Casque audio', cat: 'musique', ratio: 0.62, anchor: 'ears', size: 1.12, draw(ctx, s) {
    const c = s.color || '#e8132b';
    ctx.beginPath(); ctx.moveTo(-0.43, 0.1); ctx.bezierCurveTo(-0.46, -0.42, 0.46, -0.42, 0.43, 0.1);
    ctx.lineWidth = 0.075; ctx.strokeStyle = 'rgba(20,10,10,0.9)'; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 0.05; ctx.strokeStyle = '#2a2a30'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.2, -0.27); ctx.bezierCurveTo(-0.1, -0.31, 0.1, -0.31, 0.2, -0.27); ctx.lineWidth = 0.06; ctx.strokeStyle = shade(c, -0.2); ctx.stroke();
    for (const sg of [-1, 1]) {
      rrect(ctx, sg * 0.43 - 0.075, 0.02, 0.15, 0.28, 0.07); ctx.fillStyle = lin(ctx, sg * 0.43 - 0.075, 0, sg * 0.43 + 0.075, 0, [[0, shade(c, 0.3)], [1, shade(c, -0.3)]]); ctx.fill(); outline(ctx, 0.018);
      rrect(ctx, sg * 0.43 - (sg > 0 ? 0.095 : -0.045), 0.04, 0.05, 0.24, 0.025); ctx.fillStyle = '#1d1416'; ctx.fill();
      shine(ctx, sg * 0.43 - 0.02, 0.09, 0.015, 0.06, 0, 0.5);
    }
  } },

  // ===== Humour, scène, Bercy =====
  bercy: { name: 'Affiche Bercy', cat: 'humour', ratio: 1.35, anchor: 'crop', at: [0.2, 0.74], size: 0.34, text: true, defText: (d) => d.name || 'Cousin', iconText: 'TOI', textLabel: "Nom en tête d'affiche", draw(ctx, s) {
    rrect(ctx, -0.47, -0.66, 0.94, 1.32, 0.02); ctx.fillStyle = lin(ctx, 0, -0.66, 0, 0.66, [[0, '#1d2460'], [1, '#0a0d24']]); ctx.fill(); outline(ctx, 0.02);
    ctx.save(); rrect(ctx, -0.47, -0.66, 0.94, 1.32, 0.02); ctx.clip();
    ctx.fillStyle = 'rgba(255,220,120,0.14)';
    for (const a of [-0.5, -0.17, 0.17, 0.5]) { ctx.beginPath(); ctx.moveTo(0, -0.7); ctx.lineTo(Math.sin(a) * 1.6 - 0.12, 0.8); ctx.lineTo(Math.sin(a) * 1.6 + 0.12, 0.8); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    for (let i = 0; i < 14; i++) { const t = i / 13; for (const [x, y] of [[-0.43 + t * 0.86, -0.62], [-0.43 + t * 0.86, 0.62]]) { circle(ctx, x, y, 0.016); ctx.fillStyle = '#ffe36b'; ctx.fill(); } }
    textFit(ctx, 'CE SOIR', 0, -0.48, 0.5, 0.08, ANTON, 0.08, { fill: '#ffd23f' });
    textFit(ctx, 'À BERCY', 0, -0.35, 0.8, 0.16, ANTON, 0.15, { fill: '#ffffff' });
    textFit(ctx, s.text || 'Cousin', 0, -0.06, 0.82, 0.3, ANTON, 0.26, { fill: '#ffd23f', stroke: '#e8132b', sw: 0.12, oneLine: true });
    textFit(ctx, 'LE SPECTACLE QUI FAIT RIRE TOUTE LA FAMILLE', 0, 0.16, 0.8, 0.12, DMSANS, 0.05, { fill: '#cfd6ff' });
    ctx.save(); ctx.translate(0.02, 0.4); ctx.rotate(-0.3);
    rrect(ctx, -0.34, -0.09, 0.68, 0.18, 0.02); ctx.lineWidth = 0.025; ctx.strokeStyle = '#ff2a3d'; ctx.stroke();
    textFit(ctx, 'COMPLET', 0, 0.005, 0.58, 0.14, ANTON, 0.13, { fill: '#ff2a3d' });
    ctx.restore();
  } },
  micstand: { name: 'Pied de micro', cat: 'humour', ratio: 3, anchor: 'hand', size: 0.4, tilt: 0, draw(ctx) {
    ctx.beginPath(); ctx.ellipse(0, 1.42, 0.42, 0.07, 0, 0, TAU); ctx.fillStyle = '#1d1e22'; ctx.fill(); outline(ctx, 0.02);
    rrect(ctx, -0.03, -1.05, 0.06, 2.45, 0.02); ctx.fillStyle = lin(ctx, -0.03, 0, 0.03, 0, [[0, '#f2f4f7'], [0.5, '#9aa1ab'], [1, '#4b5059']]); ctx.fill(); outline(ctx, 0.016);
    rrect(ctx, -0.05, 0.1, 0.1, 0.08, 0.02); ctx.fillStyle = '#1d1e22'; ctx.fill();
    ctx.save(); ctx.translate(0, -1.08); ctx.rotate(-0.35);
    rrect(ctx, -0.06, -0.15, 0.12, 0.42, 0.04); ctx.fillStyle = '#1d1e22'; ctx.fill(); outline(ctx, 0.016);
    circle(ctx, 0, -0.27, 0.15); ctx.fillStyle = radial(ctx, 0, -0.27, 0.15, [[0, '#f4f6f8'], [1, '#7a7f89']], -0.05, -0.32); ctx.fill(); outline(ctx, 0.016);
    ctx.restore();
  } },
  clownnose: { name: 'Nez de clown', cat: 'humour', ratio: 1, anchor: 'nose', size: 0.42, draw(ctx) {
    circle(ctx, 0, 0, 0.47); ctx.fillStyle = radial(ctx, 0, 0, 0.5, [[0, '#ff5a5a'], [0.7, '#e00f1e'], [1, '#8f0611']], -0.15, -0.18); ctx.fill(); outline(ctx, 0.03);
    shine(ctx, -0.17, -0.2, 0.12, 0.07, -0.6, 0.75);
  } },
  haha: { name: 'Ha ha ha !', cat: 'humour', ratio: 0.72, anchor: 'side', size: 0.65, text: true, defText: 'HA HA HA !', textLabel: "Texte de l'explosion", draw(ctx, s) { burst(ctx, s.text || 'HA HA HA !', 0.72, '#ffd23f', '#ffffff', '#e8132b'); } },
  masks: { name: 'Masques du théâtre', cat: 'humour', ratio: 0.85, anchor: 'crop', at: [0.82, 0.16], size: 0.3, draw(ctx) {
    const mask = (x, y, a, fill, happy) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-0.22, -0.24); ctx.quadraticCurveTo(0, -0.32, 0.22, -0.24); ctx.bezierCurveTo(0.26, 0.05, 0.16, 0.3, 0, 0.32); ctx.bezierCurveTo(-0.16, 0.3, -0.26, 0.05, -0.22, -0.24); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill(); outline(ctx, 0.018);
      ctx.fillStyle = '#1d1416';
      for (const sg of [-1, 1]) { ctx.beginPath(); if (happy) { ctx.moveTo(sg * 0.15, -0.08); ctx.quadraticCurveTo(sg * 0.09, -0.18, sg * 0.03, -0.08); ctx.quadraticCurveTo(sg * 0.09, -0.12, sg * 0.15, -0.08); } else { ctx.moveTo(sg * 0.15, -0.14); ctx.quadraticCurveTo(sg * 0.09, -0.04, sg * 0.03, -0.12); ctx.quadraticCurveTo(sg * 0.09, -0.08, sg * 0.15, -0.14); } ctx.fill(); }
      ctx.beginPath(); if (happy) { ctx.moveTo(-0.12, 0.08); ctx.quadraticCurveTo(0, 0.26, 0.12, 0.08); ctx.quadraticCurveTo(0, 0.15, -0.12, 0.08); } else { ctx.moveTo(-0.11, 0.2); ctx.quadraticCurveTo(0, 0.04, 0.11, 0.2); ctx.quadraticCurveTo(0, 0.12, -0.11, 0.2); } ctx.fill();
      ctx.restore();
    };
    mask(0.15, 0.08, 0.3, lin(ctx, 0, -0.3, 0, 0.4, [[0, '#dfe7f5'], [1, '#8a9bbf']]), false);
    mask(-0.15, -0.06, -0.25, gold(ctx, -0.4, 0.3), true);
    ctx.beginPath(); ctx.moveTo(-0.38, -0.25); ctx.bezierCurveTo(-0.5, 0.1, -0.2, 0.25, 0.0, 0.3); ctx.bezierCurveTo(0.2, 0.35, 0.45, 0.25, 0.46, 0.4); ctx.lineWidth = 0.03; ctx.strokeStyle = '#e8132b'; ctx.stroke();
  } },
  joke: { name: 'Bulle blague', cat: 'humour', ratio: 0.62, anchor: 'side', size: 0.72, text: true, defText: 'Tu la connais celle-là ?', textLabel: 'Ta blague', draw(ctx, s) { drawBubble(ctx, s.text || 'Tu la connais celle-là ?'); } },
};

// Collier de fleurs (défini à part : réutilise flower et leaf).
THEMED.lei.draw = (ctx) => {
  const cols = ['#ff5c8a', '#ffd23f', '#ff8a3d', '#ffffff', '#c86bfa'];
  const pts = [];
  for (let i = 0; i <= 12; i++) { const t = -1 + i / 6; pts.push([0.42 * t, -0.2 + 0.4 * (1 - t * t)]); }
  pts.forEach(([x, y], i) => { if (i % 2) leaf(ctx, x, y, 0.1, 0.04, i * 1.7, '#3f9a2f'); });
  pts.forEach(([x, y], i) => flower(ctx, x, y, 0.085, cols[i % cols.length], 5, i % 5 === 1 ? '#ff8a3d' : '#ffd23f'));
};

// Chips : ovale ondulé doré, avec rainures et épices.
function chip(ctx, x, y, r, a, seed) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath();
  for (let k = 0; k <= 40; k++) { const t = (k / 40) * TAU, rr = r * (1 + 0.08 * Math.sin(5 * t + seed) + 0.05 * Math.sin(3 * t + seed * 2)); ctx.lineTo(Math.cos(t) * rr, Math.sin(t) * rr * 0.78); }
  ctx.closePath(); ctx.fillStyle = radial(ctx, -r * 0.2, -r * 0.2, r * 1.2, [[0, '#fff0a8'], [0.6, '#f5c451'], [1, '#d9922a']]); ctx.fill(); outline(ctx, r * 0.09, 'rgba(120,70,10,0.85)');
  ctx.lineWidth = r * 0.05; ctx.strokeStyle = 'rgba(190,120,30,0.5)';
  for (const o of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.moveTo(-r * 0.6, o * r * 0.6); ctx.quadraticCurveTo(0, o * r * 0.6 - r * 0.2, r * 0.6, o * r * 0.6); ctx.stroke(); }
  ctx.fillStyle = 'rgba(160,60,20,0.55)';
  for (let k = 0; k < 4; k++) { circle(ctx, Math.cos(seed + k * 2) * r * 0.5, Math.sin(seed * 1.3 + k) * r * 0.35, r * 0.06); ctx.fill(); }
  ctx.restore();
}

// Fleur de lys stylisée, centrée, hauteur h.
function fleurDeLys(ctx, x, y, h, c) {
  ctx.save(); ctx.translate(x, y); ctx.scale(h, h);
  ctx.beginPath();
  ctx.moveTo(0, -0.5); ctx.bezierCurveTo(0.16, -0.32, 0.15, -0.1, 0.05, 0.06); ctx.lineTo(-0.05, 0.06); ctx.bezierCurveTo(-0.15, -0.1, -0.16, -0.32, 0, -0.5); ctx.closePath();
  for (const sg of [-1, 1]) {
    ctx.moveTo(sg * 0.06, 0.06); ctx.bezierCurveTo(sg * 0.12, -0.18, sg * 0.42, -0.26, sg * 0.42, -0.04); ctx.bezierCurveTo(sg * 0.42, 0.08, sg * 0.3, 0.1, sg * 0.28, 0.0);
    ctx.bezierCurveTo(sg * 0.34, 0.02, sg * 0.34, -0.1, sg * 0.24, -0.08); ctx.bezierCurveTo(sg * 0.16, -0.06, sg * 0.12, 0.02, sg * 0.14, 0.08); ctx.closePath();
    ctx.moveTo(sg * 0.04, 0.16); ctx.bezierCurveTo(sg * 0.1, 0.3, sg * 0.24, 0.36, sg * 0.3, 0.3); ctx.bezierCurveTo(sg * 0.22, 0.3, sg * 0.14, 0.24, sg * 0.12, 0.16); ctx.closePath();
  }
  ctx.rect(-0.2, 0.07, 0.4, 0.08);
  ctx.moveTo(0.03, 0.15); ctx.lineTo(0.0, 0.3); ctx.lineTo(-0.03, 0.15); ctx.closePath();
  ctx.fillStyle = c; ctx.fill('nonzero'); outline(ctx, 0.02, 'rgba(90,10,15,0.6)');
  ctx.restore();
}
