// Illustrations animées des bouchées (vue « photo » sur nappe de lin vert) et scènes animées des étapes.
// Tout est dessiné en SVG : aucune image externe. Les animations sont dans style.css (.steam, .twinkle, .flake…).

let seq = 0;
const uid = () => `i${(++seq).toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const r1 = (n) => Math.round(n * 10) / 10;

// Générateur pseudo-aléatoire déterministe : les dessins sont identiques à chaque affichage.
function prng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function defs(u) {
  const rad = (id, stops, cx = '35%', cy = '30%', r = '75%') =>
    `<radialGradient id="${u}-${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
  const lin = (id, stops, x2 = 0, y2 = 1) =>
    `<linearGradient id="${u}-${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  return `<defs>
    ${rad('bg', [[0, '#2B4B3C'], [1, '#13241C']], '50%', '42%', '80%')}
    ${lin('wood', [[0, '#D3A46D'], [0.5, '#C08E57'], [1, '#A87643']], 1, 0.35)}
    ${lin('slate', [[0, '#4B5258'], [1, '#2A2F34']], 1, 1)}
    ${rad('plate', [[0, '#FFFFFF'], [0.78, '#F2F4F2'], [1, '#D9DFDB']], '45%', '40%', '65%')}
    ${rad('gold', [[0, '#FADD97'], [0.55, '#E4A84F'], [1, '#AE6D26']])}
    ${rad('cream', [[0, '#FFFEF6'], [1, '#EDDDB4']])}
    ${rad('caramel', [[0, '#F2A84C'], [1, '#90400E']])}
    ${rad('cocoa', [[0, '#7C503B'], [1, '#331D14']])}
    ${rad('poppy', [[0, '#686F80'], [1, '#252932']])}
    ${rad('berry', [[0, '#FF7083'], [1, '#9C0E27']], '35%', '30%', '70%')}
    ${rad('snow', [[0, '#FFFFFF'], [0.7, '#F0F3F4'], [1, '#C6D0D5']], '38%', '30%', '72%')}
    ${rad('melt', [[0, '#FFF7DA'], [1, '#F2D27E']], '40%', '35%', '70%')}
    ${rad('crust', [[0, '#F3D59C'], [1, '#CF9E55']], '45%', '40%', '70%')}
    ${rad('potato', [[0, '#E9C682'], [1, '#B07D3E']])}
    ${rad('pear', [[0, '#F5D48C'], [1, '#C68733']])}
    ${rad('fig', [[0, '#80305A'], [1, '#3B0E26']])}
    ${rad('brown', [[0, '#DB9C4C'], [1, '#8A4E1C']])}
    ${lin('gingerbread', [[0, '#B36D30'], [1, '#7A4318']], 1, 1)}
    ${lin('foil', [[0, '#E2E6E9'], [0.5, '#B9C0C6'], [1, '#8F979F']], 1, 1)}
    ${lin('soup', [[0, '#A06F47'], [1, '#664024']])}
    ${lin('beet', [[0, '#A2194A'], [1, '#5A0A25']])}
    ${lin('endive', [[0, '#CFE07A'], [0.45, '#EEF3C2'], [1, '#FAFAEE']])}
    ${lin('toast', [[0, '#EDBE74'], [1, '#B47533']])}
    <filter id="${u}-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  </defs>`;
}
const G = (u, id) => `url(#${u}-${id})`;

// ───── Éléments communs ─────
function backdrop(u) {
  let s = `<rect width="400" height="300" fill="${G(u, 'bg')}"/>`;
  for (let y = 4; y < 300; y += 6) s += `<path d="M0 ${y}H400" stroke="#FFFFFF" stroke-opacity=".025"/>`;
  for (let x = 3; x < 400; x += 7) s += `<path d="M${x} 0V300" stroke="#000000" stroke-opacity=".035"/>`;
  return s;
}
const shadow = (u, cx, cy, rx, ry, op = 0.4) => `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="#000" opacity="${op}" filter="url(#${u}-blur)"/>`;

function woodBoard(u) {
  let s = `<rect x="30" y="46" width="352" height="232" rx="18" fill="#000" opacity=".45" filter="url(#${u}-blur)"/>`;
  s += `<rect x="24" y="36" width="352" height="232" rx="18" fill="${G(u, 'wood')}"/>`;
  const rnd = prng(3);
  for (let i = 0; i < 11; i++) {
    const y = 50 + i * 20 + rnd() * 8;
    s += `<path d="M30 ${r1(y)}C120 ${r1(y + rnd() * 10 - 5)} 260 ${r1(y - rnd() * 10 + 5)} 370 ${r1(y + rnd() * 6 - 3)}" stroke="#7E4F22" stroke-opacity=".2" stroke-width="1.3" fill="none"/>`;
  }
  s += `<rect x="25" y="37" width="350" height="230" rx="17" fill="none" stroke="#EAC696" stroke-opacity=".55" stroke-width="1.5"/>`;
  return s;
}
function slateBoard(u) {
  let s = `<rect x="34" y="50" width="344" height="224" rx="10" fill="#000" opacity=".5" filter="url(#${u}-blur)"/>`;
  s += `<rect x="28" y="40" width="344" height="224" rx="10" fill="${G(u, 'slate')}"/>`;
  const rnd = prng(8);
  for (let i = 0; i < 14; i++) {
    const y = 48 + rnd() * 210;
    s += `<path d="M${r1(36 + rnd() * 60)} ${r1(y)}l${r1(80 + rnd() * 160)} ${r1(rnd() * 6 - 3)}" stroke="#FFFFFF" stroke-opacity=".05" stroke-width="1.2"/>`;
  }
  return s;
}
function plate(u, dark = false) {
  let s = shadow(u, 206, 166, 134, 128, 0.5);
  if (dark) {
    s += `<circle cx="200" cy="152" r="132" fill="${G(u, 'slate')}"/><circle cx="200" cy="152" r="128" fill="none" stroke="#FFFFFF" stroke-opacity=".08" stroke-width="2"/>`;
  } else {
    s += `<circle cx="200" cy="152" r="132" fill="${G(u, 'plate')}"/><circle cx="200" cy="152" r="110" fill="none" stroke="#DDE3DF" stroke-width="2"/>`;
  }
  return s;
}
function plank(u, y) {
  return `${shadow(u, 200, y + 30, 186, 10, 0.55)}<rect x="16" y="${y}" width="368" height="32" rx="6" fill="${G(u, 'wood')}"/><rect x="16" y="${y}" width="368" height="8" rx="4" fill="#E2B985"/>`;
}

