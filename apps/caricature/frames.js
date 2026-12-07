// Cadres, affiches et textes humoristiques (dessin sur canvas 2D).

// Position de l'œuvre dans chaque cadre, en fractions de la largeur de l'affiche.
export const FRAMES = {
  gallery: { name: 'Galerie dorée', H: 1.25, art: { x: 0.1, y: 0.1, w: 0.8, h: 1.05 } },
  mat: { name: 'Passe-partout', H: 1.25, art: { x: 0.11, y: 0.11, w: 0.78, h: 0.9 } },
  magazine: { name: 'Magazine', H: 1.3, art: { x: 0, y: 0, w: 1, h: 1.3 } },
  wanted: { name: 'Avis de recherche', H: 1.42, art: { x: 0.13, y: 0.24, w: 0.74, h: 0.8 } },
  polaroid: { name: 'Polaroid', H: 1.2, art: { x: 0.065, y: 0.065, w: 0.87, h: 0.87 } },
  none: { name: 'Sans cadre', H: 1.25, art: { x: 0, y: 0, w: 1, h: 1.25 } },
};
export const artAspect = (f) => FRAMES[f].art.w / FRAMES[f].art.h;

export const FONTS = ['600 20px Fraunces', '800 20px Fraunces', '700 20px Cinzel', 'italic 400 20px "Playfair Display"',
  '700 20px "Playfair Display"', '20px Anton', '20px Rye', '20px "Special Elite"', '600 20px Caveat', '500 20px "DM Sans"'];

