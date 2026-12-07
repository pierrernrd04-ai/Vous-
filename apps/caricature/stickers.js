// Accessoires vectoriels, dessinés dans une boîte unité centrée (largeur 1).
const gold = (ctx, y0, y1) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#fff2a8'); g.addColorStop(0.45, '#f2b827'); g.addColorStop(1, '#a5640c'); return g; };
const outline = (ctx, w = 0.025) => { ctx.lineWidth = w; ctx.strokeStyle = 'rgba(40,20,10,0.85)'; ctx.lineJoin = 'round'; ctx.stroke(); };

export const STICKERS = {
  crown: { name: 'Couronne', ratio: 0.62, anchor: 'top', draw(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.46, 0.25); ctx.lineTo(-0.5, -0.2); ctx.lineTo(-0.25, 0.02); ctx.lineTo(0, -0.3); ctx.lineTo(0.25, 0.02); ctx.lineTo(0.5, -0.2); ctx.lineTo(0.46, 0.25); ctx.closePath();
    ctx.fillStyle = gold(ctx, -0.3, 0.25); ctx.fill(); outline(ctx);
    ctx.fillStyle = gold(ctx, 0.17, 0.31); ctx.fillRect(-0.47, 0.17, 0.94, 0.12); ctx.strokeRect(-0.47, 0.17, 0.94, 0.12);
    for (const [x, y, c] of [[-0.5, -0.2, '#e8132b'], [0, -0.3, '#2b6be8'], [0.5, -0.2, '#e8132b'], [-0.22, 0.23, '#1fa34a'], [0, 0.23, '#e8132b'], [0.22, 0.23, '#1fa34a']]) {
      ctx.beginPath(); ctx.arc(x, y, 0.055, 0, 7); ctx.fillStyle = c; ctx.fill(); outline(ctx, 0.015);
      ctx.beginPath(); ctx.arc(x - 0.017, y - 0.017, 0.016, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
    }
  } },
  partyhat: { name: 'Chapeau de fête', ratio: 1.15, anchor: 'top', draw(ctx, s) {
    ctx.beginPath(); ctx.moveTo(0, -0.57); ctx.lineTo(0.42, 0.45); ctx.quadraticCurveTo(0, 0.55, -0.42, 0.45); ctx.closePath();
    ctx.fillStyle = s.color || '#2b6be8'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#ffd23f';
    for (let k = -3; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-0.6, k * 0.22 - 0.3); ctx.lineTo(0.6, k * 0.22 - 0.05); ctx.lineTo(0.6, k * 0.22 + 0.04); ctx.lineTo(-0.6, k * 0.22 - 0.21); ctx.fill(); }
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(0, -0.57); ctx.lineTo(0.42, 0.45); ctx.quadraticCurveTo(0, 0.55, -0.42, 0.45); ctx.closePath(); outline(ctx);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 0.07, -0.57 + Math.sin(a) * 0.07, 0.07, 0.03, a, 0, 7); ctx.fillStyle = '#e8132b'; ctx.fill(); }
  } },
  glasses: { name: 'Lunettes de star', ratio: 0.36, anchor: 'eyes', draw(ctx, s) {
    const lens = (x) => { ctx.beginPath(); ctx.moveTo(x - 0.21, -0.12); ctx.lineTo(x + 0.21, -0.12); ctx.quadraticCurveTo(x + 0.22, 0.17, x, 0.16); ctx.quadraticCurveTo(x - 0.22, 0.17, x - 0.21, -0.12); ctx.closePath(); };
    for (const x of [-0.26, 0.26]) {
      lens(x); const g = ctx.createLinearGradient(0, -0.12, 0, 0.17); g.addColorStop(0, s.color || '#1b1b2e'); g.addColorStop(1, '#55456e'); ctx.fillStyle = g; ctx.fill(); outline(ctx, 0.03);
      ctx.beginPath(); ctx.moveTo(x - 0.12, -0.07); ctx.lineTo(x - 0.03, -0.07); ctx.lineTo(x - 0.1, 0.06); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(-0.06, -0.08); ctx.quadraticCurveTo(0, -0.13, 0.06, -0.08); ctx.lineWidth = 0.04; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.47, -0.1); ctx.lineTo(-0.5, -0.12); ctx.moveTo(0.47, -0.1); ctx.lineTo(0.5, -0.12); ctx.stroke();
  } },
  roundglasses: { name: 'Lunettes rondes', ratio: 0.34, anchor: 'eyes', draw(ctx, s) {
    ctx.lineWidth = 0.045; ctx.strokeStyle = s.color || '#2a1a0c';
    for (const x of [-0.25, 0.25]) { ctx.beginPath(); ctx.arc(x, 0, 0.19, 0, 7); ctx.fillStyle = 'rgba(200,230,255,0.18)'; ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-0.07, -0.02); ctx.quadraticCurveTo(0, -0.08, 0.07, -0.02); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.44, -0.03); ctx.lineTo(-0.5, -0.06); ctx.moveTo(0.44, -0.03); ctx.lineTo(0.5, -0.06); ctx.stroke();
  } },
  mustache: { name: 'Moustache', ratio: 0.3, anchor: 'mustache', draw(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, -0.06);
    ctx.bezierCurveTo(0.12, -0.16, 0.28, -0.12, 0.36, -0.01); ctx.bezierCurveTo(0.42, 0.06, 0.48, 0.02, 0.5, -0.08);
    ctx.bezierCurveTo(0.53, 0.09, 0.4, 0.17, 0.27, 0.11); ctx.bezierCurveTo(0.17, 0.07, 0.08, 0.06, 0, 0.04);
    ctx.bezierCurveTo(-0.08, 0.06, -0.17, 0.07, -0.27, 0.11); ctx.bezierCurveTo(-0.4, 0.17, -0.53, 0.09, -0.5, -0.08);
    ctx.bezierCurveTo(-0.48, 0.02, -0.42, 0.06, -0.36, -0.01); ctx.bezierCurveTo(-0.28, -0.12, -0.12, -0.16, 0, -0.06);
    ctx.closePath(); ctx.fillStyle = s.color || '#2b1a10'; ctx.fill(); outline(ctx, 0.012);
  } },
  bowtie: { name: 'Nœud papillon', ratio: 0.5, anchor: 'neck', draw(ctx, s) {
    ctx.beginPath(); ctx.moveTo(-0.07, -0.06); ctx.lineTo(-0.48, -0.24); ctx.quadraticCurveTo(-0.55, 0, -0.48, 0.24); ctx.lineTo(-0.07, 0.06);
    ctx.lineTo(0.07, 0.06); ctx.lineTo(0.48, 0.24); ctx.quadraticCurveTo(0.55, 0, 0.48, -0.24); ctx.lineTo(0.07, -0.06); ctx.closePath();
    ctx.fillStyle = s.color || '#e8132b'; ctx.fill(); outline(ctx);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [x, y] of [[-0.32, -0.08], [-0.25, 0.1], [0.3, -0.06], [0.36, 0.11], [-0.4, 0.02], [0.22, 0.03]]) { ctx.beginPath(); ctx.arc(x, y, 0.035, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-0.09, -0.1, 0.18, 0.2, 0.04) : ctx.rect(-0.09, -0.1, 0.18, 0.2);
    ctx.fillStyle = s.color || '#e8132b'; ctx.fill(); outline(ctx);
  } },
  halo: { name: 'Auréole', ratio: 0.3, anchor: 'top', draw(ctx) {
    ctx.save(); ctx.shadowColor = 'rgba(255,230,120,0.9)'; ctx.shadowBlur = 30;
    ctx.beginPath(); ctx.ellipse(0, 0, 0.46, 0.12, 0, 0, 7); ctx.lineWidth = 0.075; ctx.strokeStyle = '#ffe36b'; ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, 0, 0.46, 0.12, 0, 0, 7); ctx.lineWidth = 0.025; ctx.strokeStyle = '#fff8cf'; ctx.stroke();
  } },
  hearts: { name: 'Cœurs', ratio: 0.7, anchor: 'top', draw(ctx, s) {
    const heart = (x, y, r, rot) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(r, r);
      ctx.beginPath(); ctx.moveTo(0, 0.35); ctx.bezierCurveTo(-0.6, -0.05, -0.35, -0.6, 0, -0.25); ctx.bezierCurveTo(0.35, -0.6, 0.6, -0.05, 0, 0.35); ctx.closePath();
      ctx.fillStyle = s.color || '#ff3b6b'; ctx.fill(); outline(ctx, 0.04);
      ctx.beginPath(); ctx.ellipse(-0.18, -0.2, 0.08, 0.05, -0.6, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
      ctx.restore();
    };
    heart(-0.3, 0.05, 0.42, -0.3); heart(0.05, -0.18, 0.55, 0.1); heart(0.33, 0.15, 0.36, 0.35);
  } },
  stars: { name: 'Étoiles', ratio: 0.8, anchor: 'top', draw(ctx, s) {
    const star = (x, y, r) => {
      ctx.beginPath();
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.28 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fillStyle = s.color || '#ffd23f'; ctx.fill(); outline(ctx, 0.015);
    };
    star(-0.3, 0.1, 0.2); star(0.12, -0.22, 0.27); star(0.36, 0.22, 0.14); star(-0.05, 0.32, 0.1);
  } },
  bubble: { name: 'Bulle', ratio: 0.62, anchor: 'side', text: true, draw(ctx, s) {
    ctx.beginPath(); ctx.ellipse(0, -0.05, 0.5, 0.25, 0, 0, 7);
    ctx.moveTo(-0.18, 0.15); ctx.lineTo(-0.34, 0.32); ctx.lineTo(-0.05, 0.19);
    ctx.fillStyle = '#fff'; ctx.fill(); outline(ctx, 0.022);
    ctx.beginPath(); ctx.ellipse(0, -0.05, 0.48, 0.23, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    const t = (s.text || 'Coucou la famille !').trim();
    ctx.fillStyle = '#1d1416'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let size = 0.11; ctx.font = `800 ${size}px Fraunces, Georgia, serif`;
    const words = t.split(/\s+/); let lines = [t];
    for (let tries = 0; tries < 12; tries++) {
      lines = []; let cur = '';
      for (const w of words) { const n = cur ? cur + ' ' + w : w; if (ctx.measureText(n).width > 0.78 && cur) { lines.push(cur); cur = w; } else cur = n; }
      if (cur) lines.push(cur);
      if (lines.length * size * 1.1 <= 0.36 && lines.every((l) => ctx.measureText(l).width <= 0.84)) break;
      size *= 0.88; ctx.font = `800 ${size}px Fraunces, Georgia, serif`;
    }
    lines.forEach((l, i) => ctx.fillText(l, 0, -0.05 + (i - (lines.length - 1) / 2) * size * 1.1));
  } },
};

export function drawSticker(ctx, st, W) {
  const def = STICKERS[st.type]; if (!def) return;
  ctx.save();
  ctx.translate(st.x * W, st.y * W); ctx.rotate(st.r || 0);
  const s = st.s * W; ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 0.04 * s; ctx.shadowOffsetY = 0.012 * s;
  def.draw(ctx, st);
  ctx.restore();
}

// Icône d'aperçu pour la palette (canvas 2D).
export function stickerIcon(type, px = 56) {
  const c = document.createElement('canvas'); c.width = c.height = px * 2;
  const g = c.getContext('2d'); g.translate(px, px); g.scale(px * 1.6, px * 1.6);
  STICKERS[type].draw(g, { text: 'Hé !' });
  return c;
}