function dots(rnd, cx, cy, rad, n, colors, size = 1.6) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * rad;
    s += `<circle cx="${r1(cx + Math.cos(a) * d)}" cy="${r1(cy + Math.sin(a) * d)}" r="${r1(size * (0.5 + rnd() * 0.7))}" fill="${colors[i % colors.length]}"/>`;
  }
  return s;
}
function starPath(cx, cy, R, r, rot = 0) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = ((rot - 90 + i * 36) * Math.PI) / 180, rr = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)}`;
  }
  return `${d}Z`;
}
function blob(rnd, cx, cy, r, n = 12, jit = 0.18) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, rr = r * (1 - jit / 2 + rnd() * jit);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  let d = `M${r1((pts[0][0] + pts[n - 1][0]) / 2)} ${r1((pts[0][1] + pts[n - 1][1]) / 2)}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    d += `Q${r1(p[0])} ${r1(p[1])} ${r1((p[0] + q[0]) / 2)} ${r1((p[1] + q[1]) / 2)}`;
  }
  return `${d}Z`;
}
function ring(cx, cy, rOut, rIn, n) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? rIn : rOut;
    d += `${i ? 'L' : 'M'}${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)}`;
  }
  return `${d}Z`;
}
function steam(x, y, n = 3) {
  let s = '<g class="steam">';
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * 12;
    s += `<path style="animation-delay:${(i * 0.9).toFixed(1)}s" d="M${r1(x + dx)} ${y}c-7 -10 7 -18 0 -28c-7 -10 7 -18 0 -28" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  }
  return `${s}</g>`;
}
function sparkles(list) {
  return list
    .map(([x, y, k = 1], i) => `<path class="twinkle" style="animation-delay:${(i * 0.65).toFixed(2)}s" d="M${x} ${y - 7 * k}L${r1(x + 1.6 * k)} ${r1(y - 1.6 * k)}L${x + 7 * k} ${y}L${r1(x + 1.6 * k)} ${r1(y + 1.6 * k)}L${x} ${y + 7 * k}L${r1(x - 1.6 * k)} ${r1(y + 1.6 * k)}L${x - 7 * k} ${y}L${r1(x - 1.6 * k)} ${r1(y - 1.6 * k)}Z" fill="#FFF4CF"/>`)
    .join('');
}
function rosemary(x, y, len, ang) {
  let s = `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang)})"><path d="M0 ${-len / 2}V${len / 2}" stroke="#3B5532" stroke-width="1.6"/>`;
  for (let k = -len / 2 + 2; k < len / 2; k += 4) {
    s += `<ellipse cx="3.6" cy="${k}" rx="1.4" ry="5" transform="rotate(38 3.6 ${k})" fill="#4E7A45"/><ellipse cx="-3.6" cy="${k + 2}" rx="1.4" ry="5" transform="rotate(-38 -3.6 ${k + 2})" fill="#6A985B"/>`;
  }
  return `${s}</g>`;
}
const berry = (u, x, y, r = 3.4) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r}" ry="${r1(r * 1.15)}" fill="${G(u, 'berry')}"/><circle cx="${r1(x - r * 0.35)}" cy="${r1(y - r * 0.4)}" r="${r1(r * 0.3)}" fill="#FFFFFF" opacity=".75"/>`;
const hazel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#9A5F2B"/><ellipse cx="${x - r * 0.25}" cy="${y - r * 0.3}" rx="${r * 0.5}" ry="${r * 0.35}" fill="#D49A5E" opacity=".6"/><path d="M${x - r * 0.7} ${y - r * 0.55}q${r * 0.7} -${r * 0.5} ${r * 1.4} 0" stroke="#5E3714" stroke-width="1.2" fill="none"/>`;
const drop = (x, y, r) => `M${r1(x)} ${r1(y - r * 1.15)}C${r1(x + r)} ${r1(y - r * 0.55)} ${r1(x + r)} ${r1(y + r * 0.85)} ${r1(x)} ${r1(y + r * 0.9)}C${r1(x - r)} ${r1(y + r * 0.85)} ${r1(x - r)} ${r1(y - r * 0.55)} ${r1(x)} ${r1(y - r * 1.15)}Z`;
const hazelHalf = (x, y, r) => `<g transform="rotate(-30 ${r1(x)} ${r1(y)})"><path d="${drop(x, y, r)}" fill="#7E4A20"/><path d="${drop(x, y + r * 0.05, r * 0.72)}" fill="#EFD7A4"/><path d="M${r1(x)} ${r1(y - r * 0.5)}V${r1(y + r * 0.5)}" stroke="#D6B47A" stroke-width="1"/></g>`;
function walnut(x, y, r, rot = 0) {
  return `<g transform="rotate(${rot} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.72}" fill="#A86C36"/><path d="M${x - r * 0.8} ${y}q${r * 0.4} -${r * 0.5} ${r * 0.8} 0t${r * 0.8} 0M${x - r * 0.6} ${y - r * 0.35}q${r * 0.3} ${r * 0.25} ${r * 0.6} 0t${r * 0.6} 0M${x - r * 0.6} ${y + r * 0.35}q${r * 0.3} -${r * 0.25} ${r * 0.6} 0t${r * 0.6} 0" stroke="#6A3F1B" stroke-width="1.2" fill="none"/></g>`;
}
const pista = (rnd, x, y) => `<path d="${blob(rnd, x, y, 2.6, 5, 0.6)}" fill="${rnd() > 0.3 ? '#8DB34B' : '#6E8F3A'}"/>`;