// ---------- Textes ----------
const fem = (g) => g === 'f';
function de(t) {
  const s = t.trim(), l = s.toLowerCase();
  if (l.startsWith('le ')) return 'du ' + s.slice(3);
  if (l.startsWith('les ')) return 'des ' + s.slice(4);
  if (l.startsWith('la ') || l.startsWith("l'") || l.startsWith('l’')) return 'de ' + s;
  if (/^[aeiouyhâàéèêîôû]/i.test(s)) return "d'" + s;
  return 'de ' + s;
}
const bare = (t) => t.trim().replace(/^(le |la |les |l'|l’)/i, '');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const TITLES = [
  (n, g) => `${n} ${fem(g) ? 'la' : 'le'} Magnifique`,
  (n, g) => `Sa Majesté ${n} ${fem(g) ? 'Ire' : 'Ier'}`,
  (n) => `${n}, l'Incomparable`,
  (n, g) => `${fem(g) ? 'La' : 'Le'} Légendaire ${n}`,
  (n) => `L'Illustre ${n}`,
  (n, g) => `${n} ${fem(g) ? 'la Fabuleuse' : 'le Fabuleux'}`,
  (n) => `${n}, Trésor National`,
  (n, g) => `${fem(g) ? 'La Grande' : 'Le Grand'} ${n}`,
  (n, g) => `${fem(g) ? 'Sainte' : 'Saint'} ${n}`,
  (n, g) => `${n} ${fem(g) ? 'la Conquérante' : 'le Conquérant'}`,
  (n) => `${n}, l'Inoubliable`,
  (n, g) => `${n} ${fem(g) ? 'la Bienheureuse' : 'le Bienheureux'}`,
];
const TITLES_T = [
  (n, g, t) => `${n}, ${fem(g) ? 'Reine' : 'Roi'} ${de(t)}`,
  (n, g, t) => `${n}, Champion${fem(g) ? 'ne' : ''} ${de(t)}`,
  (n, g, t) => `${n}, Légende vivante ${de(t)}`,
];
const SUBS = [
  (y) => `Huile sur toile, ${y}. Collection privée de la famille.`,
  (y) => `Portrait officiel de la cousinade ${y}`,
  () => 'Toute ressemblance est parfaitement volontaire.',
  (y) => `Œuvre classée trésor de famille, ${y}`,
  () => 'École de la Grosse Tête. Inestimable.',
  () => 'Ne pas nourrir après minuit.',
  (y) => `Prêt exceptionnel de la famille, ${y}`,
  () => 'Original. Aucune copie ne lui arrive à la cheville.',
];
const SUBS_T = [
  (y, g, t) => `Champion${fem(g) ? 'ne' : ''} du monde ${de(t)}, ${y}`,
  (y, g, t) => `Spécialiste incontesté${fem(g) ? 'e' : ''} ${de(t)}`,
  (y, g, t) => `Docteur honoris causa en ${bare(t)}`,
];
const REASONS = ['a fini le gâteau sans prévenir personne', 'excès de charme au repas de famille', 'vol répété de la télécommande',
  'blagues douteuses au dîner de Noël', 'toujours en retard, même à son propre anniversaire', 'triche au Monopoly, encore et toujours',
  'ronflements de niveau international', 'a encore pris la dernière part de pizza', 'chante faux sous la douche, et très fort',
  'abus caractérisé de selfies'];
const REASONS_T = [(t) => `abus caractérisé ${de(t)}`, (t) => `pratique illégale ${de(t)}`];
const REWARDS = ['1 000 bisous', 'Une raclette à volonté', 'Un câlin de mamie', 'Deux crêpes et un bisou', 'La dernière part de gâteau', 'Un an de vaisselle offerte'];
const LINES = [
  (n) => `Exclusif : ${n} brise enfin le silence`,
  () => 'Ses secrets de beauté enfin révélés',
  () => 'Les 10 photos qui ont choqué la famille',
  () => 'Son régime miracle : la raclette',
  () => 'Enquête : où passe la dernière part de gâteau ?',
  (n) => `${n} : « Je n'ai rien fait ! »`,
  () => 'Le look qui affole les cousinades',
];
const LINES_T = [(n, t) => `Spécial ${bare(t)} : l'interview vérité`, (n, t) => `${cap(bare(t))} : ses confidences`];

const pick = (arr, seed) => arr[((seed % arr.length) + arr.length) % arr.length];

export function makeText(kind, d, seed) {
  const n = (d.name || 'Cousin').trim(), g = d.gender, t = (d.trait || '').trim(), y = new Date().getFullYear();
  const withT = t.length > 1;
  if (kind === 'title') { const arr = withT && seed % 3 === 1 ? TITLES_T : TITLES; return pick(arr, seed)(n, g, t); }
  if (kind === 'subtitle') { const arr = withT && seed % 3 === 2 ? SUBS_T : SUBS; return pick(arr, seed)(y, g, t); }
  if (kind === 'reason') return withT && seed % 3 === 0 ? pick(REASONS_T, seed)(t) : pick(REASONS, seed);
  if (kind === 'reward') return pick(REWARDS, seed);
  if (kind === 'lines') {
    const all = LINES.map((f) => f(n)).concat(withT ? LINES_T.map((f) => f(n, t)) : []);
    return [0, 1, 2].map((k) => pick(all, seed + k * 3));
  }
  if (kind === 'mag') return pick(['COUSINS', 'LA COUSINADE', 'GROSSE TÊTE'], seed);
  return '';
}

export function autoTexts(d, seed = Math.floor(Math.random() * 1000)) {
  return { title: makeText('title', d, seed), subtitle: makeText('subtitle', d, seed + 1), reason: makeText('reason', d, seed + 2),
    reward: makeText('reward', d, seed + 3), lines: makeText('lines', d, seed + 4), mag: 'COUSINS' };
}

// ---------- Outils de dessin ----------
function fit(ctx, text, maxW, font, size) {
  let s = size;
  ctx.font = font(s);
  while (s > 6 && ctx.measureText(text).width > maxW) { s *= 0.94; ctx.font = font(s); }
  return s;
}
function wrap(ctx, text, maxW) {
  const words = text.split(/\s+/), lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
function rnd(seed) { let s = seed || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function noiseOverlay(ctx, x, y, w, h, alpha, seed, scale = 2) {
  const c = document.createElement('canvas'), cw = Math.max(8, Math.round(w / scale)), ch = Math.max(8, Math.round(h / scale));
  c.width = cw; c.height = ch;
  const g = c.getContext('2d'), im = g.createImageData(cw, ch), r = rnd(seed);
  for (let i = 0; i < cw * ch; i++) { const v = r() * 255; im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = v; im.data[4 * i + 3] = 255; }
  g.putImageData(im, 0, 0);
  ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(c, x, y, w, h); ctx.restore();
}

// Anneau biseauté : 4 trapèzes, chacun avec un dégradé perpendiculaire à son côté.
function ring(ctx, x, y, w, h, t, stops, light = [1.0, 0.82, 0.55, 0.7]) {
  const sides = [
    [[x, y], [x + w, y], [x + w - t, y + t], [x + t, y + t], [0, y, 0, y + t], light[0]],
    [[x + w, y], [x + w, y + h], [x + w - t, y + h - t], [x + w - t, y + t], [x + w, 0, x + w - t, 0], light[2]],
    [[x + w, y + h], [x, y + h], [x + t, y + h - t], [x + w - t, y + h - t], [0, y + h, 0, y + h - t], light[3]],
    [[x, y + h], [x, y], [x + t, y + t], [x + t, y + h - t], [x, 0, x + t, 0], light[1]],
  ];
  for (const [a, b, c, d, gl, k] of sides) {
    const g = ctx.createLinearGradient(gl[0], gl[1], gl[2], gl[3]);
    stops.forEach(([o, col]) => g.addColorStop(o, shade(col, k)));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.fill();
  }
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// ---------- Cadres ----------
function drawArt(ctx, art, x, y, w, h) { ctx.drawImage(art, x, y, w, h); }

function innerShadow(ctx, x, y, w, h, s, a = 0.55) {
  ctx.save();
  let g = ctx.createLinearGradient(0, y, 0, y + s); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, s);
  g = ctx.createLinearGradient(x, 0, x + s, 0); g.addColorStop(0, `rgba(0,0,0,${a * 0.8})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x, y, s, h);
  g = ctx.createLinearGradient(x + w, 0, x + w - s * 0.6, 0); g.addColorStop(0, `rgba(0,0,0,${a * 0.5})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x + w - s, y, s, h);
  ctx.restore();
}

const GOLD = [[0, '#6d4a12'], [0.18, '#e9c766'], [0.34, '#fff1b8'], [0.5, '#c79a3a'], [0.72, '#8a5f1c'], [0.88, '#e2bb5c'], [1, '#5c3c0c']];
const GOLD2 = [[0, '#f7df8c'], [0.5, '#a87a26'], [1, '#5a3a0b']];

function gallery(ctx, W, H, art, tx) {
  const f = 0.1 * W;
  ctx.fillStyle = '#3a2708'; ctx.fillRect(0, 0, W, H);
  ring(ctx, 0, 0, W, H, f * 0.14, GOLD2);
  ring(ctx, f * 0.14, f * 0.14, W - f * 0.28, H - f * 0.28, f * 0.4, GOLD);
  // Perles
  const b0 = f * 0.54, br = f * 0.055;
  const bead = (cx, cy) => {
    const g = ctx.createRadialGradient(cx - br * 0.3, cy - br * 0.3, br * 0.1, cx, cy, br);
    g.addColorStop(0, '#fff6cc'); g.addColorStop(0.5, '#d7ad4c'); g.addColorStop(1, '#5e3e0e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, br, 0, 7); ctx.fill();
  };
  ctx.fillStyle = '#4a320b'; ctx.fillRect(b0, b0, W - 2 * b0, f * 0.13); ctx.fillRect(b0, H - b0 - f * 0.13, W - 2 * b0, f * 0.13);
  ctx.fillRect(b0, b0, f * 0.13, H - 2 * b0); ctx.fillRect(W - b0 - f * 0.13, b0, f * 0.13, H - 2 * b0);
  const bc = b0 + f * 0.065, step = br * 2.25;
  for (let x = bc; x <= W - bc; x += step) { bead(x, bc); bead(x, H - bc); }
  for (let y = bc + step; y <= H - bc - step; y += step) { bead(bc, y); bead(W - bc, y); }
  ring(ctx, b0 + f * 0.13, b0 + f * 0.13, W - 2 * (b0 + f * 0.13), H - 2 * (b0 + f * 0.13), f - b0 - f * 0.13 - f * 0.06,
    [[0, '#5a3b0d'], [0.6, '#b7883a'], [1, '#f3d887']], [0.75, 0.7, 1.0, 1.05]);
  ring(ctx, f - f * 0.06, f - f * 0.06, W - 2 * f + f * 0.12, H - 2 * f + f * 0.12, f * 0.06, [[0, '#fff0b0'], [1, '#9b6d22']]);
  // Rosaces d'angle
  for (const [cx, cy] of [[f * 0.32, f * 0.32], [W - f * 0.32, f * 0.32], [f * 0.32, H - f * 0.32], [W - f * 0.32, H - f * 0.32]]) {
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, px = cx + Math.cos(a) * f * 0.14, py = cy + Math.sin(a) * f * 0.14;
      const g = ctx.createRadialGradient(px - f * 0.03, py - f * 0.03, 1, px, py, f * 0.09);
      g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#7a5214');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py, f * 0.09, f * 0.05, a, 0, 7); ctx.fill();
    }
    const g = ctx.createRadialGradient(cx - f * 0.04, cy - f * 0.04, 1, cx, cy, f * 0.12);
    g.addColorStop(0, '#fffbe0'); g.addColorStop(0.6, '#d9ac45'); g.addColorStop(1, '#6b470f');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, f * 0.11, 0, 7); ctx.fill();
  }
  noiseOverlay(ctx, 0, 0, W, H, 0.22, 11, 3);
  drawArt(ctx, art, f, f, W - 2 * f, H - 2 * f);
  innerShadow(ctx, f, f, W - 2 * f, H - 2 * f, f * 0.25, 0.5);
  // Plaque gravée
  const pw = W * 0.5, ph = W * 0.085, px = (W - pw) / 2, py = H - f - ph * 0.42;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = W * 0.01; ctx.shadowOffsetY = W * 0.004;
  const pg = ctx.createLinearGradient(0, py, 0, py + ph);
  pg.addColorStop(0, '#f6e3a1'); pg.addColorStop(0.45, '#c9a14d'); pg.addColorStop(1, '#8c6522');
  ctx.fillStyle = pg; roundRect(ctx, px, py, pw, ph, ph * 0.12); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(80,52,10,0.7)'; ctx.lineWidth = Math.max(1, W * 0.0015); roundRect(ctx, px + ph * 0.08, py + ph * 0.08, pw - ph * 0.16, ph - ph * 0.16, ph * 0.08); ctx.stroke();
  for (const sx of [px + ph * 0.2, px + pw - ph * 0.2]) {
    const g = ctx.createRadialGradient(sx - 1, py + ph / 2 - 1, 0.5, sx, py + ph / 2, ph * 0.07);
    g.addColorStop(0, '#fff'); g.addColorStop(1, '#6e4c14'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, py + ph / 2, ph * 0.06, 0, 7); ctx.fill();
  }
  engrave(ctx, tx.title, W / 2, py + ph * 0.45, pw * 0.82, (s) => `700 ${s}px Cinzel, Georgia, serif`, ph * 0.36);
  engrave(ctx, tx.subtitle, W / 2, py + ph * 0.8, pw * 0.82, (s) => `italic 400 ${s}px "Playfair Display", Georgia, serif`, ph * 0.22);
}
function engrave(ctx, text, x, y, maxW, font, size) {
  if (!text) return;
  fit(ctx, text, maxW, font, size);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(255,246,210,0.75)'; ctx.fillText(text, x, y + Math.max(1, size * 0.06));
  ctx.fillStyle = '#3a2606'; ctx.fillText(text, x, y);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function mat(ctx, W, H, art, tx) {
  const fw = 0.028 * W;
  ctx.fillStyle = '#f5f3ee'; ctx.fillRect(0, 0, W, H);
  noiseOverlay(ctx, 0, 0, W, H, 0.12, 5, 2);
  ring(ctx, 0, 0, W, H, fw, [[0, '#2b2522'], [0.5, '#141110'], [1, '#050404']], [1.25, 1.1, 0.8, 0.9]);
  const a = FRAMES.mat.art, x = a.x * W, y = a.y * W, w = a.w * W, h = a.h * W, bv = W * 0.007;
  ring(ctx, x - bv, y - bv, w + 2 * bv, h + 2 * bv, bv, [[0, '#ffffff'], [1, '#e2ddd3']], [0.86, 0.92, 1.02, 1.0]);
  drawArt(ctx, art, x, y, w, h);
  innerShadow(ctx, x, y, w, h, W * 0.012, 0.35);
  ctx.textAlign = 'center'; ctx.fillStyle = '#1d1416';
  const ty = y + h + (H - fw - (y + h)) * 0.45;
  fit(ctx, tx.title, w, (s) => `700 ${s}px "Playfair Display", Georgia, serif`, W * 0.052); ctx.fillText(tx.title, W / 2, ty);
  ctx.fillStyle = '#5b4d50';
  fit(ctx, tx.subtitle, w, (s) => `italic 400 ${s}px "Playfair Display", Georgia, serif`, W * 0.026); ctx.fillText(tx.subtitle, W / 2, ty + W * 0.05);
}

function magazine(ctx, W, H, art, tx, mask) {
  drawArt(ctx, art, 0, 0, W, H);
  let g = ctx.createLinearGradient(0, H * 0.55, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.62)');
  ctx.fillStyle = g; ctx.fillRect(0, H * 0.55, W, H * 0.45);
  g = ctx.createLinearGradient(0, 0, 0, H * 0.25); g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.25);
  const name = (tx.mag || 'COUSINS').toUpperCase();
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  const ms = fit(ctx, name, W * 0.92, (s) => `${s}px Anton, Impact, sans-serif`, W * 0.25);
  ctx.fillStyle = '#e8132b'; ctx.fillText(name, W / 2, W * 0.025);
  // La tête passe devant le titre, comme sur une vraie couverture.
  if (mask) {
    const c = document.createElement('canvas'); c.width = W; c.height = Math.ceil(W * 0.025 + ms * 1.3);
    const cg = c.getContext('2d'); cg.drawImage(art, 0, 0, W, H);
    cg.globalCompositeOperation = 'destination-in'; cg.drawImage(mask, 0, 0, W, H);
    ctx.drawImage(c, 0, 0);
  }
  ctx.font = `500 ${W * 0.022}px "DM Sans", sans-serif`; ctx.fillStyle = '#fff';
  const y = new Date();
  const mois = ['JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE', 'DÉCEMBRE'][y.getMonth()];
  ctx.textAlign = 'left'; ctx.fillText(`N° 1 · ${mois} ${y.getFullYear()}`, W * 0.04, W * 0.03 + ms * 1.02);
  ctx.textAlign = 'right'; ctx.fillText('3,50 €', W * 0.96, W * 0.03 + ms * 1.02);
  // Gros titres
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  const lines = tx.lines || [];
  let ly = H * 0.42;
  lines.forEach((l, i) => {
    ctx.font = `${W * (i === 0 ? 0.05 : 0.038)}px Anton, Impact, sans-serif`;
    const wl = wrap(ctx, l.toUpperCase(), W * 0.36);
    wl.forEach((t) => {
      ctx.lineWidth = W * 0.008; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.strokeText(t, W * 0.04, ly);
      ctx.fillStyle = i === 0 ? '#ffd23f' : '#fff'; ctx.fillText(t, W * 0.04, ly);
      ly += W * (i === 0 ? 0.055 : 0.043);
    });
    ly += W * 0.025;
  });
  // Nom en bas
  const nm = (tx.title || '').toUpperCase();
  fit(ctx, nm, W * 0.72, (s) => `${s}px Anton, Impact, sans-serif`, W * 0.11);
  ctx.lineWidth = W * 0.012; ctx.strokeStyle = '#000'; ctx.strokeText(nm, W * 0.05, H - W * 0.1);
  ctx.fillStyle = '#ffd23f'; ctx.fillText(nm, W * 0.05, H - W * 0.1);
  ctx.font = `italic 400 ${W * 0.03}px "Playfair Display", serif`; ctx.fillStyle = '#fff';
  const sub = wrap(ctx, tx.subtitle || '', W * 0.62);
  sub.slice(0, 2).forEach((t, i) => ctx.fillText(t, W * 0.05, H - W * 0.05 + i * W * 0.035 - (sub.length > 1 ? W * 0.02 : 0)));
  // Pastille
  ctx.save(); ctx.translate(W * 0.82, H * 0.3); ctx.rotate(-0.25);
  ctx.fillStyle = '#e8132b'; ctx.beginPath();
  for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2, rr = W * (k % 2 ? 0.1 : 0.115); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `${W * 0.036}px Anton, Impact, sans-serif`;
  ctx.fillText('EXCLUSIF', 0, W * 0.012); ctx.font = `500 ${W * 0.018}px "DM Sans", sans-serif`; ctx.fillText('photos inédites', 0, W * 0.04);
  ctx.restore();
  // Code-barres
  const bx = W * 0.8, by = H - W * 0.17, bw = W * 0.15, bh = W * 0.09;
  ctx.fillStyle = '#fff'; ctx.fillRect(bx, by, bw, bh); ctx.fillStyle = '#000';
  const r = rnd(42);
  for (let x = bx + bw * 0.08; x < bx + bw * 0.92;) { const t = (r() < 0.5 ? 1 : 2) * W * 0.0018; ctx.fillRect(x, by + bh * 0.1, t, bh * 0.68); x += t + W * 0.0022 * (r() < 0.5 ? 1 : 2); }
}

function sepia(art) {
  const c = document.createElement('canvas'); c.width = art.width; c.height = art.height;
  const g = c.getContext('2d'); g.drawImage(art, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2], v = (l - 128) * 1.15 + 128;
    d[i] = v * 1.07 + 18; d[i + 1] = v * 0.93 + 10; d[i + 2] = v * 0.72;
  }
  g.putImageData(im, 0, 0);
  return c;
}

function wanted(ctx, W, H, art, tx, mask, d) {
  ctx.fillStyle = '#e6cf9c'; ctx.fillRect(0, 0, W, H);
  const r = rnd(7);
  for (let k = 0; k < 14; k++) {
    const x = r() * W, y = r() * H, rr = W * (0.04 + r() * 0.12);
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(150,100,40,0.18)'); g.addColorStop(1, 'rgba(150,100,40,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
  }
  const vg = ctx.createRadialGradient(W / 2, H / 2, W * 0.35, W / 2, H / 2, W * 0.95);
  vg.addColorStop(0, 'rgba(90,50,10,0)'); vg.addColorStop(1, 'rgba(90,50,10,0.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  noiseOverlay(ctx, 0, 0, W, H, 0.35, 3, 2);
  const ink = '#2a1a0c';
  ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  fit(ctx, 'AVIS DE RECHERCHE', W * 0.86, (s) => `${s}px Rye, Georgia, serif`, W * 0.1); ctx.fillText('AVIS DE RECHERCHE', W / 2, W * 0.13);
  ctx.fillRect(W * 0.1, W * 0.16, W * 0.8, W * 0.006);
  fit(ctx, fem(d.gender) ? 'MORTE DE RIRE OU VIVE' : 'MORT DE RIRE OU VIF', W * 0.8, (s) => `${s}px Rye, Georgia, serif`, W * 0.045);
  ctx.fillText(fem(d.gender) ? 'MORTE DE RIRE OU VIVE' : 'MORT DE RIRE OU VIF', W / 2, W * 0.215);
  const a = FRAMES.wanted.art, x = a.x * W, y = a.y * W, w = a.w * W, h = a.h * W;
  ctx.fillStyle = ink; ctx.fillRect(x - W * 0.012, y - W * 0.012, w + W * 0.024, h + W * 0.024);
  ctx.drawImage(sepia(art), x, y, w, h);
  noiseOverlay(ctx, x, y, w, h, 0.25, 9, 2);
  let ty = y + h + W * 0.11;
  fit(ctx, (d.name || 'Cousin').toUpperCase(), W * 0.84, (s) => `${s}px Rye, Georgia, serif`, W * 0.11);
  ctx.fillStyle = ink; ctx.fillText((d.name || 'Cousin').toUpperCase(), W / 2, ty);
  ty += W * 0.065;
  ctx.font = `${W * 0.032}px "Special Elite", "Courier New", monospace`;
  ctx.fillText(`Recherché${fem(d.gender) ? 'e' : ''} pour :`, W / 2, ty);
  ty += W * 0.045;
  ctx.font = `${W * 0.036}px "Special Elite", "Courier New", monospace`;
  wrap(ctx, tx.reason || '', W * 0.8).slice(0, 2).forEach((l) => { ctx.fillText(l, W / 2, ty); ty += W * 0.045; });
  ty = Math.max(ty + W * 0.02, H - W * 0.07);
  fit(ctx, 'RÉCOMPENSE : ' + (tx.reward || ''), W * 0.84, (s) => `${s}px Rye, Georgia, serif`, W * 0.055);
  ctx.fillText('RÉCOMPENSE : ' + (tx.reward || ''), W / 2, ty);
  for (const [nx, ny] of [[W * 0.05, W * 0.05], [W * 0.95, W * 0.05]]) {
    const g = ctx.createRadialGradient(nx - 2, ny - 2, 1, nx, ny, W * 0.015); g.addColorStop(0, '#ddd'); g.addColorStop(1, '#333');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(nx, ny, W * 0.012, 0, 7); ctx.fill();
  }
}

function polaroid(ctx, W, H, art, tx) {
  ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, W, H);
  noiseOverlay(ctx, 0, 0, W, H, 0.1, 4, 2);
  const a = FRAMES.polaroid.art, x = a.x * W, y = a.y * W, w = a.w * W, h = a.h * W;
  drawArt(ctx, art, x, y, w, h);
  innerShadow(ctx, x, y, w, h, W * 0.01, 0.25);
  ctx.fillStyle = '#1f2a6b'; ctx.textAlign = 'center';
  const ty = y + h + (H - y - h) * 0.55;
  fit(ctx, tx.title, W * 0.86, (s) => `600 ${s}px Caveat, "Comic Sans MS", cursive`, W * 0.085);
  ctx.save(); ctx.translate(W / 2, ty); ctx.rotate(-0.02); ctx.fillText(tx.title, 0, 0); ctx.restore();
  ctx.save(); ctx.translate(W / 2, W * 0.02); ctx.rotate(0.04);
  ctx.fillStyle = 'rgba(245,232,180,0.72)'; ctx.fillRect(-W * 0.14, -W * 0.03, W * 0.28, W * 0.075); ctx.restore();
}

// art : canvas de l'œuvre ; mask : canvas du masque de la personne (même taille) ; d : document.
export function drawPoster(ctx, W, H, art, d, mask) {
  const tx = d.texts || {};
  ctx.save();
  switch (d.frame) {
    case 'gallery': gallery(ctx, W, H, art, tx); break;
    case 'mat': mat(ctx, W, H, art, tx); break;
    case 'magazine': magazine(ctx, W, H, art, tx, mask); break;
    case 'wanted': wanted(ctx, W, H, art, tx, mask, d); break;
    case 'polaroid': polaroid(ctx, W, H, art, tx); break;
    default: ctx.drawImage(art, 0, 0, W, H);
  }
  ctx.restore();
}