// ───── Les 15 bouchées ─────
const DISHES = {
  etoiles(u) {
    const rnd = prng(11);
    let s = woodBoard(u);
    for (const [x, y, r, rot] of [[118, 118, 46, -12], [254, 104, 44, 14], [192, 202, 50, -4], [308, 198, 40, 22], [94, 222, 35, 8]]) {
      s += `<path d="${starPath(x + 5, y + 8, r, r * 0.5, rot)}" fill="#000" opacity=".38" filter="url(#${u}-blur)"/>`;
      s += `<path d="${starPath(x, y, r, r * 0.5, rot)}" fill="${G(u, 'gold')}" stroke="#A3662A" stroke-width="1.6" stroke-linejoin="round"/>`;
      s += `<path d="${starPath(x, y, r * 0.8, r * 0.4, rot)}" fill="none" stroke="#FFEFC2" stroke-opacity=".5" stroke-width="2" stroke-linejoin="round"/>`;
      s += dots(rnd, x, y, r * 0.42, 10, ['#8B5A2B', '#F7E6A6'], 1.7);
      s += `<g transform="rotate(${rot * 2 + 24} ${x} ${y})"><rect x="${r1(x - r * 0.4)}" y="${r1(y - r * 0.17)}" width="${r1(r * 0.8)}" height="${r1(r * 0.3)}" rx="${r1(r * 0.12)}" fill="#F5DF94"/><rect x="${r1(x - r * 0.3)}" y="${r1(y - r * 0.12)}" width="${r1(r * 0.5)}" height="${r1(r * 0.07)}" rx="2" fill="#FFF7D6" opacity=".85"/></g>`;
      s += hazelHalf(x + r * 0.16, y + r * 0.2, r * 0.16);
    }
    for (const [x, y] of [[338, 86], [354, 116], [58, 150], [250, 252], [150, 256]]) s += hazel(x, y, 8.5);
    s += dots(prng(4), 200, 150, 160, 40, ['#FBF1C8'], 1.1);
    return s + sparkles([[164, 82], [336, 156], [58, 104], [236, 160, 0.8]]);
  },

  gougeres(u) {
    const rnd = prng(5);
    let s = plate(u);
    const cx = 200, cy = 152, n = 12, R = 80;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      s += rosemary(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 34, (a * 180) / Math.PI + (i % 2 ? 18 : -18));
    }
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      s += shadow(u, x + 3, y + 5, 22, 18, 0.35);
      s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="22" fill="${G(u, 'gold')}"/>`;
      s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="22" fill="none" stroke="#9C5E22" stroke-opacity=".45" stroke-width="2"/>`;
      for (let k = 0; k < 6; k++) s += `<path d="${blob(rnd, x - 9 + rnd() * 16, y - 9 + rnd() * 14, 2.6 + rnd() * 1.6, 6, 0.5)}" fill="#F8E7A8" opacity=".95"/>`;
      s += `<ellipse cx="${r1(x - 7)}" cy="${r1(y - 9)}" rx="6" ry="3.5" fill="#FFFFFF" opacity=".28"/>`;
    }
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      s += berry(u, cx + Math.cos(a) * (R + 16), cy + Math.sin(a) * (R + 16), 3.2);
      if (i % 2) s += berry(u, cx + Math.cos(a) * (R - 15), cy + Math.sin(a) * (R - 15), 2.8);
    }
    // nœud rouge en bas de la couronne
    s += `<g transform="translate(200 247)"><ellipse cx="-13" cy="-3" rx="14" ry="7.5" transform="rotate(-22 -13 -3)" fill="#B3263E" stroke="#7A1426" stroke-width="1.5"/><ellipse cx="13" cy="-3" rx="14" ry="7.5" transform="rotate(22 13 -3)" fill="#B3263E" stroke="#7A1426" stroke-width="1.5"/><path d="M-3 2l-12 20 6-1 3 5 6-22M3 2l12 20-6-1-3 5-6-22" fill="#9E1F34"/><circle r="5.5" fill="#C93A52" stroke="#7A1426" stroke-width="1.5"/></g>`;
    s += steam(200, 66) + steam(126, 96, 2) + steam(278, 98, 2);
    return s;
  },

  coupelles(u) {
    const rnd = prng(9);
    let s = slateBoard(u);
    for (const [x, y, r] of [[118, 120, 46], [272, 112, 44], [160, 214, 44], [294, 208, 42]]) {
      s += shadow(u, x + 4, y + 7, r, r * 0.9, 0.5);
      s += `<path d="${blob(rnd, x, y, r, 26, 0.12)}" fill="#E2A44C" stroke="#B9782C" stroke-width="1.2"/>`;
      for (let k = 0; k < 30; k++) {
        const a = rnd() * Math.PI * 2, d = r * (0.6 + rnd() * 0.34);
        s += `<circle cx="${r1(x + Math.cos(a) * d)}" cy="${r1(y + Math.sin(a) * d)}" r="${r1(1.4 + rnd() * 2)}" fill="#5A3712" opacity=".55"/>`;
      }
      s += `<circle cx="${x}" cy="${y}" r="${r1(r * 0.64)}" fill="#C27F31" opacity=".6"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${r1(r * 0.54)}" fill="${G(u, 'cream')}"/>`;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * 360;
        s += `<ellipse cx="${r1(x + r * 0.3)}" cy="${y}" rx="${r1(r * 0.19)}" ry="${r1(r * 0.11)}" transform="rotate(${a} ${x} ${y})" fill="${G(u, 'cream')}" stroke="#E2D1A8" stroke-width="1"/>`;
      }
      s += `<circle cx="${x}" cy="${y}" r="${r1(r * 0.14)}" fill="#FFFDF4" stroke="#E2D1A8"/>`;
      for (const [dx, dy, sz] of [[-7, -5, 9], [5, 3, 8]]) {
        s += `<g transform="rotate(14 ${x + dx} ${y + dy})"><rect x="${x + dx - sz / 2}" y="${y + dy - sz / 2}" width="${sz}" height="${sz}" rx="2" fill="#761C33"/><rect x="${x + dx - sz / 2 + 1}" y="${y + dy - sz / 2 + 1}" width="${sz * 0.5}" height="${sz * 0.35}" rx="1" fill="#B9475F" opacity=".8"/></g>`;
      }
      s += `<path d="M${x - 12} ${y + 11}q9 -9 21 -4" stroke="#F28B22" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    }
    return s + sparkles([[200, 70], [346, 160], [62, 250], [222, 160, 0.7]]);
  },

  papillotes(u) {
    const rnd = prng(14);
    let s = woodBoard(u);
    const end = `<path d="M-36 -13C-44 -10 -46 -4 -50 -3L-71 -21Q-65 -12 -73 -7Q-65 -3 -73 1Q-65 5 -73 9Q-65 14 -71 21L-50 3C-46 4 -44 10 -36 13Z" fill="${G(u, 'gold')}" stroke="#A3662A" stroke-width="1.2" stroke-linejoin="round"/><path d="M-51 -2L-67 -14M-51 0H-70M-51 2L-67 14" stroke="#A8692A" stroke-opacity=".6" stroke-width="1.2"/>`;
    for (const [x, y, a] of [[132, 106, -18], [272, 116, -14], [142, 206, -20], [286, 214, -16]]) {
      s += `<g transform="translate(${x} ${y}) rotate(${a})">${shadow(u, 4, 10, 74, 16, 0.45)}${end}<g transform="scale(-1 1)">${end}</g>`;
      s += `<rect x="-38" y="-17" width="76" height="34" rx="16" fill="${G(u, 'gold')}" stroke="#A3662A" stroke-width="1.4"/>`;
      s += `<path d="M-28 -7H28M-31 3H31M-26 10H24" stroke="#FCE3A6" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/><path d="M-30 -1H30" stroke="#A8692A" stroke-opacity=".35" stroke-width="1.2"/>`;
      s += `<ellipse cx="-6" cy="-9" rx="22" ry="3.6" fill="#FFFFFF" opacity=".3"/></g>`;
    }
    // part de brie truffé sur la planche
    s += `${shadow(u, 92, 252, 42, 12, 0.45)}<path d="M50 252L128 228Q136 246 128 264Z" fill="#F6EED6"/><path d="M128 228Q136 246 128 264" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M54 252L129 246" stroke="#2A2320" stroke-width="4" stroke-linecap="round"/>`;
    s += dots(rnd, 104, 248, 8, 7, ['#2A2320'], 0.9);
    for (const [x, y, r, a] of [[344, 64, 8, 20], [56, 64, 8, -30], [356, 252, 7, 10]]) s += walnut(x, y, r, a);
    return s + steam(130, 82, 2) + steam(288, 190, 2);
  },

  truffes(u) {
    const rnd = prng(21);
    let s = plate(u);
    const pos = [[200, 152]];
    for (let k = 0; k < 6; k++) pos.push([200 + Math.cos((k * Math.PI) / 3) * 72, 152 + Math.sin((k * Math.PI) / 3) * 72]);
    pos.forEach(([x, y], i) => {
      s += shadow(u, x + 2, y + 5, 30, 28, 0.3);
      s += `<path d="${ring(x, y, 31, 27.5, 16)}" fill="#D7AC52" stroke="#A47A2A" stroke-width="1" stroke-linejoin="round"/><circle cx="${r1(x)}" cy="${r1(y)}" r="25.5" fill="#B4882F"/>`;
      const cocoa = i % 2 === 0;
      s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="21" fill="${G(u, cocoa ? 'cocoa' : 'poppy')}"/>`;
      s += cocoa ? dots(rnd, x, y, 18, 26, ['#9A6A50', '#5B3726'], 1.2) : dots(rnd, x, y, 18, 60, ['#1C1F26', '#8D94A4', '#3B404C'], 0.9);
      s += `<ellipse cx="${r1(x - 7)}" cy="${r1(y - 8)}" rx="6" ry="3.4" fill="#FFFFFF" opacity="${cocoa ? 0.12 : 0.2}"/>`;
    });
    for (const [x, y, k] of [[94, 70, 7], [318, 66, 6], [326, 236, 7], [84, 232, 6]]) s += `<path d="${starPath(x, y, k, k * 0.45, 12)}" fill="#E7C15A"/>`;
    return s + sparkles([[200, 44], [336, 150], [64, 154]]);
  },

  cappuccino(u) {
    const rnd = prng(31);
    let s = plank(u, 228);
    for (const x of [112, 200, 288]) {
      s += shadow(u, x, 230, 36, 5, 0.5);
      s += `<path d="M${x - 29} 116L${x - 24} 226H${x + 24}L${x + 29} 116Z" fill="${G(u, 'soup')}"/>`;
      s += `<path d="M${x - 29} 116L${x - 27.4} 150H${x + 27.4}L${x + 29} 116Z" fill="#F8F0DD"/><path d="M${x - 29} 118C${x - 26} 104 ${x + 26} 104 ${x + 29} 118Z" fill="#FFF9EC"/>`;
      s += `<path d="M${x - 27} 150q14 6 27 0t27 0" stroke="#D9C49E" stroke-width="2" fill="none"/>`;
      for (let k = 0; k < 7; k++) s += `<circle cx="${r1(x - 20 + rnd() * 40)}" cy="${r1(112 + rnd() * 30)}" r="${r1(1.5 + rnd() * 2)}" fill="none" stroke="#E2D3B4" stroke-width="1"/>`;
      for (let k = 0; k < 6; k++) s += `<rect x="${r1(x - 16 + rnd() * 32)}" y="${r1(106 + rnd() * 8)}" width="5" height="1.8" rx=".9" transform="rotate(${r1(rnd() * 180)} ${x} 110)" fill="#3F8A3A"/>`;
      s += `<path d="M${x - 31} 102L${x - 25} 228H${x + 25}L${x + 31} 102" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="2" fill="#FFFFFF" fill-opacity=".06" stroke-linejoin="round"/>`;
      s += `<rect x="${x - 25}" y="220" width="50" height="8" rx="2" fill="#FFFFFF" opacity=".18"/><path d="M${x - 22} 112L${x - 18} 214" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>`;
      s += steam(x, 96);
    }
    // champignons sur la planche
    for (const [x, k] of [[46, 1], [356, 0.8]]) {
      s += `<rect x="${x - 6 * k}" y="${228 - 22 * k}" width="${12 * k}" height="${22 * k}" rx="${4 * k}" fill="#EFE6D6"/><path d="M${x - 21 * k} ${228 - 20 * k}a${21 * k} ${15 * k} 0 0 1 ${42 * k} 0Z" fill="#C59C72"/><path d="M${x - 21 * k} ${228 - 20 * k}h${42 * k}" stroke="#8C6A4A" stroke-width="2"/><ellipse cx="${x - 7 * k}" cy="${228 - 29 * k}" rx="${6 * k}" ry="${3 * k}" fill="#FFFFFF" opacity=".25"/>`;
    }
    return s;
  },

  boite(u) {
    const rnd = prng(41);
    let s = woodBoard(u);
    const cx = 200, cy = 150;
    s += shadow(u, cx + 5, cy + 9, 104, 100, 0.5);
    s += `<path d="${blob(rnd, cx, cy, 102, 42, 0.07)}" fill="${G(u, 'foil')}"/>`;
    for (let k = 0; k < 26; k++) {
      const a = rnd() * Math.PI * 2, d = 94 + rnd() * 6;
      s += `<path d="M${r1(cx + Math.cos(a) * d)} ${r1(cy + Math.sin(a) * d)}l${r1(rnd() * 8 - 4)} ${r1(rnd() * 8 - 4)}" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="1.2"/>`;
    }
    s += `<circle cx="${cx}" cy="${cy}" r="93" fill="#E5CB96"/><circle cx="${cx}" cy="${cy}" r="90.5" fill="none" stroke="#C8A469" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="88" fill="none" stroke="#C8A469" stroke-width="1" stroke-opacity=".6"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="85" fill="#9A6A3B"/><circle cx="${cx}" cy="${cy}" r="81" fill="#B88451"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="79" fill="${G(u, 'crust')}"/>`;
    for (let k = 0; k < 11; k++) {
      const y = cy - 66 + k * 13, w = Math.sqrt(Math.max(0, 76 * 76 - (y - cy) ** 2));
      s += `<path d="M${r1(cx - w)} ${y}q${r1(w / 2)} ${r1(rnd() * 8 - 4)} ${r1(w)} 0t${r1(w)} 0" stroke="${k % 2 ? '#C18B46' : '#FBE6B8'}" stroke-opacity=".55" stroke-width="2" fill="none"/>`;
    }
    s += `<path d="${blob(rnd, cx, cy, 40, 14, 0.25)}" fill="${G(u, 'melt')}"/><ellipse cx="${cx - 12}" cy="${cy - 14}" rx="14" ry="5.5" fill="#FFFFFF" opacity=".55"/>`;
    for (let k = 0; k < 6; k++) {
      const a = rnd() * Math.PI * 2, d = rnd() * 24;
      s += `<circle class="bubble" style="animation-delay:${(k * 0.55).toFixed(2)}s" cx="${r1(cx + Math.cos(a) * d)}" cy="${r1(cy + Math.sin(a) * d)}" r="${r1(2.2 + rnd() * 2.4)}" fill="none" stroke="#E7BF62" stroke-width="1.4"/>`;
    }
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.6;
      s += `<ellipse cx="${r1(cx + Math.cos(a) * 58)}" cy="${r1(cy + Math.sin(a) * 58)}" rx="4.5" ry="2.2" transform="rotate(${r1((a * 180) / Math.PI)} ${r1(cx + Math.cos(a) * 58)} ${r1(cy + Math.sin(a) * 58)})" fill="#FFF8E8" stroke="#E6D4AE"/>`;
    }
    for (const [x, y, a] of [[58, 78, 20], [64, 140, -10], [70, 206, 30], [112, 252, 0], [298, 254, -20]]) {
      s += `<path d="M${x} ${y}l-14 -22" stroke="#E7D1A5" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x - 14}" cy="${y - 22}" r="2.6" fill="#B3263E"/>`;
      s += shadow(u, x + 2, y + 5, 15, 11, 0.35) + `<ellipse cx="${x}" cy="${y}" rx="15" ry="12" transform="rotate(${a} ${x} ${y})" fill="${G(u, 'potato')}"/>` + dots(rnd, x, y, 10, 4, ['#8E5E2A'], 1.1);
    }
    for (const [x, y, a] of [[340, 86, 72], [348, 160, 96], [336, 226, 112]]) {
      s += `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 3, y + 5, 30, 8, 0.35)}<rect x="${x - 30}" y="${y - 8}" width="60" height="16" rx="4" fill="${G(u, 'toast')}" stroke="#94591F" stroke-width="2"/>${dots(rnd, x, y, 7, 8, ['#F8DCA0', '#9C6224'], 1.1)}</g>`;
    }
    return s + steam(cx, cy - 20) + steam(cx - 26, cy - 6, 1);
  },

  brick(u) {
    const rnd = prng(51);
    let s = slateBoard(u);
    const tri = 'M0 -40L37 25H-37Z';
    const piece = (x, y, a) =>
      `<g transform="translate(${x} ${y}) rotate(${a})">${shadow(u, 3, 8, 40, 30, 0.45)}<path d="${tri}" fill="#DDA552" stroke="#C88B3A" stroke-width="7" stroke-linejoin="round"/><path d="M-2 -34L31 22H-33Z" fill="#F2CB7C" opacity=".55"/><path d="M-12 8L4 -16M-4 18L16 -6M-24 18L-10 -2" stroke="#FFF2D0" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round"/><path d="M-33 21L0 -36L33 21" stroke="#A86E26" stroke-opacity=".45" stroke-width="1.2" fill="none"/></g>`;
    for (const [x, y, a] of [[108, 112, -12], [292, 106, 18], [112, 218, 186], [292, 214, 166]]) s += piece(x, y, a);
    // le croustillant ouvert, Mont d'Or qui coule
    s += piece(200, 156, 4);
    s += `<path d="M184 178C178 200 194 210 198 196C202 214 222 210 214 186Z" fill="#FFF0C2"/><ellipse cx="198" cy="186" rx="8" ry="3" fill="#FFFFFF" opacity=".55"/>`;
    for (const [x, y] of [[178, 196], [222, 200], [204, 212]]) s += `<rect x="${x - 3}" y="${y - 3}" width="6" height="6" rx="1.4" fill="#F4E3A3" stroke="#D2B66A" stroke-width=".8"/>`;
    for (const [x, y, r, a] of [[60, 64, 8, 10], [346, 62, 8, -20], [348, 252, 7, 30], [56, 252, 7, -10], [236, 222, 6, 5]]) s += walnut(x, y, r, a);
    return s + steam(200, 128) + steam(108, 92, 2) + steam(292, 86, 2);
  },

  painepices(u) {
    const rnd = prng(61);
    let s = woodBoard(u);
    for (const [x, y, a] of [[108, 108, -5], [200, 104, 4], [292, 110, -3], [110, 200, 3], [202, 204, -4], [294, 198, 5]]) {
      s += `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 28}" y="${y - 24}" width="64" height="64" rx="6" fill="#000" opacity=".4" filter="url(#${u}-blur)"/>`;
      s += `<rect x="${x - 32}" y="${y - 32}" width="64" height="64" rx="6" fill="${G(u, 'gingerbread')}" stroke="#5A3010" stroke-width="3"/>`;
      s += dots(rnd, x, y, 26, 10, ['#5E3311', '#C8854A'], 1.2);
      s += `<rect x="${x - 28}" y="${y - 28}" width="56" height="18" rx="4" fill="#FFFFFF" opacity=".07"/></g>`;
      s += `<path d="${blob(rnd, x, y, 19, 10, 0.22)}" fill="${G(u, 'melt')}"/><ellipse cx="${x - 6}" cy="${y - 7}" rx="7" ry="3" fill="#FFFFFF" opacity=".55"/>`;
      s += berry(u, x - 2, y - 2, 4.6) + berry(u, x + 6, y + 3, 4) + (a > 0 ? berry(u, x - 7, y + 6, 3.6) : '');
      for (let k = 0; k < 4; k++) s += pista(rnd, x - 12 + rnd() * 24, y - 12 + rnd() * 24);
    }
    return s + sparkles([[154, 60], [346, 154], [58, 154], [250, 252, 0.8]]);
  },

  tatins(u) {
    const rnd = prng(71);
    let s = plate(u);
    const pos = [[200, 152], [145, 97], [255, 97], [145, 207], [255, 207]];
    for (const [x, y] of pos) {
      s += shadow(u, x + 3, y + 6, 36, 33, 0.38);
      s += `<circle cx="${x}" cy="${y}" r="37" fill="#BE7D36"/><circle cx="${x}" cy="${y}" r="34" fill="${G(u, 'caramel')}"/>`;
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * Math.PI * 2 + rnd(), d = k === 0 ? 0 : 12 + rnd() * 10, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
        s += `<rect x="${r1(px - 6)}" y="${r1(py - 5.5)}" width="12" height="11" rx="3" transform="rotate(${r1(rnd() * 60)} ${r1(px)} ${r1(py)})" fill="${G(u, 'pear')}" stroke="#A3601E" stroke-opacity=".5" stroke-width=".8"/>`;
      }
      s += `<ellipse cx="${x - 10}" cy="${y - 13}" rx="11" ry="4" fill="#FFFFFF" opacity=".3"/>`;
      for (let k = 0; k < 3; k++) {
        const bx = x - 14 + rnd() * 28, by = y - 14 + rnd() * 28;
        s += `<path d="${blob(rnd, bx, by, 6 + rnd() * 3, 7, 0.45)}" fill="#F5F2E9"/>` + dots(rnd, bx, by, 4, 4, ['#4E737A', '#2F4E54'], 1);
      }
      s += walnut(x + 10, y + 12, 4.5, rnd() * 90);
    }
    return s + steam(200, 112) + steam(145, 60, 2);
  },

  endives(u) {
    const rnd = prng(81);
    let s = plate(u, true);
    const leaf = 'M0 0C16 -8 21 -62 0 -104C-21 -62 -16 -8 0 0Z';
    for (let k = 0; k < 8; k++) {
      s += `<g transform="translate(200 152) rotate(${k * 45 + 22.5}) translate(0 -18)">`;
      s += `<path d="${leaf}" fill="${G(u, 'endive')}" stroke="#C7D58A" stroke-width="1"/><path d="M0 -6V-92" stroke="#E2E8C0" stroke-width="1.2"/>`;
      s += `<path d="M0 -28V-80" stroke="#F8F4E8" stroke-width="10" stroke-linecap="round"/>`;
      s += dots(rnd, 0, -54, 4, 5, ['#55777E', '#35545A'], 1);
      s += berry(u, -3, -38, 3.3) + berry(u, 3, -58, 3.1) + berry(u, -2, -74, 2.9);
      s += `<path d="M2 -46l5 -3 2 5-6 2Z" fill="#C27A2C"/><path d="M-5 -66l6 1-1 5-5-2Z" fill="#B66E25"/><path d="M-7 -62L8 -50" stroke="#4D8F3E" stroke-width="1.6" stroke-linecap="round"/></g>`;
    }
    s += `<circle cx="200" cy="152" r="24" fill="#A8142C" stroke="#760C1F" stroke-width="2"/><path d="M182 146q18 6 36 0M186 162q14 -6 28 0" stroke="#F5D9C9" stroke-opacity=".55" stroke-width="1.4" fill="none"/>`;
    for (let k = 0; k < 11; k++) {
      const a = rnd() * Math.PI * 2, d = rnd() * 17;
      s += berry(u, 200 + Math.cos(a) * d, 152 + Math.sin(a) * d, 2.6);
    }
    return s + sparkles([[62, 60], [340, 58], [344, 250]]);
  },

  cheesecakes(u) {
    const rnd = prng(91);
    let s = woodBoard(u);
    for (const [x, y] of [[112, 112], [288, 112], [200, 160], [112, 212], [288, 212]]) {
      s += shadow(u, x + 3, y + 7, 40, 37, 0.4);
      s += `<path d="${ring(x, y, 40, 36.5, 18)}" fill="#F4EFE5" stroke="#D6CDBE" stroke-width="1" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="34.5" fill="#E2D8C6"/>`;
      s += `<circle cx="${x}" cy="${y}" r="32" fill="${G(u, 'cream')}"/>`;
      s += dots(rnd, x, y, 27, 12, ['#5C7D85', '#3B5A61', '#8BA3A8'], 1.4);
      s += `<path d="${blob(rnd, x, y, 11.5, 9, 0.25)}" fill="${G(u, 'fig')}"/>` + dots(rnd, x, y, 8, 7, ['#E9CBA8'], 0.8);
      s += `<ellipse cx="${x - 4}" cy="${y - 5}" rx="4" ry="2" fill="#FFFFFF" opacity=".45"/>` + pista(rnd, x + 9, y - 9) + pista(rnd, x + 12, y - 4);
    }
    return s + sparkles([[200, 70], [350, 160], [52, 160]]);
  },

  bonhommes(u) {
    const rnd = prng(101);
    let s = '';
    for (let k = 0; k < 26; k++) {
      s += `<circle class="flake" style="animation-delay:-${(rnd() * 9).toFixed(2)}s;animation-duration:${(6 + rnd() * 5).toFixed(2)}s" cx="${r1(rnd() * 400)}" cy="-6" r="${r1(1.2 + rnd() * 2.2)}" fill="#FFFFFF" opacity="${r1(0.4 + rnd() * 0.5)}"/>`;
    }
    s += shadow(u, 200, 262, 190, 10, 0.6);
    s += `<path d="M40 226H360L378 256H22Z" fill="#3A4046"/><path d="M22 256H378V268H22Z" fill="#24282C"/>`;
    for (let k = 0; k < 140; k++) s += `<circle cx="${r1(40 + rnd() * 320)}" cy="${r1(229 + rnd() * 25)}" r="${r1(0.8 + rnd() * 1.6)}" fill="#FFFFFF" opacity="${r1(0.6 + rnd() * 0.4)}"/>`;
    const man = (x, k, i) => {
      const yb = 240 - 27 * k, yh = 240 - 70 * k;
      return `<g class="sway" style="animation-delay:${i * 0.8}s;transform-origin:${x}px 240px">
        ${shadow(u, x + 4, 242, 30 * k, 5, 0.5)}
        <path d="M${x} ${r1(yh - 31 * k)}V${r1(yh - 43 * k)}" stroke="#E6D2A6" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="${x}" cy="${r1(yb)}" r="${r1(27 * k)}" fill="${G(u, 'snow')}"/>
        <circle cx="${x}" cy="${r1(yh)}" r="${r1(18 * k)}" fill="${G(u, 'snow')}"/>
        <rect x="${r1(x - 17 * k)}" y="${r1(yh + 12 * k)}" width="${r1(34 * k)}" height="${r1(7 * k)}" rx="${r1(3 * k)}" fill="#3E8E3C"/>
        <rect x="${r1(x + 5 * k)}" y="${r1(yh + 15 * k)}" width="${r1(6 * k)}" height="${r1(17 * k)}" rx="${r1(2.5 * k)}" transform="rotate(12 ${r1(x + 8 * k)} ${r1(yh + 15 * k)})" fill="#357E33"/>
        <circle cx="${r1(x - 6 * k)}" cy="${r1(yh - 3 * k)}" r="${r1(2 * k)}" fill="#1D1B22"/><circle cx="${r1(x + 6 * k)}" cy="${r1(yh - 3 * k)}" r="${r1(2 * k)}" fill="#1D1B22"/>
        <path d="M${x} ${r1(yh + 1 * k)}L${r1(x + 15 * k)} ${r1(yh + 4 * k)}L${x} ${r1(yh + 6 * k)}Z" fill="#F07A1A"/>
        ${[-8, 2, 12].map((dy) => `<circle cx="${x}" cy="${r1(yb + dy * k)}" r="${r1(2.3 * k)}" fill="#1D1B22"/>`).join('')}
        <ellipse cx="${x}" cy="${r1(yh - 16 * k)}" rx="${r1(14 * k)}" ry="${r1(3.6 * k)}" fill="#241C28"/>
        <rect x="${r1(x - 9 * k)}" y="${r1(yh - 31 * k)}" width="${r1(18 * k)}" height="${r1(15 * k)}" rx="${r1(3 * k)}" fill="#2E2433"/>
        <path d="M${r1(x - 5 * k)} ${r1(yh - 28 * k)}v${r1(9 * k)}" stroke="#FFFFFF" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/>
      </g>`;
    };
    s += man(118, 0.92, 0) + man(282, 0.95, 2) + man(200, 1.08, 1);
    return s;
  },

  medaillons(u) {
    const rnd = prng(111);
    let s = plate(u);
    for (const [x, y, a] of [[200, 152, 0], [145, 97, 30], [255, 97, -20], [145, 207, -30], [255, 207, 20]]) {
      s += shadow(u, x + 3, y + 6, 42, 34, 0.32);
      s += `<ellipse cx="${x}" cy="${y}" rx="42" ry="34" transform="rotate(${a} ${x} ${y})" fill="#FBF5DC" stroke="#D9C451" stroke-width="4"/>`;
      s += shadow(u, x + 2, y + 4, 28, 26, 0.35);
      s += `<circle cx="${x}" cy="${y}" r="28" fill="${G(u, 'brown')}"/>` + dots(rnd, x, y, 26, 46, ['#F2C77F', '#6E3A14', '#D9984B'], 1.5);
      s += `<path d="M${x - 24} ${y - 4}Q${x - 10} ${y - 16} ${x} ${y - 3}T${x + 24} ${y - 7}" stroke="#F2A914" stroke-opacity=".9" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M${x - 20} ${y - 8}Q${x - 10} ${y - 15} ${x - 2} ${y - 6}" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="1.2" fill="none"/>`;
      s += `<path d="M${x + 6} ${y - 4}q2 8 0 12q-2 -4 0 -12Z" fill="#F2A914" opacity=".85"/>`;
      for (let k = 0; k < 6; k++) {
        const tx = x - 18 + rnd() * 36, ty = y - 18 + rnd() * 36;
        s += `<ellipse cx="${r1(tx)}" cy="${r1(ty)}" rx="1.3" ry="2.6" transform="rotate(${r1(rnd() * 180)} ${r1(tx)} ${r1(ty)})" fill="#5E8C3A"/>`;
      }
    }
    return s + steam(200, 116) + steam(255, 60, 2);
  },

  verrines(u) {
    const rnd = prng(121);
    let s = plank(u, 228);
    for (const x of [112, 200, 288]) {
      s += shadow(u, x, 230, 34, 5, 0.5);
      s += `<path d="M${x - 27} 180Q${x - 13} 174 ${x} 180T${x + 27} 178V220Q${x + 27} 225 ${x + 22} 225H${x - 22}Q${x - 27} 225 ${x - 27} 220Z" fill="${G(u, 'beet')}"/>`;
      s += `<path d="M${x - 27} 146Q${x - 12} 140 ${x} 146T${x + 27} 144V180Q${x + 13} 174 ${x} 180T${x - 27} 180Z" fill="#FBF9F3"/><path d="M${x - 27} 158Q${x} 162 ${x + 27} 158" stroke="#ECE6D8" stroke-width="1.5" fill="none"/>`;
      for (let k = 0; k < 16; k++) {
        const dx = x - 23 + rnd() * 46, dy = 130 + rnd() * 16;
        s += `<rect x="${r1(dx - 3)}" y="${r1(dy - 3)}" width="6" height="6" rx="1.2" transform="rotate(${r1(rnd() * 45)} ${r1(dx)} ${r1(dy)})" fill="${['#A8D44F', '#C9E77F', '#82B73B'][k % 3]}"/>`;
      }
      s += pista(rnd, x - 6, 128) + pista(rnd, x + 7, 130);
      s += `<path d="M${x - 30} 112V220Q${x - 30} 228 ${x - 22} 228H${x + 22}Q${x + 30} 228 ${x + 30} 220V112" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="2" fill="#FFFFFF" fill-opacity=".06"/>`;
      s += `<path d="M${x - 23} 120V212" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>`;
    }
    s += `${shadow(u, 46, 230, 20, 4, 0.5)}<circle cx="46" cy="210" r="18" fill="#9CCB3E"/><ellipse cx="40" cy="203" rx="6" ry="4" fill="#FFFFFF" opacity=".3"/><path d="M46 193q1 -7 4 -9" stroke="#6B4B2A" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M50 186q9 -5 12 2q-8 4 -12 -2Z" fill="#4E8F3E"/>`;
    return s + sparkles([[150, 84], [250, 80], [352, 150]]);
  },
};

export function dish(name, title = '') {
  const u = uid();
  const body = DISHES[name] ? backdrop(u) + DISHES[name](u) : '';
  return `<svg class="dish" viewBox="0 0 400 300" role="img" aria-label="${title.replace(/"/g, '&quot;')}">${defs(u)}${body}</svg>`;
}

// ───── Scènes animées des étapes (mode pas à pas et vidéos) ─────
// Les contours suivent le thème (.k, .kf) ; les aliments prennent les couleurs de la recette (look).
const snowflake = (cx, cy, r) => {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    const bx = cx + Math.cos(a) * r * 0.6, by = cy + Math.sin(a) * r * 0.6;
    d += `M${cx} ${cy}L${r1(x)} ${r1(y)}`;
    for (const sg of [-1, 1]) d += `M${r1(bx)} ${r1(by)}l${r1(Math.cos(a + sg * 0.8) * r * 0.3)} ${r1(Math.sin(a + sg * 0.8) * r * 0.3)}`;
  }
  return d;
};
const F = (c) => `style="fill:${c}"`;
const CREAM = '#FBF1D6', BERRY = '#C3263F', LEAF = '#4E8F3E';

// Une pièce de la recette, dessinée au trait, centrée en (x, y), rayon s.
function item(shape, x, y, s, L) {
  const d = L.dough, c = L.cheese;
  switch (shape) {
    case 'star': return `<path class="kf" ${F(d)} d="${starPath(x, y, s * 1.15, s * 0.55, 0)}"/><rect class="kf thin" ${F(c)} x="${r1(x - s * 0.4)}" y="${r1(y - s * 0.12)}" width="${r1(s * 0.8)}" height="${r1(s * 0.28)}" rx="2"/>`;
    case 'ball': return `<circle class="kf" ${F(d)} cx="${x}" cy="${y}" r="${s}"/><circle ${F(c)} cx="${r1(x - s * 0.3)}" cy="${r1(y - s * 0.3)}" r="${r1(s * 0.22)}"/><circle ${F(c)} cx="${r1(x + s * 0.25)}" cy="${r1(y - s * 0.15)}" r="${r1(s * 0.16)}"/>`;
    case 'cup': return `<path class="kf" ${F(d)} d="M${x - s} ${y - s * 0.2}Q${x} ${y + s * 1.4} ${x + s} ${y - s * 0.2}Z"/><path class="kf thin" ${F(CREAM)} d="M${r1(x - s * 0.7)} ${r1(y - s * 0.2)}q${r1(s * 0.35)} -${r1(s * 0.9)} ${r1(s * 0.7)} -${r1(s * 0.2)}q${r1(s * 0.35)} -${r1(s * 0.7)} ${r1(s * 0.7)} ${r1(s * 0.2)}Z"/><circle ${F('#7A1F35')} cx="${x}" cy="${r1(y - s * 0.55)}" r="${r1(s * 0.16)}"/>`;
    case 'candy': return `<path class="kf" ${F(d)} d="M${r1(x - s * 0.7)} ${r1(y)}L${r1(x - s * 1.4)} ${r1(y - s * 0.55)}V${r1(y + s * 0.55)}ZM${r1(x + s * 0.7)} ${r1(y)}L${r1(x + s * 1.4)} ${r1(y - s * 0.55)}V${r1(y + s * 0.55)}Z"/><rect class="kf" ${F(d)} x="${r1(x - s * 0.8)}" y="${r1(y - s * 0.45)}" width="${r1(s * 1.6)}" height="${r1(s * 0.9)}" rx="${r1(s * 0.42)}"/>`;
    case 'truffle': return `<path class="kf thin" ${F('#D7AC52')} d="${ring(x, y + s * 0.2, s * 1.15, s * 1.0, 10)}"/><circle class="kf" ${F(d)} cx="${x}" cy="${y}" r="${r1(s * 0.85)}"/>`;
    case 'glass': return `<path class="kf" ${F('#FFFFFF')} fill-opacity=".4" d="M${r1(x - s * 0.7)} ${r1(y - s * 1.2)}L${r1(x - s * 0.55)} ${r1(y + s)}H${r1(x + s * 0.55)}L${r1(x + s * 0.7)} ${r1(y - s * 1.2)}"/><path ${F(d)} d="M${r1(x - s * 0.6)} ${r1(y - s * 0.3)}L${r1(x - s * 0.52)} ${r1(y + s * 0.9)}H${r1(x + s * 0.52)}L${r1(x + s * 0.6)} ${r1(y - s * 0.3)}Z"/><path ${F(c)} d="M${r1(x - s * 0.66)} ${r1(y - s * 0.95)}H${r1(x + s * 0.66)}L${r1(x + s * 0.6)} ${r1(y - s * 0.3)}H${r1(x - s * 0.6)}Z"/>`;
    case 'box': return `<circle class="kf" ${F('#E3C994')} cx="${x}" cy="${y}" r="${s}"/><circle ${F('#9A6A3B')} cx="${x}" cy="${y}" r="${r1(s * 0.84)}"/><circle ${F(c)} cx="${x}" cy="${y}" r="${r1(s * 0.74)}"/><circle ${F('#FFF6D6')} cx="${x}" cy="${y}" r="${r1(s * 0.34)}"/>`;
    case 'tri': return `<path class="kf" ${F(d)} d="M${x} ${r1(y - s * 1.1)}L${r1(x + s)} ${r1(y + s * 0.7)}H${r1(x - s)}Z"/><path class="k thin" d="M${r1(x - s * 0.4)} ${r1(y + s * 0.35)}L${r1(x + s * 0.1)} ${r1(y - s * 0.45)}"/>`;
    case 'square': return `<rect class="kf" ${F(d)} x="${x - s}" y="${y - s}" width="${s * 2}" height="${s * 2}" rx="${r1(s * 0.2)}"/><circle ${F(c)} cx="${x}" cy="${y}" r="${r1(s * 0.55)}"/><circle ${F(BERRY)} cx="${r1(x + s * 0.15)}" cy="${r1(y - s * 0.15)}" r="${r1(s * 0.2)}"/>`;
    case 'round': return `<circle class="kf" ${F(d)} cx="${x}" cy="${y}" r="${s}"/><rect ${F('#F2CF86')} x="${r1(x - s * 0.5)}" y="${r1(y - s * 0.5)}" width="${r1(s * 0.45)}" height="${r1(s * 0.42)}" rx="2"/><rect ${F('#F2CF86')} x="${r1(x + s * 0.05)}" y="${r1(y - s * 0.1)}" width="${r1(s * 0.45)}" height="${r1(s * 0.42)}" rx="2"/><circle ${F(c)} cx="${r1(x - s * 0.1)}" cy="${r1(y + s * 0.4)}" r="${r1(s * 0.22)}"/>`;
    case 'leaf': return `<path class="kf" ${F(d)} d="M${r1(x - s * 1.3)} ${y}C${r1(x - s * 0.6)} ${r1(y - s * 0.9)} ${r1(x + s * 0.6)} ${r1(y - s * 0.9)} ${r1(x + s * 1.3)} ${y}C${r1(x + s * 0.6)} ${r1(y + s * 0.6)} ${r1(x - s * 0.6)} ${r1(y + s * 0.6)} ${r1(x - s * 1.3)} ${y}Z"/><path d="M${r1(x - s * 0.8)} ${y}H${r1(x + s * 0.8)}" stroke="${c}" stroke-width="${r1(s * 0.35)}" stroke-linecap="round"/><circle ${F(BERRY)} cx="${r1(x + s * 0.2)}" cy="${r1(y - s * 0.05)}" r="${r1(s * 0.16)}"/>`;
    case 'cake': return `<path class="kf thin" ${F('#F4EFE5')} d="${ring(x, y, s * 1.12, s * 1.0, 12)}"/><circle class="kf thin" ${F('#FBF4E2')} cx="${x}" cy="${y}" r="${r1(s * 0.86)}"/><circle ${F(c)} cx="${x}" cy="${y}" r="${r1(s * 0.32)}"/>`;
    case 'snow': return `<circle class="kf" ${F('#FFFFFF')} cx="${x}" cy="${r1(y + s * 0.45)}" r="${r1(s * 0.75)}"/><circle class="kf" ${F('#FFFFFF')} cx="${x}" cy="${r1(y - s * 0.6)}" r="${r1(s * 0.5)}"/><path ${F('#F07A1A')} d="M${x} ${r1(y - s * 0.62)}l${r1(s * 0.45)} ${r1(s * 0.08)}l-${r1(s * 0.45)} ${r1(s * 0.1)}Z"/><rect ${F(LEAF)} x="${r1(x - s * 0.5)}" y="${r1(y - s * 0.22)}" width="${r1(s)}" height="${r1(s * 0.18)}" rx="2"/>`;
    case 'disc': return `<ellipse class="kf thin" ${F(c)} cx="${x}" cy="${r1(y + s * 0.15)}" rx="${r1(s * 1.3)}" ry="${r1(s * 1.0)}"/><circle class="kf" ${F(d)} cx="${x}" cy="${y}" r="${r1(s * 0.85)}"/><path d="M${r1(x - s * 0.6)} ${r1(y - s * 0.1)}q${r1(s * 0.3)} -${r1(s * 0.4)} ${r1(s * 0.6)} 0t${r1(s * 0.6)} 0" stroke="#F2A914" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    default: return `<circle class="kf" ${F(d)} cx="${x}" cy="${y}" r="${s}"/>`;
  }
}

const ACTIONS = {
  grate: (L) => `<rect class="kf" x="106" y="12" width="28" height="12" rx="6"/><path class="kf" d="M98 26h44l14 104H84Z"/>
    ${[44, 60, 76, 92, 108].map((y, i) => [0, 1, 2].map((c) => `<ellipse class="k thin" cx="${104 + c * 16 + (i % 2) * 6}" cy="${y}" rx="4" ry="2"/>`).join('')).join('')}
    <g class="a-grate"><rect class="kf" ${F(L.cheese)} x="36" y="54" width="46" height="34" rx="6"/><path class="k thin" d="M44 62h14M50 72h22"/></g>
    ${[96, 108, 120, 132].map((x, i) => `<rect class="a-fall" style="fill:${L.cheese};animation-delay:${i * 0.35}s" x="${x}" y="134" width="3" height="9" rx="1.5"/>`).join('')}`,
  mix: (L) => `<path class="kf" d="M48 76h144a72 58 0 0 1-144 0Z"/><ellipse ${F(L.cheese)} cx="120" cy="77" rx="66" ry="10"/>
    ${[96, 126, 150].map((x, i) => `<circle class="a-hop" style="fill:${L.dough};animation-delay:${i * 0.2}s" cx="${x}" cy="76" r="4"/>`).join('')}
    <ellipse class="k" cx="120" cy="76" rx="72" ry="12"/>
    <g class="a-stir"><path class="k" d="M122 76L150 12"/><ellipse class="kf cg" cx="124" cy="72" rx="10" ry="6" transform="rotate(-24 124 72)"/></g>`,
  whip: () => `<path class="kf" d="M48 80h144a72 56 0 0 1-144 0Z"/><path class="a-pulse" ${F('#FFF8EA')} d="M64 82q9 -20 17 0q9 -26 19 0q9 -18 19 0q9 -24 19 0q9 -16 19 0q8 -20 17 0Z"/><ellipse class="k" cx="120" cy="80" rx="72" ry="12"/>
    <g class="a-whisk"><path class="k" d="M136 6v34"/><path class="k" d="M136 40c-20 14-18 42 0 44c18-2 20-30 0-44M136 40c-9 14-8 40 0 44c8-4 9-30 0-44"/></g>`,
  chill: (L, sh) => `<rect class="kf" x="52" y="8" width="120" height="144" rx="12"/><rect class="cc2" x="60" y="16" width="104" height="128" rx="8"/><path class="k" d="M60 62h104M60 104h104"/>
    ${item(sh, 84, 50, 9, L)}${item(sh, 112, 50, 9, L)}${item(sh, 140, 50, 9, L)}${item(sh, 98, 92, 9, L)}${item(sh, 128, 92, 9, L)}
    <g class="a-spin-slow"><path class="k cv-s" d="${snowflake(186, 116, 24)}"/></g>
    ${[[70, 128], [150, 132], [196, 70]].map(([x, y], i) => `<circle class="cc a-twinkle" style="animation-delay:${i * 0.5}s" cx="${x}" cy="${y}" r="3"/>`).join('')}`,
  roll: (L) => `<ellipse class="kf a-stretch" ${F(L.dough)} fill-opacity=".55" cx="120" cy="118" rx="84" ry="14"/>
    <g class="a-roll"><rect class="kf" ${F('#E8C68A')} x="68" y="78" width="104" height="24" rx="12"/><rect class="kf" x="44" y="85" width="26" height="10" rx="5"/><rect class="kf" x="170" y="85" width="26" height="10" rx="5"/></g>`,
  cut: (L) => `<rect class="kf" ${F('#E8C68A')} x="24" y="110" width="192" height="22" rx="7"/>
    ${[48, 70, 92].map((x, i) => `<rect class="kf" ${F(L.cheese)} x="${x}" y="${96 - (i % 2) * 2}" width="15" height="14" rx="3"/>`).join('')}
    <g class="a-chop"><path class="kf" d="M110 108H200V90Q150 84 116 98Z"/><rect class="kf cv" x="198" y="88" width="34" height="14" rx="5"/></g>`,
  oven: (L, sh) => `<rect class="kf" x="36" y="16" width="168" height="130" rx="14"/><circle class="kf" cx="64" cy="34" r="6"/><circle class="kf" cx="88" cy="34" r="6"/><rect class="kf" x="128" y="28" width="56" height="12" rx="6"/>
    <rect class="cg a-glow" x="56" y="54" width="128" height="76" rx="9"/><rect class="k" x="56" y="54" width="128" height="76" rx="9"/><path class="k" d="M66 116h108"/>
    <g class="a-bake">${item(sh, 88, 100, 11, L)}${item(sh, 120, 100, 11, L)}${item(sh, 152, 100, 11, L)}</g>
    ${[86, 120, 154].map((x, i) => `<path class="k thin a-rise" style="animation-delay:${i * 0.4}s" d="M${x} 82q-4 -6 0 -12t0 -12"/>`).join('')}`,
  boil: (L) => `${[96, 120, 144].map((x, i) => `<path class="k thin a-rise" style="animation-delay:${i * 0.5}s" d="M${x} 44q-5 -8 0 -16t0 -16"/>`).join('')}
    <rect class="kf" x="56" y="58" width="128" height="76" rx="12"/><rect class="kf" x="36" y="68" width="22" height="10" rx="5"/><rect class="kf" x="182" y="68" width="22" height="10" rx="5"/>
    <ellipse ${F(L.liquid || CREAM)} cx="120" cy="66" rx="60" ry="7"/>
    ${[78, 98, 122, 146, 162].map((x, i) => `<circle class="k thin a-bubble" style="animation-delay:${i * 0.33}s" cx="${x}" cy="100" r="4"/>`).join('')}
    ${[100, 120, 140].map((x, i) => `<path class="cr a-flicker" style="animation-delay:${i * 0.2}s" d="M${x} 154q-8 -8 0 -16q8 8 0 16Z"/>`).join('')}`,
  pan: (L, sh) => `<g class="a-shake"><ellipse class="kf" cx="108" cy="98" rx="70" ry="20"/><ellipse ${F(L.dough)} fill-opacity=".45" cx="108" cy="96" rx="56" ry="13"/><rect class="kf cv" x="174" y="92" width="58" height="11" rx="5.5"/>
    ${[80, 108, 136].map((x, i) => `<g class="a-hop" style="animation-delay:${i * 0.18}s">${item(sh === 'leaf' || sh === 'disc' ? sh : 'ball', x, 90, 8, L)}</g>`).join('')}</g>
    ${[88, 108, 128].map((x, i) => `<path class="cr a-flicker" style="animation-delay:${i * 0.2}s" d="M${x} 148q-8 -8 0 -16q8 8 0 16Z"/>`).join('')}`,
  pipe: (L) => `<g class="a-pipe"><path class="kf" ${F(CREAM)} d="M146 10L196 38L118 104Z"/><path class="k" d="M146 10q16 2 50 28"/></g>
    ${[44, 84, 124, 164].map((x, i) => `<g class="a-pop" style="animation-delay:${i * 0.5}s;transform-origin:${x}px 130px"><circle class="kf" ${F(L.cheese === '#5B1D3B' ? CREAM : L.cheese)} cx="${x}" cy="130" r="13"/><path class="k thin" d="M${x - 6} 132q6 -10 12 0q-6 6 -10 -2"/></g>`).join('')}`,
  blend: (L) => `<rect class="kf" x="66" y="40" width="108" height="108" rx="12"/><rect ${F(L.liquid || L.dough)} x="70" y="84" width="100" height="60" rx="8"/>
    <g class="a-spin"><path class="k thin" style="stroke:#FFFFFF" d="M120 114m-22 0a22 10 0 1 0 44 0a14 6 0 1 0 -28 0"/></g>
    <g class="a-buzz"><rect class="kf cv" x="111" y="4" width="18" height="84" rx="7"/><path class="kf" d="M104 88h32l-4 12h-24Z"/></g>`,
  shape: (L, sh) => `<rect class="kf" x="52" y="24" width="136" height="28" rx="14"/><rect class="kf" x="52" y="110" width="136" height="28" rx="14"/>
    <g class="a-roll-s"><g class="a-spin"><circle class="kf" ${F(sh === 'cup' ? L.dough : sh === 'truffle' ? L.dough : L.cheese)} cx="120" cy="81" r="24"/><path class="k thin" d="M104 74q16 10 32 0"/></g></g>`,
  assemble: (L, sh) => `<ellipse class="kf" cx="120" cy="134" rx="86" ry="16"/>${item(sh, 120, 110, 22, L)}
    <g class="a-drop"><circle ${F(BERRY)} cx="120" cy="80" r="7"/><path class="k" d="M112 14L118 70M128 14L122 70"/></g>`,
  serve: (L, sh) => `<ellipse class="kf" cx="120" cy="116" rx="98" ry="28"/><ellipse class="k thin" cx="120" cy="114" rx="76" ry="19"/>
    ${item(sh, 82, 106, 13, L)}${item(sh, 120, 100, 14, L)}${item(sh, 158, 106, 13, L)}
    ${[[48, 48], [120, 30], [192, 52], [30, 112], [210, 114]].map(([x, y], i) => `<path class="cg a-twinkle" style="animation-delay:${i * 0.4}s" d="M${x} ${y - 8}L${x + 2} ${y - 2}L${x + 8} ${y}L${x + 2} ${y + 2}L${x} ${y + 8}L${x - 2} ${y + 2}L${x - 8} ${y}L${x - 2} ${y - 2}Z"/>`).join('')}`,
};

const DEFAULT_LOOK = { shape: 'ball', dough: '#E3A64E', cheese: '#F3DC8C' };
export function action(name, look = DEFAULT_LOOK, liquid) {
  const L = { ...DEFAULT_LOOK, ...look, liquid };
  const fn = ACTIONS[name] || ACTIONS.serve;
  return `<svg class="act" viewBox="0 0 240 160" aria-hidden="true">${fn(L, L.shape)}</svg>`;
}

export const ACTION_LABEL = {
  grate: 'Râper', mix: 'Mélanger', whip: 'Fouetter', chill: 'Au froid', roll: 'Étaler', cut: 'Couper', oven: 'Au four',
  boil: 'Frémir', pan: 'À la poêle', pipe: 'Pocher', blend: 'Mixer', shape: 'Façonner', assemble: 'Monter', serve: 'Servir',
};

// ───── Le plateau complet, vu du dessus (accueil) ─────
export function platter() {
  const u = uid(), rnd = prng(7), cx = 260, cy = 260;
  let s = `<defs>
    <radialGradient id="${u}-w" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#D9AC74"/><stop offset="1" stop-color="#A9773F"/></radialGradient>
    <radialGradient id="${u}-melt" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FFF7DA"/><stop offset="1" stop-color="#F2D27E"/></radialGradient>
    <radialGradient id="${u}-crust" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#F3D59C"/><stop offset="1" stop-color="#CF9E55"/></radialGradient>
    <radialGradient id="${u}-gold" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FADD97"/><stop offset=".55" stop-color="#E4A84F"/><stop offset="1" stop-color="#AE6D26"/></radialGradient>
    <radialGradient id="${u}-cocoa" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#7C503B"/><stop offset="1" stop-color="#331D14"/></radialGradient>
    <radialGradient id="${u}-berry" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#FF7083"/><stop offset="1" stop-color="#9C0E27"/></radialGradient>
    <filter id="${u}-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  </defs>`;
  s += `<ellipse cx="${cx + 8}" cy="${cy + 16}" rx="232" ry="228" fill="#000" opacity=".45" filter="url(#${u}-blur)"/>`;
  let b = `<circle cx="${cx}" cy="${cy}" r="232" fill="url(#${u}-w)"/>`;
  for (let k = 0; k < 9; k++) b += `<circle cx="${cx + rnd() * 6 - 3}" cy="${cy + rnd() * 6 - 3}" r="${r1(30 + k * 23 + rnd() * 6)}" fill="none" stroke="#7E4F22" stroke-opacity=".16" stroke-width="1.4"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="230" fill="none" stroke="#EBC696" stroke-opacity=".6" stroke-width="2"/>`;
  const at = (deg, r) => [cx + Math.cos((deg * Math.PI) / 180) * r, cy + Math.sin((deg * Math.PI) / 180) * r];
  const pop = (i, inner, x, y) => `<g class="pop" style="--i:${i};transform-origin:${r1(x)}px ${r1(y)}px">${inner}</g>`;
  let i = 0;
  // décor : romarin et airelles sur tout le pourtour
  for (let k = 0; k < 10; k++) { const [x, y] = at(k * 36 + 18, 196); b += pop(i++, rosemary(x, y, 30, k * 36 + 108), x, y); }
  for (let k = 0; k < 16; k++) { const [x, y] = at(k * 22.5 + 8, 212 - (k % 2) * 30); b += pop(i++, berry(u, x, y, 4.2).replaceAll(`url(#${u}-berry)`, `url(#${u}-berry)`), x, y); }
  // 1. chèvre (en haut)
  { const [x, y] = at(-90, 150); b += pop(i++, `<g transform="rotate(-8 ${r1(x)} ${r1(y)})"><rect x="${r1(x - 52)}" y="${r1(y - 20)}" width="80" height="40" rx="20" fill="#8E9894"/>${dots(rnd, x - 12, y, 18, 30, ['#6E7874', '#B3BCB8'], 1.3)}<ellipse cx="${r1(x + 28)}" cy="${r1(y)}" rx="13" ry="20" fill="#FBFAF4" stroke="#7E8884" stroke-width="2.5"/><circle cx="${r1(x + 28)}" cy="${r1(y)}" r="2" fill="#D9C27A"/></g>${[0, 1].map((k) => `<circle cx="${r1(x + 58 + k * 6)}" cy="${r1(y + 26 + k * 18)}" r="15" fill="#FBFAF4" stroke="#7E8884" stroke-width="2.5"/>`).join('')}`, x, y); }
  // 2. comté
  { const [x, y] = at(-18, 150); b += pop(i++, `<g transform="rotate(30 ${r1(x)} ${r1(y)})"><path d="M${r1(x - 46)} ${r1(y + 26)}L${r1(x + 40)} ${r1(y - 34)}L${r1(x + 48)} ${r1(y + 22)}Z" fill="#F3DC8C"/><path d="M${r1(x + 40)} ${r1(y - 34)}L${r1(x + 48)} ${r1(y + 22)}" stroke="#B5843A" stroke-width="9" stroke-linecap="round"/>${dots(rnd, x + 12, y + 6, 14, 6, ['#FFF2C2'], 1.6)}</g>${[0, 1, 2].map((k) => `<rect x="${r1(x - 30 + k * 16)}" y="${r1(y + 34)}" width="11" height="30" rx="2" fill="#F3DC8C" stroke="#D9B85E"/>`).join('')}`, x, y); }
  // 3. brie truffé
  { const [x, y] = at(54, 150); b += pop(i++, `<g transform="rotate(130 ${r1(x)} ${r1(y)})"><path d="M${r1(x - 48)} ${r1(y + 10)}L${r1(x + 42)} ${r1(y - 26)}Q${r1(x + 54)} ${r1(y)} ${r1(x + 44)} ${r1(y + 28)}Z" fill="#F6EED6"/><path d="M${r1(x + 42)} ${r1(y - 26)}Q${r1(x + 54)} ${r1(y)} ${r1(x + 44)} ${r1(y + 28)}" stroke="#FFFFFF" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M${r1(x - 44)} ${r1(y + 10)}L${r1(x + 47)} ${r1(y + 1)}" stroke="#2A2320" stroke-width="5" stroke-linecap="round"/>${dots(rnd, x + 10, y + 3, 14, 8, ['#2A2320'], 1)}</g>`, x, y); }
  // 5. roquefort
  { const [x, y] = at(126, 150); b += pop(i++, `<g transform="rotate(200 ${r1(x)} ${r1(y)})"><path d="M${r1(x - 44)} ${r1(y + 24)}L${r1(x + 40)} ${r1(y - 30)}L${r1(x + 46)} ${r1(y + 22)}Z" fill="#F4F2EA" stroke="#E2DDCF" stroke-width="2"/>${dots(rnd, x + 14, y + 6, 18, 18, ['#4E737A', '#2F4E54', '#7E9CA0'], 1.8)}</g>`, x, y); }
  // bouchées : étoiles, truffes, gougères
  { const [x, y] = at(198, 150);
    b += pop(i++, `<path d="${starPath(x - 22, y - 26, 20, 10, 10)}" fill="url(#${u}-gold)" stroke="#A3662A" stroke-width="1.4"/><path d="${starPath(x + 20, y - 18, 18, 9, -14)}" fill="url(#${u}-gold)" stroke="#A3662A" stroke-width="1.4"/>`, x, y - 22);
    b += pop(i++, `<circle cx="${r1(x - 18)}" cy="${r1(y + 14)}" r="13" fill="url(#${u}-cocoa)"/><circle cx="${r1(x + 12)}" cy="${r1(y + 22)}" r="13" fill="url(#${u}-cocoa)"/><circle cx="${r1(x + 34)}" cy="${r1(y + 2)}" r="13" fill="url(#${u}-gold)"/>`, x, y + 14); }
  // 4. Mont d'Or au centre
  b += pop(i++, `<circle cx="${cx}" cy="${cy}" r="78" fill="#E5CB96"/><circle cx="${cx}" cy="${cy}" r="75" fill="none" stroke="#C8A469"/><circle cx="${cx}" cy="${cy}" r="70" fill="#9A6A3B"/><circle cx="${cx}" cy="${cy}" r="66" fill="#B88451"/><circle cx="${cx}" cy="${cy}" r="64" fill="url(#${u}-crust)"/><path d="${blob(rnd, cx, cy, 34, 14, 0.25)}" fill="url(#${u}-melt)"/><ellipse cx="${cx - 10}" cy="${cy - 12}" rx="12" ry="5" fill="#FFFFFF" opacity=".55"/>${[0, 1, 2, 3, 4].map((k) => `<circle class="bubble" style="animation-delay:${k * 0.6}s" cx="${r1(cx - 16 + rnd() * 32)}" cy="${r1(cy - 14 + rnd() * 28)}" r="${r1(2.5 + rnd() * 2)}" fill="none" stroke="#E7BF62" stroke-width="1.4"/>`).join('')}`, cx, cy);
  s += `<g class="platter-spin" style="transform-origin:${cx}px ${cy}px">${b}</g>`;
  s += steam(cx, cy - 30) + steam(cx - 24, cy - 14, 1);
  s += sparkles([[70, 80, 1.3], [450, 96, 1], [470, 420, 1.2], [56, 430, 1], [260, 20, 0.9]]);
  return `<svg class="platter" viewBox="0 0 520 520" role="img" aria-label="Le plateau vu du dessus : chèvre, comté, brie truffé, Roquefort et bouchées autour du Mont d’Or chaud">${s}</svg>`;
}
