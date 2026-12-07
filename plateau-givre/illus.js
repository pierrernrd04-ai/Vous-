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
    ${rad('bg', [[0, '#3B2F25'], [1, '#15110D']], '50%', '42%', '80%')}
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
    ${rad('date', [[0, '#94532E'], [1, '#3A170B']])}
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
    for (const [x, y, a] of [[56, 92, 64], [60, 160, 88], [70, 226, 112]]) {
      s += `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 3, y + 5, 30, 8, 0.35)}<rect x="${x - 30}" y="${y - 8}" width="60" height="16" rx="4" fill="${G(u, 'toast')}" stroke="#94591F" stroke-width="2"/>${dots(rnd, x, y, 7, 8, ['#F8DCA0', '#9C6224'], 1.1)}</g>`;
    }
    for (const [x, y] of [[112, 252], [298, 254], [140, 262]]) s += shadow(u, x + 2, y + 4, 9, 7, 0.35) + `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" rx="3" fill="${G(u, 'toast')}" stroke="#94591F" stroke-width="1.5"/>`;
    for (const [x, y, a] of [[340, 86, 72], [348, 160, 96], [336, 226, 112]]) {
      s += `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 3, y + 5, 30, 8, 0.35)}<rect x="${x - 30}" y="${y - 8}" width="60" height="16" rx="4" fill="${G(u, 'toast')}" stroke="#94591F" stroke-width="2"/>${dots(rnd, x, y, 7, 8, ['#F8DCA0', '#9C6224'], 1.1)}</g>`;
    }
    return s + steam(cx, cy - 20) + steam(cx - 26, cy - 6, 1);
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


  // Brie truffé : pointes sur lamelles de poire rôtie
  pointes(u) {
    const rnd = prng(201);
    let s = slateBoard(u);
    for (const [x, y, a] of [[112, 108, -14], [288, 104, 10], [200, 162, -4], [112, 214, 8], [290, 212, -10]]) {
      s += `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 3, y + 8, 46, 24, 0.45)}`;
      s += `<ellipse cx="${x}" cy="${y + 6}" rx="46" ry="24" fill="#E7B865" stroke="#BDB04A" stroke-width="3"/><ellipse cx="${x}" cy="${y + 6}" rx="38" ry="18" fill="#F1CB7E"/><path d="M${x - 20} ${y + 6}q20 -8 40 0" stroke="#C98B3A" stroke-width="1.6" fill="none" opacity=".6"/>`;
      s += `<path d="M${x - 34} ${y + 2}L${x + 24} ${y + 18}L${x + 24} ${y + 30}L${x - 34} ${y + 9}Z" fill="#EFE3C2"/><path d="M${x - 33} ${y + 6}L${x + 24} ${y + 24}" stroke="#211A17" stroke-width="3.6"/>`;
      s += `<path d="M${x - 34} ${y + 2}L${x + 24} ${y - 16}Q${x + 30} ${y + 1} ${x + 24} ${y + 18}Z" fill="#FAF4E4"/><path d="M${x + 24} ${y - 16}Q${x + 30} ${y + 1} ${x + 24} ${y + 18}V${y + 30}" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      s += dots(rnd, x - 2, y - 1, 9, 4, ['#9A5F2B', '#C98B4A'], 1.6) + dots(rnd, x, y, 10, 3, ['#FFFFFF'], 1) + '</g>';
    }
    return s + sparkles([[200, 64], [350, 160], [52, 160]]);
  },

  // Brie truffé : aumônières de brick
  aumonieres(u) {
    const rnd = prng(202);
    let s = woodBoard(u);
    for (const [x, y] of [[112, 120], [288, 116], [200, 176], [110, 224], [292, 222]]) {
      s += shadow(u, x + 3, y + 22, 30, 10, 0.45);
      s += `<path d="M${x - 24} ${y + 16}Q${x - 30} ${y - 6} ${x - 9} ${y - 12}L${x + 9} ${y - 12}Q${x + 30} ${y - 6} ${x + 24} ${y + 16}Q${x} ${y + 28} ${x - 24} ${y + 16}Z" fill="${G(u, 'gold')}" stroke="#A3662A" stroke-width="1.4"/>`;
      s += `<path d="M${x - 16} ${y + 10}q8 -10 4 -20M${x + 2} ${y + 18}q4 -12 0 -26M${x + 14} ${y + 12}q-4 -10 0 -20" stroke="#FCE3A6" stroke-opacity=".6" stroke-width="1.3" fill="none"/>`;
      for (let k = 0; k < 6; k++) {
        const a = -150 + k * 24, rx = Math.cos((a * Math.PI) / 180), ry = Math.sin((a * Math.PI) / 180);
        s += `<path d="M${x} ${y - 12}L${r1(x + rx * 26 - ry * 6)} ${r1(y - 12 + ry * 22 + rx * 4)}L${r1(x + rx * 30)} ${r1(y - 12 + ry * 26)}L${r1(x + rx * 26 + ry * 6)} ${r1(y - 12 + ry * 22 - rx * 4)}Z" fill="#F2CB7C" stroke="#B9782C" stroke-width="1" stroke-linejoin="round"/>`;
      }
      s += `<rect x="${x - 11}" y="${y - 15}" width="22" height="5" rx="2.5" fill="#3E8E3C"/><path d="M${x + 9} ${y - 13}q10 -2 8 8" stroke="#3E8E3C" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
      s += `<ellipse cx="${x - 8}" cy="${y + 2}" rx="7" ry="4" fill="#FFFFFF" opacity=".25"/>`;
    }
    s += `${shadow(u, 334, 66, 24, 6, 0.4)}<path d="M314 70L352 58Q356 66 352 76Z" fill="#F6EED6"/><path d="M315 71L352 68" stroke="#2A2320" stroke-width="3"/>`;
    return s + steam(200, 150) + steam(112, 96, 2) + steam(288, 92, 2);
  },

  // Brie truffé : nuages fouettés sur chips
  nuages(u) {
    const rnd = prng(203);
    let s = slateBoard(u);
    for (const [x, y] of [[108, 108], [200, 100], [292, 108], [108, 206], [200, 214], [292, 206]]) {
      s += shadow(u, x + 3, y + 7, 34, 30, 0.45);
      s += `<path d="${blob(rnd, x, y, 34, 14, 0.24)}" fill="#E8B957" stroke="#C68E33" stroke-width="1.2"/><path d="${blob(rnd, x - 2, y - 2, 27, 12, 0.2)}" fill="#F2CF78"/>`;
      s += dots(rnd, x, y, 28, 7, ['#C68E33', '#FBE3A0'], 1.6);
      for (let k = 0; k < 8; k++) s += `<ellipse cx="${r1(x + 9)}" cy="${y}" rx="10" ry="6" transform="rotate(${k * 45} ${x} ${y})" fill="#FBF7EC" stroke="#E6DCC6" stroke-width="1"/>`;
      s += `<circle cx="${x}" cy="${y}" r="8" fill="#FFFDF6" stroke="#E6DCC6"/><path d="M${x} ${y - 6}q4 4 0 8" stroke="#E6DCC6" stroke-width="1" fill="none"/>`;
      s += dots(rnd, x, y, 14, 7, ['#231C19'], 0.9);
      s += `<rect x="${x + 4}" y="${y - 14}" width="12" height="2.4" rx="1.2" transform="rotate(-30 ${x + 10} ${y - 13})" fill="#3E8E3C"/>`;
    }
    return s + sparkles([[156, 156], [246, 156], [350, 60]]);
  },

  // Comté : rosettes dans des cuillères
  rosettes(u) {
    const rnd = prng(204);
    let s = woodBoard(u);
    // le bloc de comté entamé
    s += `${shadow(u, 330, 236, 44, 12, 0.45)}<path d="M290 214L360 200L372 234L302 250Z" fill="#F3DC8C"/><path d="M360 200L372 234" stroke="#B5843A" stroke-width="8" stroke-linecap="round"/><path d="M290 214L302 250" stroke="#E9C66B" stroke-width="2"/>`;
    s += `<path d="M262 236q14 -10 26 -2q-10 10 -26 2Z" fill="#F7E6A6" stroke="#D9B85E"/>`;
    const spoon = (x, y, a) => {
      let t = `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 4, y + 6, 40, 22, 0.4)}<rect x="${x + 22}" y="${y - 5}" width="44" height="10" rx="5" fill="#F4F2EE" stroke="#D6D1C8"/><ellipse cx="${x}" cy="${y}" rx="34" ry="24" fill="#FFFFFF" stroke="#D6D1C8" stroke-width="1.5"/><ellipse cx="${x}" cy="${y}" rx="27" ry="18" fill="#F1EFEA"/>`;
      for (let ring = 3; ring >= 1; ring--) {
        const n = 4 + ring * 3;
        for (let k = 0; k < n; k++) t += `<ellipse cx="${r1(x + ring * 5.2)}" cy="${y}" rx="${r1(4 + ring * 1.8)}" ry="${r1(2.8 + ring)}" transform="rotate(${r1((k / n) * 360 + ring * 17)} ${x} ${y})" fill="${['#F7E6A6', '#F3DC8C', '#EBCD70'][ring - 1]}" stroke="#D9B85E" stroke-width=".8"/>`;
      }
      t += `<circle cx="${x}" cy="${y}" r="4.2" fill="#E59A1C"/><circle cx="${x - 1.4}" cy="${y - 1.4}" r="1.4" fill="#FFFFFF" opacity=".7"/>`;
      return t + dots(rnd, x, y, 15, 5, ['#8F5626', '#B87A3E'], 1.6) + '</g>';
    };
    s += spoon(104, 96, -10) + spoon(236, 92, 6) + spoon(98, 196, 4) + spoon(206, 176, -8);
    return s + sparkles([[164, 60], [60, 150], [180, 254, 0.8]]);
  },

  // Comté : fondue en cuillères et petit caquelon
  fondue(u) {
    const rnd = prng(205);
    let s = slateBoard(u);
    s += shadow(u, 132, 156, 76, 70, 0.5) + `<circle cx="128" cy="150" r="72" fill="#A61F33"/><circle cx="128" cy="150" r="64" fill="#7E1426"/><circle cx="128" cy="150" r="58" fill="#F3D27A"/>`;
    s += `<path d="M98 140q20 -18 44 -4t26 22" stroke="#FBE7A8" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M90 168q26 10 52 -2" stroke="#E2B14E" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    s += `<rect x="186" y="144" width="64" height="12" rx="6" fill="#5A1220"/>`;
    for (let k = 0; k < 4; k++) s += `<circle class="bubble" style="animation-delay:${(k * 0.7).toFixed(1)}s" cx="${r1(108 + rnd() * 44)}" cy="${r1(132 + rnd() * 36)}" r="${r1(3 + rnd() * 2)}" fill="none" stroke="#E2B14E" stroke-width="1.4"/>`;
    const sp = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 3, y + 6, 34, 18, 0.4)}<rect x="${x + 18}" y="${y - 5}" width="40" height="10" rx="5" fill="#F4F2EE"/><ellipse cx="${x}" cy="${y}" rx="30" ry="20" fill="#FFFFFF"/><path d="${blob(rnd, x, y, 22, 10, 0.25)}" fill="#F3D27A"/><ellipse cx="${x - 6}" cy="${y - 6}" rx="8" ry="3.5" fill="#FFF6D6" opacity=".8"/><rect x="${x - 7}" y="${y - 9}" width="14" height="14" rx="3" fill="${G(u, 'toast')}" stroke="#94591F" stroke-width="1.4" transform="rotate(12 ${x} ${y - 2})"/></g>`;
    s += sp(286, 86, 4) + sp(300, 160, -6) + sp(282, 232, 8);
    return s + steam(128, 110) + steam(296, 60, 1);
  },

  // Comté : crèmes brûlées, croûte de comté gratiné
  cremes(u) {
    const rnd = prng(206);
    let s = woodBoard(u);
    for (const [x, y] of [[112, 112], [288, 112], [200, 160], [112, 212], [288, 212]]) {
      s += shadow(u, x + 3, y + 7, 38, 35, 0.45);
      s += `<path d="${ring(x, y, 38, 35.5, 24)}" fill="#FFFFFF" stroke="#DDD8CF" stroke-width="1" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="32" fill="#EFEBE4"/>`;
      s += `<circle cx="${x}" cy="${y}" r="29" fill="${G(u, 'caramel')}"/>`;
      s += dots(rnd, x, y, 25, 16, ['#7A3A0C', '#F6D27A', '#B86A1E'], 2);
      for (let k = 0; k < 5; k++) { const bx = x - 18 + rnd() * 36, by = y - 18 + rnd() * 36; s += `<rect x="${r1(bx)}" y="${r1(by)}" width="8" height="2.4" rx="1.2" transform="rotate(${r1(rnd() * 180)} ${r1(bx)} ${r1(by)})" fill="#F8E7A8"/>`; }
      s += `<ellipse cx="${x - 9}" cy="${y - 11}" rx="10" ry="4" fill="#FFFFFF" opacity=".28"/>`;
    }
    s += `<path d="M330 260L372 236" stroke="#C9C4BA" stroke-width="5" stroke-linecap="round"/><ellipse cx="324" cy="263" rx="9" ry="6" fill="#DAD5CC"/>`;
    return s + steam(200, 128, 2) + sparkles([[200, 60], [52, 160]]);
  },

  // Mont d'Or : cuillères de Mont d'Or cru
  cuilleres(u) {
    const rnd = prng(207);
    let s = woodBoard(u);
    const sp = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 4, y + 6, 40, 22, 0.4)}<rect x="${x + 22}" y="${y - 5}" width="44" height="10" rx="5" fill="#F4F2EE" stroke="#D6D1C8"/><ellipse cx="${x}" cy="${y}" rx="34" ry="24" fill="#FFFFFF" stroke="#D6D1C8" stroke-width="1.5"/><path d="M${x - 24} ${y + 4}C${x - 20} ${y - 18} ${x + 4} ${y - 4} ${x + 6} ${y - 14}C${x + 22} ${y - 10} ${x + 26} ${y + 8} ${x + 14} ${y + 14}C${x} ${y + 20} ${x - 20} ${y + 16} ${x - 24} ${y + 4}Z" fill="${G(u, 'melt')}"/><path d="M${x - 14} ${y - 2}q10 -8 18 -4" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".7" fill="none"/>${berry(u, x + 4, y + 2, 4.6)}${dots(rnd, x - 6, y + 6, 10, 6, ['#8A4E1C', '#B36D30'], 1.7)}</g>`;
    s += sp(110, 98, -8) + sp(250, 96, 6) + sp(104, 200, 6) + sp(236, 196, -6);
    s += `${shadow(u, 340, 150, 24, 10, 0.4)}<circle cx="338" cy="146" r="22" fill="#E5CB96"/><circle cx="338" cy="146" r="17" fill="#9A6A3B"/><circle cx="338" cy="146" r="14" fill="${G(u, 'melt')}"/>`;
    for (const [x, y] of [[60, 254], [180, 254], [330, 60]]) s += berry(u, x, y, 4);
    return s + sparkles([[180, 54], [354, 236]]);
  },

  // Mont d'Or : croquettes panées, une ouverte qui coule
  croquettes(u) {
    const rnd = prng(208);
    let s = slateBoard(u);
    const cube = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 3, y + 7, 26, 22, 0.45)}<rect x="${x - 23}" y="${y - 23}" width="46" height="46" rx="11" fill="${G(u, 'brown')}"/>${dots(rnd, x, y, 22, 40, ['#F2C77F', '#7A4218', '#E3A456'], 1.5)}<ellipse cx="${x - 7}" cy="${y - 9}" rx="9" ry="4" fill="#FFFFFF" opacity=".22"/></g>`;
    for (const [x, y, a] of [[96, 100, -8], [176, 92, 10], [96, 192, 6], [178, 204, -12], [256, 120, 4]]) s += cube(x, y, a);
    // la croquette ouverte
    s += `${shadow(u, 262, 212, 30, 14, 0.45)}<path d="M236 196h24v34h-24Z" fill="${G(u, 'brown')}" transform="rotate(-10 248 213)"/><path d="M256 202C282 196 304 210 300 226C296 240 270 236 258 230Z" fill="${G(u, 'melt')}"/><ellipse cx="276" cy="212" rx="9" ry="3.5" fill="#FFFFFF" opacity=".6"/>`;
    s += `${shadow(u, 330, 92, 30, 26, 0.45)}<circle cx="328" cy="88" r="30" fill="#FFFFFF" stroke="#DDD8CF"/><circle cx="328" cy="88" r="23" fill="${G(u, 'berry')}"/><ellipse cx="320" cy="80" rx="8" ry="4" fill="#FFFFFF" opacity=".4"/>`;
    return s + steam(176, 64) + steam(96, 74, 2) + steam(270, 196, 1);
  },

  // Mimolette : éclats, pâte de coing, noix de pécan
  eclats(u) {
    const rnd = prng(209);
    let s = slateBoard(u);
    // la demi-boule entamée
    s += `${shadow(u, 330, 222, 46, 18, 0.5)}<path d="M286 238A46 46 0 0 1 378 238Z" fill="#E8752A"/><path d="M286 238A46 46 0 0 1 378 238" stroke="#A9A39A" stroke-width="7" fill="none"/>${dots(rnd, 332, 222, 22, 10, ['#FFFFFF'], 0.9)}`;
    const shard = (x, y, a) => {
      const pts = []; const n = 6;
      for (let k = 0; k < n; k++) { const ang = (k / n) * Math.PI * 2 + rnd() * 0.5, rr = 20 + rnd() * 10; pts.push([x + Math.cos(ang) * rr, y + Math.sin(ang) * rr * 0.8]); }
      const d = 'M' + pts.map((p2) => `${r1(p2[0])} ${r1(p2[1])}`).join('L') + 'Z';
      return `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 3, y + 7, 26, 18, 0.45)}<path d="${d}" fill="#E8752A" stroke="#C45A14" stroke-width="1.4" stroke-linejoin="round"/><path d="M${r1(pts[0][0])} ${r1(pts[0][1])}L${x} ${y}L${r1(pts[2][0])} ${r1(pts[2][1])}Z" fill="#F59A4E" opacity=".55"/>${dots(rnd, x, y, 14, 6, ['#FFF2E2'], 0.9)}<rect x="${x - 6}" y="${y - 14}" width="12" height="12" rx="2.5" fill="#B9452A" stroke="#8C2E1A" stroke-width="1" transform="rotate(8 ${x} ${y - 8})"/><rect x="${x - 4}" y="${y - 12}" width="5" height="3" rx="1" fill="#FFFFFF" opacity=".35"/><ellipse cx="${x + 6}" cy="${y + 6}" rx="7" ry="4.5" fill="#7B4A26"/><path d="M${x} ${y + 6}h12M${x + 2} ${y + 3.5}q4 2 8 0M${x + 2} ${y + 8.5}q4 -2 8 0" stroke="#4E2C14" stroke-width=".9" fill="none"/></g>`;
    };
    for (const [x, y, a] of [[90, 96, -10], [182, 88, 14], [268, 104, -6], [92, 196, 8], [186, 208, -14]]) s += shard(x, y, a);
    return s + sparkles([[140, 150], [240, 160], [354, 70]]);
  },

  // Mimolette : sucettes croustillantes 100 % fromage
  sucettes(u) {
    const rnd = prng(210);
    let s = woodBoard(u);
    s += `<rect x="60" y="56" width="280" height="196" rx="6" fill="#F7F3EA" transform="rotate(-3 200 154)" opacity=".95"/>`;
    for (const [x, y, a] of [[118, 116, -30], [206, 100, 0], [292, 118, 30], [150, 196, -12], [256, 198, 12]]) {
      const sx = x + Math.sin((a * Math.PI) / 180) * 70, sy = y + Math.cos((a * Math.PI) / 180) * 70;
      s += `<path d="M${x} ${y}L${r1(sx)} ${r1(sy)}" stroke="#D9BC86" stroke-width="5" stroke-linecap="round"/>`;
      s += shadow(u, x + 2, y + 5, 30, 28, 0.25) + `<path d="${blob(rnd, x, y, 30, 18, 0.12)}" fill="#EC7E2C" stroke="#C45A14" stroke-width="1.2"/>`;
      for (let k = 0; k < 22; k++) { const ang = rnd() * Math.PI * 2, d = rnd() * 26; s += `<circle cx="${r1(x + Math.cos(ang) * d)}" cy="${r1(y + Math.sin(ang) * d)}" r="${r1(1 + rnd() * 2)}" fill="${k % 3 ? '#B9480E' : '#FFB36E'}" opacity="${k % 3 ? 0.55 : 0.8}"/>`; }
      s += dots(rnd, x, y, 20, 5, ['#A31F12'], 1);
    }
    return s + sparkles([[60, 252], [350, 60], [200, 156, 0.8]]);
  },

  // Mimolette : grenailles en robe de mimolette fondue
  grenailles(u) {
    const rnd = prng(211);
    let s = woodBoard(u);
    for (const [x, y, a] of [[100, 104, -10], [200, 96, 8], [300, 106, -6], [104, 200, 6], [204, 208, -8], [302, 200, 10]]) {
      s += `<path d="M${x + 8} ${y - 4}l18 -30" stroke="#E7D1A5" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x + 26}" cy="${y - 34}" r="2.6" fill="#E0681B"/>`;
      s += `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 3, y + 7, 34, 26, 0.45)}<ellipse cx="${x}" cy="${y}" rx="34" ry="26" fill="${G(u, 'potato')}"/>${dots(rnd, x, y + 10, 26, 5, ['#8E5E2A'], 1.2)}`;
      s += `<path d="${blob(rnd, x, y - 3, 26, 14, 0.3)}" fill="#E8752A"/><path d="${blob(rnd, x, y - 4, 18, 10, 0.25)}" fill="#F49A4C"/><ellipse cx="${x - 6}" cy="${y - 9}" rx="8" ry="3.5" fill="#FFFFFF" opacity=".45"/>`;
      s += dots(rnd, x, y - 3, 22, 8, ['#A3420C'], 1.6) + '</g>';
    }
    return s + steam(200, 70) + steam(104, 174, 2) + steam(302, 174, 2);
  },

  // Roquefort : cubes et gelée de Coteaux du Layon
  gelee(u) {
    const rnd = prng(212);
    let s = slateBoard(u);
    const cube = (x, y) => {
      let t = shadow(u, x + 4, y + 22, 30, 10, 0.5);
      t += `<path d="M${x - 24} ${y - 8}L${x} ${y - 20}L${x + 24} ${y - 8}L${x} ${y + 4}Z" fill="#F7F5EE"/><path d="M${x - 24} ${y - 8}L${x} ${y + 4}V${y + 30}L${x - 24} ${y + 18}Z" fill="#E6E2D6"/><path d="M${x + 24} ${y - 8}L${x} ${y + 4}V${y + 30}L${x + 24} ${y + 18}Z" fill="#D8D3C5"/>`;
      t += dots(rnd, x, y - 8, 12, 6, ['#4E737A', '#2F4E54'], 1.3) + dots(rnd, x - 12, y + 10, 8, 5, ['#4E737A', '#3B5A61'], 1.2) + dots(rnd, x + 12, y + 10, 8, 5, ['#4E737A', '#3B5A61'], 1.2);
      t += `<path d="M${x - 12} ${y - 14}L${x} ${y - 20}L${x + 12} ${y - 14}L${x} ${y - 8}Z" fill="#E8B33C" opacity=".92"/><path d="M${x - 12} ${y - 14}L${x} ${y - 8}V${y - 2}L${x - 12} ${y - 8}Z" fill="#C98F1F" opacity=".9"/><path d="M${x + 12} ${y - 14}L${x} ${y - 8}V${y - 2}L${x + 12} ${y - 8}Z" fill="#B67F16" opacity=".9"/><path d="M${x - 6} ${y - 15}L${x} ${y - 18}" stroke="#FFFFFF" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>`;
      t += walnut(x + 2, y - 22, 5.5, 20);
      return t;
    };
    for (const [x, y] of [[110, 100], [200, 92], [290, 100], [110, 196], [200, 204], [290, 196]]) s += cube(x, y);
    return s + sparkles([[156, 150], [246, 150], [350, 250]]);
  },

  // Roquefort : tartines de seigle, Roquefort fondu, figue rôtie
  seigle(u) {
    const rnd = prng(213);
    let s = woodBoard(u);
    for (const [x, y, a] of [[108, 106, -4], [200, 102, 5], [292, 108, -3], [110, 202, 3], [202, 206, -5], [294, 200, 4]]) {
      s += `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 28}" y="${y - 24}" width="60" height="58" rx="6" fill="#000" opacity=".4" filter="url(#${u}-blur)"/>`;
      s += `<rect x="${x - 31}" y="${y - 30}" width="62" height="60" rx="6" fill="#6B4A2F" stroke="#3E2817" stroke-width="3"/>` + dots(rnd, x, y, 26, 14, ['#4A3220', '#8C6A4A'], 1.3);
      s += `<path d="${blob(rnd, x, y - 2, 24, 12, 0.3)}" fill="#F4F0E2"/>` + dots(rnd, x, y - 2, 18, 9, ['#4E737A', '#2F4E54'], 1.4) + dots(rnd, x, y - 2, 20, 5, ['#D9A24E'], 2.2);
      s += `<path d="M${x + 2} ${y + 2}L${x + 16} ${y - 12}Q${x + 22} ${y + 2} ${x + 12} ${y + 12}Z" fill="#6E2F45" stroke="#4A1A2C" stroke-width="1"/>` + dots(rnd, x + 12, y + 1, 4, 4, ['#E9B9A0'], 0.8) + '</g>';
    }
    return s + steam(200, 76) + steam(110, 176, 2) + steam(294, 172, 2);
  },

  // ═════ Variantes ═════

  // Brie truffé : mini croque-monsieur, un coupé de profil
  croque(u) {
    const rnd = prng(214);
    let s = woodBoard(u);
    const sq = (x, y, a) => {
      let t = `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 4, y + 8, 34, 32, 0.45)}`;
      t += `<path d="M${x - 30} ${y + 24}q6 14 16 6q8 10 18 2q6 8 12 -4L${x + 30} ${y + 24}Z" fill="#F6EED6"/>`;
      t += `<path d="M${x + 24} ${y - 30}q14 8 8 18q10 6 2 16L${x + 30} ${y + 4}Z" fill="#F6EED6"/>`;
      t += `<rect x="${x - 31}" y="${y - 31}" width="62" height="62" rx="7" fill="${G(u, 'toast')}" stroke="#94591F" stroke-width="2"/>`;
      t += `<rect x="${x - 24}" y="${y - 24}" width="48" height="48" rx="5" fill="#F2C87E" opacity=".55"/>`;
      t += dots(rnd, x, y, 22, 12, ['#B47533', '#FCE1A8'], 1.2);
      t += `<ellipse cx="${x - 8}" cy="${y - 10}" rx="12" ry="5" fill="#FFFFFF" opacity=".25"/>`;
      return t + '</g>';
    };
    s += sq(104, 104, -8) + sq(206, 92, 6) + sq(108, 206, 5) + sq(304, 110, -4);
    const x = 262, y = 214;
    s += `<g transform="rotate(-4 ${x} ${y})">${shadow(u, x + 4, y + 26, 64, 10, 0.5)}`;
    s += `<rect x="${x - 56}" y="${y + 8}" width="112" height="14" rx="4" fill="${G(u, 'toast')}" stroke="#94591F" stroke-width="1.6"/>`;
    s += `<rect x="${x - 60}" y="${y - 6}" width="120" height="15" rx="6" fill="#F6EED6"/><path d="M${x - 58} ${y + 1}H${x + 58}" stroke="#211A17" stroke-width="3"/>`;
    s += `<path d="M${x + 50} ${y + 6}q8 0 8 11q0 8 -5 7q-4 -2 -3 -9Z" fill="#F6EED6"/><path d="M${x - 50} ${y + 6}q-6 2 -5 10q2 5 5 1Z" fill="#F6EED6"/>`;
    s += `<rect x="${x - 56}" y="${y - 22}" width="112" height="16" rx="5" fill="${G(u, 'toast')}" stroke="#94591F" stroke-width="1.6"/>`;
    s += dots(rnd, x, y - 14, 44, 10, ['#B47533', '#FCE1A8'], 1.1) + '</g>';
    return s + steam(206, 64, 2) + steam(262, 186, 2);
  },

  // Brie truffé : papillotes feuilletées, une ouverte
  papillotes(u) {
    let s = woodBoard(u);
    const candy = (x, y, a, open = false) => {
      let t = `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 3, y + 10, 62, 14, 0.45)}`;
      for (const sg of [-1, 1]) {
        const bx = x + sg * 26;
        t += `<path d="M${bx} ${y - 10}L${bx + sg * 26} ${y - 22}L${bx + sg * 30} ${y - 8}L${bx + sg * 32} ${y + 6}L${bx + sg * 26} ${y + 22}L${bx} ${y + 10}Z" fill="#EBC077" stroke="#A3662A" stroke-width="1.3" stroke-linejoin="round"/>`;
        t += `<path d="M${bx + sg * 8} ${y - 8}l${sg * 18} -10M${bx + sg * 9} ${y}l${sg * 22} -1M${bx + sg * 8} ${y + 8}l${sg * 18} 10" stroke="#B9782C" stroke-width="1" opacity=".7"/>`;
      }
      t += `<rect x="${x - 30}" y="${y - 14}" width="60" height="28" rx="13" fill="${G(u, 'gold')}" stroke="#A3662A" stroke-width="1.4"/>`;
      t += `<path d="M${x - 22} ${y - 6}q22 -6 44 0M${x - 24} ${y + 3}q24 -5 48 0" stroke="#FCE3A6" stroke-opacity=".6" stroke-width="1.3" fill="none"/>`;
      if (open) t += `<ellipse cx="${x}" cy="${y + 1}" rx="19" ry="8" fill="#F6EED6"/><path d="M${x - 17} ${y + 1}H${x + 17}" stroke="#211A17" stroke-width="2.5"/><path d="M${x + 10} ${y + 8}q5 8 -1 13" stroke="#F6EED6" stroke-width="5" stroke-linecap="round" fill="none"/>`;
      t += `<ellipse cx="${x - 10}" cy="${y - 7}" rx="10" ry="3" fill="#FFFFFF" opacity=".3"/>`;
      return t + '</g>';
    };
    s += candy(114, 94, -12) + candy(288, 92, 10) + candy(198, 154, -3, true) + candy(110, 218, 8) + candy(292, 214, -8);
    return s + steam(198, 130, 2) + steam(114, 72, 1) + steam(288, 70, 1);
  },

  // Brie truffé : fausses truffes dans leurs caissettes, une coupée
  truffes(u) {
    const rnd = prng(216);
    let s = slateBoard(u);
    const tr = (x, y, cut = false) => {
      let t = shadow(u, x + 3, y + 8, 30, 26, 0.5);
      t += `<path d="${ring(x, y, 31, 27, 22)}" fill="#F3EEE4" stroke="#CFC6B6" stroke-width="1" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="25" fill="#E2D9C8"/>`;
      t += `<path d="${blob(rnd, x, y, 20, 12, 0.22)}" fill="${G(u, 'cocoa')}"/>`;
      if (cut) t += `<circle cx="${x}" cy="${y}" r="15" fill="#F6EED6"/>` + dots(rnd, x, y, 12, 14, ['#231C19'], 0.9) + dots(rnd, x, y, 17, 6, ['#B4823F'], 1.2);
      else t += dots(rnd, x, y, 18, 18, ['#9A6A4E', '#4A2E22', '#B98A66'], 1.3) + `<ellipse cx="${x - 7}" cy="${y - 8}" rx="7" ry="3.5" fill="#FFFFFF" opacity=".15"/>`;
      return t;
    };
    for (const [x, y, c] of [[104, 100], [200, 94], [296, 100], [104, 200], [200, 206, true], [296, 200]]) s += tr(x, y, c);
    s += dots(rnd, 200, 152, 120, 26, ['#5A3A2A'], 0.8);
    return s + sparkles([[152, 150], [248, 150], [354, 60]]);
  },

  // Comté : gougères sur un torchon, une ouverte
  gougeres(u) {
    const rnd = prng(217);
    let s = woodBoard(u);
    s += `<path d="M70 60L330 52L340 250L64 258Z" fill="#F4EFE4" opacity=".95"/><path d="M72 80L332 72M73 236L338 228" stroke="#B9452A" stroke-width="4" opacity=".55"/>`;
    const chou = (x, y, r, open = false) => {
      let t = shadow(u, x + 3, y + 8, r + 2, r * 0.75, 0.45);
      t += `<path d="${blob(rnd, x, y, r, 14, 0.14)}" fill="${G(u, 'gold')}" stroke="#A3662A" stroke-width="1.2"/>`;
      if (open) t += `<ellipse cx="${x}" cy="${y - 2}" rx="${r1(r * 0.62)}" ry="${r1(r * 0.48)}" fill="#F7E2A6"/><path d="${blob(rnd, x, y, r * 0.4, 10, 0.3)}" fill="${G(u, 'melt')}"/>`;
      else {
        t += `<path d="M${r1(x - r * 0.5)} ${r1(y - r * 0.3)}q${r1(r * 0.3)} ${r1(r * 0.25)} ${r1(r * 0.6)} -${r1(r * 0.1)}M${r1(x - r * 0.1)} ${r1(y + r * 0.2)}q${r1(r * 0.3)} -${r1(r * 0.3)} ${r1(r * 0.55)} 0" stroke="#8C4F1C" stroke-width="1.4" fill="none" opacity=".6"/>`;
        t += dots(rnd, x, y - r * 0.2, r * 0.55, 6, ['#F8E7A8', '#C67A2A'], 1.8);
        t += `<ellipse cx="${r1(x - r * 0.35)}" cy="${r1(y - r * 0.4)}" rx="${r1(r * 0.32)}" ry="${r1(r * 0.16)}" fill="#FFFFFF" opacity=".3"/>`;
      }
      return t;
    };
    for (const [x, y, r, o] of [[120, 106, 28], [196, 96, 30], [276, 108, 28], [150, 172, 30], [236, 178, 30, true], [112, 222, 26], [300, 216, 27]]) s += chou(x, y, r, o);
    return s + steam(196, 70) + steam(236, 152, 2);
  },

  // Comté : étoiles sablées et copeaux de comté
  etoiles(u) {
    const rnd = prng(218);
    let s = slateBoard(u);
    const st = (x, y, rot, k) => {
      let t = `<path d="${starPath(x + 3, y + 7, 38 * k, 19 * k, rot)}" fill="#000" opacity=".45" filter="url(#${u}-blur)"/>`;
      t += `<path d="${starPath(x, y, 38 * k, 19 * k, rot)}" fill="${G(u, 'crust')}" stroke="#B5843A" stroke-width="1.6" stroke-linejoin="round"/>`;
      t += `<path d="${starPath(x, y, 30 * k, 15 * k, rot)}" fill="#F2D597" opacity=".6"/>` + dots(rnd, x, y, 16 * k, 8, ['#C98F22', '#FFF2C2'], 1.2);
      t += `<path d="M${r1(x - 14 * k)} ${y + 2}C${r1(x - 10 * k)} ${r1(y - 14 * k)} ${r1(x + 12 * k)} ${r1(y - 12 * k)} ${r1(x + 14 * k)} ${y}C${r1(x + 6 * k)} ${r1(y - 4 * k)} ${r1(x - 6 * k)} ${r1(y - 4 * k)} ${r1(x - 14 * k)} ${y + 2}Z" fill="#F7E6A6" stroke="#D9B85E" stroke-width="1"/>`;
      return t + `<path d="M${r1(x - 8 * k)} ${r1(y - 4 * k)}q8 -6 16 -2" stroke="#FFFFFF" stroke-width="1.6" opacity=".7" fill="none"/>`;
    };
    for (const [x, y, r, k] of [[104, 96, -6, 1], [204, 90, 12, 0.92], [300, 104, 4, 1], [110, 206, 18, 0.95], [208, 206, -10, 1.05], [302, 208, 8, 0.9]]) s += st(x, y, r, k);
    return s + sparkles([[156, 150], [256, 152], [54, 152], [354, 58]]);
  },

  // Comté : coupelles de comté en dentelle, crème de comté et poire
  coupelles(u) {
    const rnd = prng(219);
    let s = woodBoard(u);
    const cup = (x, y) => {
      let t = shadow(u, x + 3, y + 8, 38, 34, 0.45);
      t += `<path d="${blob(rnd, x, y, 38, 18, 0.2)}" fill="#E5A946" stroke="#B5762A" stroke-width="1.2"/><path d="${blob(rnd, x, y, 31, 16, 0.15)}" fill="#F0C46A"/>`;
      for (let k = 0; k < 14; k++) { const a = rnd() * Math.PI * 2, d = 24 + rnd() * 10; t += `<circle cx="${r1(x + Math.cos(a) * d)}" cy="${r1(y + Math.sin(a) * d)}" r="${r1(1.2 + rnd() * 1.6)}" fill="#9A5A1C" opacity=".55"/>`; }
      t += `<circle cx="${x}" cy="${y}" r="20" fill="#FFF6DA" stroke="#E9D59E" stroke-width="1"/>`;
      for (let k = 0; k < 6; k++) t += `<ellipse cx="${x + 11}" cy="${y}" rx="8" ry="5" transform="rotate(${k * 60 + 15} ${x} ${y})" fill="#FBF0CC" stroke="#E9D59E" stroke-width=".8"/>`;
      t += `<circle cx="${x}" cy="${y}" r="7" fill="#FFF9E8"/>`;
      for (const [dx, dy] of [[-6, -4], [5, -7], [2, 5]]) t += `<rect x="${x + dx - 3}" y="${y + dy - 3}" width="6.5" height="6.5" rx="1.2" fill="#EFE2A8" stroke="#C9B86A" stroke-width=".8" transform="rotate(${r1(rnd() * 40)} ${x + dx} ${y + dy})"/>`;
      return t;
    };
    for (const [x, y] of [[104, 104], [200, 98], [296, 104], [104, 206], [200, 212], [296, 206]]) s += cup(x, y);
    return s + sparkles([[152, 156], [248, 156], [352, 58]]);
  },

  // Mont d'Or : carrés de pain d'épices, poire et Mont d'Or fondu
  painepices(u) {
    const rnd = prng(220);
    let s = woodBoard(u);
    for (const [x, y, a] of [[108, 104, -6], [204, 98, 5], [298, 106, -3], [110, 204, 4], [206, 210, -5], [300, 204, 6]]) {
      s += `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 28}" y="${y - 24}" width="60" height="58" rx="5" fill="#000" opacity=".4" filter="url(#${u}-blur)"/>`;
      s += `<rect x="${x - 31}" y="${y - 30}" width="62" height="60" rx="5" fill="${G(u, 'gingerbread')}" stroke="#5E3010" stroke-width="2"/>` + dots(rnd, x, y, 26, 12, ['#8A4E1C', '#D08A48'], 1.2);
      s += `<path d="M${x - 24} ${y + 10}Q${x} ${y - 30} ${x + 24} ${y + 10}Q${x} ${y - 14} ${x - 24} ${y + 10}Z" fill="#E7C27A" stroke="#C38E3A" stroke-width="1"/>`;
      s += `<path d="${blob(rnd, x, y + 2, 21, 12, 0.3)}" fill="${G(u, 'melt')}"/>` + dots(rnd, x + 2, y, 12, 4, ['#E1A24A'], 2.2);
      s += `<ellipse cx="${x - 6}" cy="${y - 5}" rx="8" ry="3.4" fill="#FFFFFF" opacity=".6"/></g>`;
    }
    return s + steam(204, 72) + steam(110, 178, 2) + steam(300, 178, 2);
  },

  // Mont d'Or : mini-tartiflettes de grenaille
  tartiflettes(u) {
    const rnd = prng(221);
    let s = woodBoard(u);
    for (const [x, y, a] of [[100, 106, -8], [200, 98, 6], [300, 108, -4], [104, 206, 5], [204, 212, -6], [302, 204, 8]]) {
      s += `<path d="M${x + 10} ${y - 6}l16 -32" stroke="#E7D1A5" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x + 26}" cy="${y - 38}" r="2.6" fill="#8A5A31"/>`;
      s += `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 3, y + 8, 34, 26, 0.45)}<ellipse cx="${x}" cy="${y}" rx="34" ry="27" fill="${G(u, 'potato')}"/>` + dots(rnd, x, y + 12, 26, 5, ['#8E5E2A'], 1.2);
      s += `<ellipse cx="${x}" cy="${y - 2}" rx="24" ry="18" fill="#F3E2B4"/><path d="${blob(rnd, x, y - 3, 26, 14, 0.32)}" fill="${G(u, 'melt')}"/>`;
      s += `<path d="M${x + 18} ${y + 4}q6 8 2 16q-4 2 -5 -4Z" fill="#F6D888"/>`;
      for (let k = 0; k < 4; k++) { const bx = x - 12 + rnd() * 24, by = y - 12 + rnd() * 18; s += `<rect x="${r1(bx)}" y="${r1(by)}" width="6" height="4" rx="1" fill="#C0605A" stroke="#7E3A2E" stroke-width=".8" transform="rotate(${r1(rnd() * 90)} ${r1(bx)} ${r1(by)})"/>`; }
      s += dots(rnd, x, y - 3, 18, 6, ['#D7A23E'], 1.8) + `<ellipse cx="${x - 8}" cy="${y - 10}" rx="8" ry="3.5" fill="#FFFFFF" opacity=".5"/></g>`;
    }
    return s + steam(200, 70) + steam(104, 180, 2) + steam(302, 178, 2);
  },

  // Mont d'Or : chapeaux de champignons farcis
  champignons(u) {
    const rnd = prng(222);
    let s = slateBoard(u);
    s += rosemary(62, 252, 50, 70) + rosemary(348, 66, 46, -60);
    for (const [x, y] of [[106, 104], [200, 96], [294, 104], [106, 204], [200, 210], [294, 204]]) {
      s += shadow(u, x + 3, y + 8, 36, 32, 0.5);
      s += `<circle cx="${x}" cy="${y}" r="34" fill="#C9A77A" stroke="#8F6A43" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="29" fill="#E2CBA4"/>`;
      for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; s += `<path d="M${r1(x + Math.cos(a) * 22)} ${r1(y + Math.sin(a) * 22)}L${r1(x + Math.cos(a) * 29)} ${r1(y + Math.sin(a) * 29)}" stroke="#A88560" stroke-width=".9"/>`; }
      s += `<path d="${blob(rnd, x, y, 23, 13, 0.25)}" fill="${G(u, 'melt')}"/>` + dots(rnd, x, y, 14, 5, ['#E1A24A'], 2);
      s += hazelHalf(x - 8, y + 4, 4.5) + hazelHalf(x + 9, y - 3, 4);
      s += `<rect x="${x - 2}" y="${y - 12}" width="12" height="2.2" rx="1.1" transform="rotate(-25 ${x + 4} ${y - 11})" fill="#3E8E3C"/><rect x="${x - 12}" y="${y + 8}" width="10" height="2.2" rx="1.1" transform="rotate(20 ${x - 7} ${y + 9})" fill="#3E8E3C"/>`;
      s += `<ellipse cx="${x - 7}" cy="${y - 9}" rx="8" ry="3.4" fill="#FFFFFF" opacity=".5"/>`;
    }
    return s + steam(200, 70) + steam(106, 180, 2) + steam(294, 180, 2);
  },

  // Mimolette : mini-cakes en caissettes
  cakes(u) {
    const rnd = prng(223);
    let s = woodBoard(u);
    for (const [x, y] of [[104, 104], [200, 98], [296, 104], [104, 206], [200, 212], [296, 206]]) {
      s += shadow(u, x + 3, y + 8, 36, 33, 0.45);
      s += `<path d="${ring(x, y, 36, 32, 26)}" fill="#F6F1E6" stroke="#D8CDB8" stroke-width="1" stroke-linejoin="round"/>`;
      s += `<path d="${blob(rnd, x, y - 1, 30, 14, 0.12)}" fill="${G(u, 'gold')}"/>`;
      s += `<path d="${blob(rnd, x + 2, y - 3, 17, 10, 0.4)}" fill="#E8752A" opacity=".9"/>` + dots(rnd, x, y, 20, 6, ['#E8752A', '#C45A14'], 2.4);
      for (let k = 0; k < 3; k++) { const bx = x - 14 + rnd() * 28, by = y - 12 + rnd() * 24; s += `<rect x="${r1(bx)}" y="${r1(by)}" width="6" height="6" rx="1.2" fill="#F08A3A" stroke="#B9480E" stroke-width=".8"/>`; }
      s += hazelHalf(x - 12, y + 10, 4) + `<ellipse cx="${x - 9}" cy="${y - 12}" rx="9" ry="4" fill="#FFFFFF" opacity=".3"/>`;
    }
    return s + steam(200, 72, 2) + sparkles([[152, 156], [248, 156], [354, 58]]);
  },

  // Mimolette : torsades feuilletées
  torsades(u) {
    const rnd = prng(224);
    let s = woodBoard(u);
    const tw = (x1, y1, x2, y2) => {
      const n = 17, dx = (x2 - x1) / n, dy = (y2 - y1) / n, ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      let t = `<path d="M${x1 + 3} ${y1 + 8}L${x2 + 3} ${y2 + 8}" stroke="#000" stroke-opacity=".4" stroke-width="18" stroke-linecap="round" filter="url(#${u}-blur)"/>`;
      for (let k = 0; k <= n; k++) {
        const cx = r1(x1 + dx * k), cy = r1(y1 + dy * k), odd = k % 2;
        t += `<ellipse cx="${cx}" cy="${cy}" rx="12" ry="9" transform="rotate(${r1(ang + (odd ? 35 : -35))} ${cx} ${cy})" fill="${odd ? '#E8B45E' : '#F0C877'}" stroke="#A3662A" stroke-width="1.1"/>`;
        if (!odd) t += `<path d="M${r1(cx - 5)} ${cy}h10" stroke="#E8752A" stroke-width="3.2" stroke-linecap="round" transform="rotate(${r1(ang - 35)} ${cx} ${cy})"/>`;
      }
      for (let k = 0; k < 8; k++) { const f = rnd(); t += `<circle cx="${r1(x1 + (x2 - x1) * f + rnd() * 8 - 4)}" cy="${r1(y1 + (y2 - y1) * f + rnd() * 8 - 4)}" r="${r1(1 + rnd() * 1.4)}" fill="${k % 2 ? '#B9480E' : '#E0681B'}"/>`; }
      return t;
    };
    s += tw(70, 84, 330, 68) + tw(66, 130, 334, 118) + tw(70, 176, 330, 168) + tw(68, 222, 332, 218);
    return s + sparkles([[200, 52], [52, 254], [350, 254]]);
  },

  // Mimolette : mini-welsh et verre de bière ambrée
  welsh(u) {
    const rnd = prng(225);
    let s = slateBoard(u);
    s += `${shadow(u, 342, 238, 26, 8, 0.5)}<path d="M322 166h40l-4 70h-32Z" fill="#B5651D" opacity=".92"/><rect x="320" y="156" width="44" height="14" rx="5" fill="#FFF4DE"/><path d="M322 166h40l-4 70h-32Z" fill="none" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="2"/><path d="M330 178v48" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="3"/>`;
    for (const [x, y, a] of [[90, 100, -5], [182, 94, 6], [274, 100, -4], [96, 200, 4], [192, 206, -6]]) {
      s += `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 28}" y="${y - 24}" width="60" height="58" rx="5" fill="#000" opacity=".45" filter="url(#${u}-blur)"/>`;
      s += `<rect x="${x - 31}" y="${y - 30}" width="62" height="60" rx="6" fill="${G(u, 'toast')}" stroke="#94591F" stroke-width="2"/>`;
      s += `<path d="${blob(rnd, x, y, 29, 14, 0.15)}" fill="#E8752A"/><path d="${blob(rnd, x - 2, y - 2, 20, 12, 0.3)}" fill="#F49A4C"/>`;
      s += dots(rnd, x, y, 24, 10, ['#8A3A0A', '#A3420C'], 2.2) + dots(rnd, x, y, 18, 5, ['#FFC48A'], 1.4);
      s += `<path d="M${x + 6} ${y - 8}l14 -30" stroke="#E7D1A5" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x + 20}" cy="${y - 40}" r="2.6" fill="#E0681B"/>`;
      s += `<ellipse cx="${x - 8}" cy="${y - 10}" rx="9" ry="3.5" fill="#FFFFFF" opacity=".35"/></g>`;
    }
    return s + steam(182, 68) + steam(96, 174, 2) + steam(274, 76, 2);
  },

  // Roquefort : mini-tatins de poire, éclat de Roquefort et noix
  tatins(u) {
    const rnd = prng(226);
    let s = slateBoard(u);
    for (const [x, y] of [[106, 104], [200, 96], [294, 104], [106, 204], [200, 210], [294, 204]]) {
      s += shadow(u, x + 3, y + 8, 34, 32, 0.5);
      s += `<circle cx="${x}" cy="${y}" r="33" fill="${G(u, 'gold')}" stroke="#A3662A" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="27" fill="${G(u, 'caramel')}"/>`;
      for (let k = 0; k < 9; k++) { const a = rnd() * Math.PI * 2, d = rnd() * 18, bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d; s += `<rect x="${r1(bx - 5)}" y="${r1(by - 5)}" width="10" height="10" rx="2" fill="#D98A35" stroke="#8C4A12" stroke-width=".8" transform="rotate(${r1(rnd() * 60)} ${r1(bx)} ${r1(by)})"/>`; }
      s += `<path d="${blob(rnd, x + 2, y - 2, 12, 9, 0.35)}" fill="#F4F2EA"/>` + dots(rnd, x + 2, y - 2, 9, 6, ['#4E737A', '#2F4E54'], 1.2);
      s += walnut(x - 10, y + 10, 5.5, 30) + `<ellipse cx="${x - 9}" cy="${y - 12}" rx="9" ry="3.5" fill="#FFFFFF" opacity=".35"/>`;
    }
    return s + steam(200, 70, 2) + sparkles([[152, 152], [248, 152], [354, 252]]);
  },

  // Roquefort : cheesecakes en caissettes, perle de figue
  cheesecakes(u) {
    const rnd = prng(227);
    let s = slateBoard(u);
    s += `<g transform="rotate(12 346 65)">${shadow(u, 348, 70, 24, 14, 0.4)}<rect x="322" y="50" width="48" height="30" rx="4" fill="#B5753A" stroke="#7E4A1C" stroke-width="1.5"/><rect x="328" y="56" width="36" height="18" rx="2" fill="none" stroke="#8A5524" stroke-width="1"/></g>`;
    for (const [x, y] of [[100, 104], [196, 98], [292, 112], [104, 208], [200, 212], [300, 214]]) {
      s += shadow(u, x + 3, y + 8, 36, 33, 0.5);
      s += `<path d="${ring(x, y, 36, 32, 26)}" fill="#FBFAF6" stroke="#D8D2C6" stroke-width="1" stroke-linejoin="round"/>`;
      s += `<circle cx="${x}" cy="${y}" r="29" fill="#9C6430"/><circle cx="${x}" cy="${y}" r="26" fill="#F6F3EA"/>` + dots(rnd, x, y, 22, 12, ['#4E737A', '#2F4E54', '#7E9CA0'], 1.3);
      s += `<path d="${blob(rnd, x + 2, y - 1, 8, 9, 0.3)}" fill="${G(u, 'fig')}"/><circle cx="${x}" cy="${y - 3}" r="2" fill="#FFFFFF" opacity=".5"/>`;
      s += `<ellipse cx="${x - 9}" cy="${y - 12}" rx="9" ry="3.5" fill="#FFFFFF" opacity=".4"/>`;
    }
    return s + sparkles([[148, 156], [248, 156], [54, 252]]);
  },

  // Roquefort : dattes Medjool farcies
  dattes(u) {
    const rnd = prng(228);
    let s = slateBoard(u);
    const dt = (x, y, a) => {
      let t = `<g transform="rotate(${a} ${x} ${y})">${shadow(u, x + 3, y + 8, 44, 18, 0.5)}`;
      t += `<ellipse cx="${x}" cy="${y}" rx="44" ry="20" fill="${G(u, 'date')}" stroke="#2A1006" stroke-width="1.2"/>`;
      t += `<path d="M${x - 34} ${y - 8}q34 -10 68 0M${x - 30} ${y + 11}q30 6 60 0" stroke="#A86A40" stroke-width="1.2" fill="none" opacity=".55"/>`;
      t += `<path d="M${x - 37} ${y}Q${x} ${y - 15} ${x + 37} ${y}Q${x} ${y + 13} ${x - 37} ${y}Z" fill="#6E3A20"/>`;
      t += `<rect x="${x - 40}" y="${y - 8}" width="80" height="14" rx="4" fill="#F4F2EA" stroke="#DDD8CA" stroke-width="1"/>` + dots(rnd, x, y - 1, 30, 12, ['#4E737A', '#2F4E54'], 1.2);
      t += walnut(x + 4, y - 5, 8, -10) + `<ellipse cx="${x - 20}" cy="${y - 13}" rx="10" ry="3" fill="#FFFFFF" opacity=".18"/></g>`;
      return t;
    };
    for (const [x, y, a] of [[112, 92, -10], [290, 90, 8], [200, 150, -4], [112, 212, 6], [290, 214, -8]]) s += dt(x, y, a);
    s += dots(rnd, 200, 152, 120, 12, ['#FFFFFF'], 0.9);
    return s + sparkles([[200, 60], [54, 152], [350, 152]]);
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
    case 'cup': return `<path class="kf" ${F(d)} d="M${x - s} ${y - s * 0.2}Q${x} ${y + s * 1.4} ${x + s} ${y - s * 0.2}Z"/><path class="kf thin" ${F(CREAM)} d="M${r1(x - s * 0.7)} ${r1(y - s * 0.2)}q${r1(s * 0.35)} -${r1(s * 0.9)} ${r1(s * 0.7)} -${r1(s * 0.2)}q${r1(s * 0.35)} -${r1(s * 0.7)} ${r1(s * 0.7)} ${r1(s * 0.2)}Z"/><circle ${F(L.top || '#7A1F35')} cx="${x}" cy="${r1(y - s * 0.55)}" r="${r1(s * 0.16)}"/>`;
    case 'candy': return `<path class="kf" ${F(d)} d="M${r1(x - s * 0.7)} ${r1(y)}L${r1(x - s * 1.4)} ${r1(y - s * 0.55)}V${r1(y + s * 0.55)}ZM${r1(x + s * 0.7)} ${r1(y)}L${r1(x + s * 1.4)} ${r1(y - s * 0.55)}V${r1(y + s * 0.55)}Z"/><rect class="kf" ${F(d)} x="${r1(x - s * 0.8)}" y="${r1(y - s * 0.45)}" width="${r1(s * 1.6)}" height="${r1(s * 0.9)}" rx="${r1(s * 0.42)}"/>`;
    case 'truffle': return `<path class="kf thin" ${F('#D7AC52')} d="${ring(x, y + s * 0.2, s * 1.15, s * 1.0, 10)}"/><circle class="kf" ${F(d)} cx="${x}" cy="${y}" r="${r1(s * 0.85)}"/>`;
    case 'glass': return `<path class="kf" ${F('#FFFFFF')} fill-opacity=".4" d="M${r1(x - s * 0.7)} ${r1(y - s * 1.2)}L${r1(x - s * 0.55)} ${r1(y + s)}H${r1(x + s * 0.55)}L${r1(x + s * 0.7)} ${r1(y - s * 1.2)}"/><path ${F(d)} d="M${r1(x - s * 0.6)} ${r1(y - s * 0.3)}L${r1(x - s * 0.52)} ${r1(y + s * 0.9)}H${r1(x + s * 0.52)}L${r1(x + s * 0.6)} ${r1(y - s * 0.3)}Z"/><path ${F(c)} d="M${r1(x - s * 0.66)} ${r1(y - s * 0.95)}H${r1(x + s * 0.66)}L${r1(x + s * 0.6)} ${r1(y - s * 0.3)}H${r1(x - s * 0.6)}Z"/>`;
    case 'box': return `<circle class="kf" ${F('#E3C994')} cx="${x}" cy="${y}" r="${s}"/><circle ${F('#9A6A3B')} cx="${x}" cy="${y}" r="${r1(s * 0.84)}"/><circle ${F(c)} cx="${x}" cy="${y}" r="${r1(s * 0.74)}"/><circle ${F('#FFF6D6')} cx="${x}" cy="${y}" r="${r1(s * 0.34)}"/>`;
    case 'tri': return `<path class="kf" ${F(d)} d="M${x} ${r1(y - s * 1.1)}L${r1(x + s)} ${r1(y + s * 0.7)}H${r1(x - s)}Z"/><path class="k thin" d="M${r1(x - s * 0.4)} ${r1(y + s * 0.35)}L${r1(x + s * 0.1)} ${r1(y - s * 0.45)}"/>`;
    case 'square': return `<rect class="kf" ${F(d)} x="${x - s}" y="${y - s}" width="${s * 2}" height="${s * 2}" rx="${r1(s * 0.2)}"/><circle ${F(c)} cx="${x}" cy="${y}" r="${r1(s * 0.55)}"/><circle ${F(L.top || BERRY)} cx="${r1(x + s * 0.15)}" cy="${r1(y - s * 0.15)}" r="${r1(s * 0.2)}"/>`;
    case 'round': return `<circle class="kf" ${F(d)} cx="${x}" cy="${y}" r="${s}"/><rect ${F('#F2CF86')} x="${r1(x - s * 0.5)}" y="${r1(y - s * 0.5)}" width="${r1(s * 0.45)}" height="${r1(s * 0.42)}" rx="2"/><rect ${F('#F2CF86')} x="${r1(x + s * 0.05)}" y="${r1(y - s * 0.1)}" width="${r1(s * 0.45)}" height="${r1(s * 0.42)}" rx="2"/><circle ${F(c)} cx="${r1(x - s * 0.1)}" cy="${r1(y + s * 0.4)}" r="${r1(s * 0.22)}"/>`;
    case 'leaf': return `<path class="kf" ${F(d)} d="M${r1(x - s * 1.3)} ${y}C${r1(x - s * 0.6)} ${r1(y - s * 0.9)} ${r1(x + s * 0.6)} ${r1(y - s * 0.9)} ${r1(x + s * 1.3)} ${y}C${r1(x + s * 0.6)} ${r1(y + s * 0.6)} ${r1(x - s * 0.6)} ${r1(y + s * 0.6)} ${r1(x - s * 1.3)} ${y}Z"/><path d="M${r1(x - s * 0.8)} ${y}H${r1(x + s * 0.8)}" stroke="${c}" stroke-width="${r1(s * 0.35)}" stroke-linecap="round"/><circle ${F(BERRY)} cx="${r1(x + s * 0.2)}" cy="${r1(y - s * 0.05)}" r="${r1(s * 0.16)}"/>`;
    case 'cake': return `<path class="kf thin" ${F('#F4EFE5')} d="${ring(x, y, s * 1.12, s * 1.0, 12)}"/><circle class="kf thin" ${F(L.top ? '#F6F3EA' : d)} cx="${x}" cy="${y}" r="${r1(s * 0.86)}"/><circle ${F(L.top || c)} cx="${x}" cy="${y}" r="${r1(s * 0.32)}"/>`;
    case 'snow': return `<circle class="kf" ${F('#FFFFFF')} cx="${x}" cy="${r1(y + s * 0.45)}" r="${r1(s * 0.75)}"/><circle class="kf" ${F('#FFFFFF')} cx="${x}" cy="${r1(y - s * 0.6)}" r="${r1(s * 0.5)}"/><path ${F('#F07A1A')} d="M${x} ${r1(y - s * 0.62)}l${r1(s * 0.45)} ${r1(s * 0.08)}l-${r1(s * 0.45)} ${r1(s * 0.1)}Z"/><rect ${F(LEAF)} x="${r1(x - s * 0.5)}" y="${r1(y - s * 0.22)}" width="${r1(s)}" height="${r1(s * 0.18)}" rx="2"/>`;
    case 'disc': return `<ellipse class="kf thin" ${F(c)} cx="${x}" cy="${r1(y + s * 0.15)}" rx="${r1(s * 1.3)}" ry="${r1(s * 1.0)}"/><circle class="kf" ${F(d)} cx="${x}" cy="${y}" r="${r1(s * 0.85)}"/><path d="M${r1(x - s * 0.6)} ${r1(y - s * 0.1)}q${r1(s * 0.3)} -${r1(s * 0.4)} ${r1(s * 0.6)} 0t${r1(s * 0.6)} 0" stroke="#F2A914" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    case 'crouton': return `<rect class="kf" ${F('#E3B062')} x="${r1(x - s * 0.8)}" y="${r1(y - s * 0.8)}" width="${r1(s * 1.6)}" height="${r1(s * 1.6)}" rx="${r1(s * 0.3)}"/><circle ${F('#B47533')} cx="${r1(x - s * 0.25)}" cy="${r1(y - s * 0.2)}" r="${r1(s * 0.14)}"/><circle ${F('#B47533')} cx="${r1(x + s * 0.3)}" cy="${r1(y + s * 0.25)}" r="${r1(s * 0.12)}"/>`;
    case 'rose': return `<circle class="kf thin" ${F('#FFFFFF')} cx="${x}" cy="${y}" r="${r1(s * 1.15)}"/>${[0, 60, 120, 180, 240, 300].map((ag) => `<ellipse class="k thin" ${F(c)} cx="${r1(x + s * 0.45)}" cy="${y}" rx="${r1(s * 0.42)}" ry="${r1(s * 0.28)}" transform="rotate(${ag} ${x} ${y})"/>`).join('')}<circle ${F('#E59A1C')} cx="${x}" cy="${y}" r="${r1(s * 0.2)}"/>`;
    case 'spoon': return `<rect class="kf thin" ${F('#FFFFFF')} x="${r1(x + s * 0.7)}" y="${r1(y - s * 0.16)}" width="${r1(s * 1.2)}" height="${r1(s * 0.32)}" rx="${r1(s * 0.16)}"/><ellipse class="kf" ${F('#FFFFFF')} cx="${x}" cy="${y}" rx="${r1(s * 1.0)}" ry="${r1(s * 0.72)}"/><ellipse ${F(c)} cx="${x}" cy="${y}" rx="${r1(s * 0.7)}" ry="${r1(s * 0.45)}"/><circle ${F(BERRY)} cx="${r1(x + s * 0.15)}" cy="${r1(y - s * 0.05)}" r="${r1(s * 0.16)}"/>`;
    case 'ramekin': return `<path class="kf thin" ${F('#FFFFFF')} d="${ring(x, y, s * 1.12, s * 1.02, 14)}"/><circle ${F(c)} cx="${x}" cy="${y}" r="${r1(s * 0.84)}"/><circle ${F('#F6E3A8')} cx="${r1(x - s * 0.3)}" cy="${r1(y - s * 0.2)}" r="${r1(s * 0.14)}"/><circle ${F('#8A4A12')} cx="${r1(x + s * 0.25)}" cy="${r1(y + s * 0.2)}" r="${r1(s * 0.12)}"/>`;
    case 'wedge': return `<path class="kf" ${F(c)} d="M${r1(x - s * 1.2)} ${r1(y + s * 0.4)}L${r1(x + s)} ${r1(y - s * 0.6)}Q${r1(x + s * 1.25)} ${y} ${r1(x + s)} ${r1(y + s * 0.6)}Z"/><path d="M${r1(x - s * 1.1)} ${r1(y + s * 0.4)}L${r1(x + s * 1.05)} ${r1(y + s * 0.05)}" stroke="#211A17" stroke-width="${r1(s * 0.18)}"/>`;
    case 'purse': return `<path class="kf" ${F(d)} d="M${r1(x - s)} ${r1(y + s * 0.6)}Q${r1(x - s * 1.2)} ${r1(y - s * 0.3)} ${r1(x - s * 0.3)} ${r1(y - s * 0.5)}H${r1(x + s * 0.3)}Q${r1(x + s * 1.2)} ${r1(y - s * 0.3)} ${r1(x + s)} ${r1(y + s * 0.6)}Q${x} ${r1(y + s * 1.1)} ${r1(x - s)} ${r1(y + s * 0.6)}Z"/><path class="kf thin" ${F('#F2CB7C')} d="M${r1(x - s * 0.3)} ${r1(y - s * 0.5)}L${r1(x - s * 0.9)} ${r1(y - s * 1.2)}L${x} ${r1(y - s * 0.8)}L${r1(x + s * 0.9)} ${r1(y - s * 1.2)}L${r1(x + s * 0.3)} ${r1(y - s * 0.5)}Z"/><rect ${F(LEAF)} x="${r1(x - s * 0.4)}" y="${r1(y - s * 0.6)}" width="${r1(s * 0.8)}" height="${r1(s * 0.18)}" rx="2"/>`;
    case 'chip': return `<path class="kf" ${F(d)} d="${blob(prng(Math.round(x * 7 + y)), x, y, s * 1.1, 10, 0.25)}"/><circle ${F(c)} cx="${x}" cy="${r1(y - s * 0.1)}" r="${r1(s * 0.55)}"/><circle ${F('#FFFFFF')} cx="${x}" cy="${r1(y - s * 0.15)}" r="${r1(s * 0.28)}"/>`;
    case 'cube': return `<path class="kf" ${F(c)} d="M${r1(x - s)} ${r1(y - s * 0.3)}L${x} ${r1(y - s * 0.8)}L${r1(x + s)} ${r1(y - s * 0.3)}V${r1(y + s * 0.7)}L${x} ${r1(y + s * 1.2)}L${r1(x - s)} ${r1(y + s * 0.7)}Z"/><path class="k thin" d="M${r1(x - s)} ${r1(y - s * 0.3)}L${x} ${r1(y + s * 0.2)}L${r1(x + s)} ${r1(y - s * 0.3)}M${x} ${r1(y + s * 0.2)}V${r1(y + s * 1.2)}"/><path ${F(d)} d="M${r1(x - s * 0.5)} ${r1(y - s * 0.55)}L${x} ${r1(y - s * 0.8)}L${r1(x + s * 0.5)} ${r1(y - s * 0.55)}L${x} ${r1(y - s * 0.3)}Z"/>`;
    case 'toast': return `<rect class="kf" ${F(d)} x="${x - s}" y="${y - s}" width="${s * 2}" height="${s * 2}" rx="${r1(s * 0.18)}"/><path ${F(c)} d="${blob(prng(Math.round(x * 5 + y)), x, y, s * 0.7, 9, 0.3)}"/><circle ${F('#4E737A')} cx="${r1(x - s * 0.2)}" cy="${r1(y - s * 0.1)}" r="${r1(s * 0.1)}"/><circle ${F('#6E2F45')} cx="${r1(x + s * 0.35)}" cy="${r1(y + s * 0.3)}" r="${r1(s * 0.22)}"/>`;
    case 'shard': return `<path class="kf" ${F(c)} d="M${r1(x - s)} ${r1(y + s * 0.2)}L${r1(x - s * 0.3)} ${r1(y - s * 0.9)}L${r1(x + s * 0.9)} ${r1(y - s * 0.4)}L${r1(x + s * 0.7)} ${r1(y + s * 0.8)}L${r1(x - s * 0.4)} ${r1(y + s * 0.9)}Z"/><rect ${F('#B9452A')} x="${r1(x - s * 0.25)}" y="${r1(y - s * 0.3)}" width="${r1(s * 0.5)}" height="${r1(s * 0.5)}" rx="2"/>`;
    case 'lolly': return `<path class="k" d="M${x} ${r1(y + s * 0.8)}V${r1(y + s * 2)}" style="stroke:#C9A56A;stroke-width:4"/><circle class="kf" ${F(c)} cx="${x}" cy="${y}" r="${s}"/><circle ${F('#B9480E')} cx="${r1(x - s * 0.3)}" cy="${r1(y - s * 0.2)}" r="${r1(s * 0.12)}"/><circle ${F('#B9480E')} cx="${r1(x + s * 0.3)}" cy="${r1(y + s * 0.25)}" r="${r1(s * 0.1)}"/><circle ${F('#FFB36E')} cx="${r1(x + s * 0.1)}" cy="${r1(y - s * 0.4)}" r="${r1(s * 0.1)}"/>`;
    case 'potato': return `<ellipse class="kf" ${F(d)} cx="${x}" cy="${y}" rx="${r1(s * 1.15)}" ry="${r1(s * 0.9)}"/><path ${F(c)} d="${blob(prng(Math.round(x * 3 + y)), x, r1(y - s * 0.15), s * 0.8, 9, 0.3)}"/>`;
    case 'croque': return `<rect class="kf" ${F(d)} x="${x - s}" y="${r1(y - s)}" width="${s * 2}" height="${r1(s * 0.85)}" rx="${r1(s * 0.2)}"/><rect class="kf thin" ${F(c)} x="${r1(x - s * 1.12)}" y="${r1(y - s * 0.18)}" width="${r1(s * 2.24)}" height="${r1(s * 0.44)}" rx="${r1(s * 0.2)}"/><path d="M${r1(x - s)} ${r1(y + s * 0.04)}H${r1(x + s)}" stroke="#211A17" stroke-width="${r1(Math.max(1.5, s * 0.1))}"/><rect class="kf" ${F(d)} x="${x - s}" y="${r1(y + s * 0.26)}" width="${s * 2}" height="${r1(s * 0.74)}" rx="${r1(s * 0.2)}"/>`;
    case 'mushroom': return `<circle class="kf" ${F(d)} cx="${x}" cy="${y}" r="${s}"/><circle ${F('#B8956A')} cx="${x}" cy="${y}" r="${r1(s * 0.78)}"/><circle ${F(c)} cx="${x}" cy="${y}" r="${r1(s * 0.62)}"/><circle ${F('#FFF6D6')} cx="${r1(x - s * 0.2)}" cy="${r1(y - s * 0.2)}" r="${r1(s * 0.2)}"/>`;
    case 'twist': return [-2, -1, 0, 1, 2].map((k) => `<ellipse class="kf thin" ${F(k % 2 ? d : c)} cx="${r1(x + k * s * 0.55)}" cy="${y}" rx="${r1(s * 0.42)}" ry="${r1(s * 0.3)}" transform="rotate(${k % 2 ? 40 : -40} ${r1(x + k * s * 0.55)} ${y})"/>`).join('');
    case 'welsh': return `<rect class="kf" ${F(d)} x="${x - s}" y="${y - s}" width="${s * 2}" height="${s * 2}" rx="${r1(s * 0.18)}"/><path ${F(c)} d="${blob(prng(Math.round(x * 5 + y)), x, y, s * 0.82, 10, 0.2)}"/><circle ${F('#8A3A0A')} cx="${r1(x - s * 0.3)}" cy="${r1(y - s * 0.2)}" r="${r1(s * 0.12)}"/><circle ${F('#8A3A0A')} cx="${r1(x + s * 0.3)}" cy="${r1(y + s * 0.2)}" r="${r1(s * 0.14)}"/><circle ${F('#8A3A0A')} cx="${r1(x + s * 0.1)}" cy="${r1(y - s * 0.4)}" r="${r1(s * 0.09)}"/>`;
    case 'tatin': return `<circle class="kf" ${F(d)} cx="${x}" cy="${y}" r="${s}"/><circle ${F('#B8621E')} cx="${x}" cy="${y}" r="${r1(s * 0.8)}"/><rect ${F('#E39A45')} x="${r1(x - s * 0.55)}" y="${r1(y - s * 0.1)}" width="${r1(s * 0.4)}" height="${r1(s * 0.4)}" rx="2"/><rect ${F('#E39A45')} x="${r1(x + s * 0.1)}" y="${r1(y + s * 0.15)}" width="${r1(s * 0.38)}" height="${r1(s * 0.38)}" rx="2"/><path ${F(c)} d="${blob(prng(Math.round(x * 3 + y)), x + s * 0.05, y - s * 0.3, s * 0.38, 8, 0.35)}"/><circle ${F('#4E737A')} cx="${x}" cy="${r1(y - s * 0.3)}" r="${r1(s * 0.08)}"/>`;
    case 'date': return `<ellipse class="kf" ${F(d)} cx="${x}" cy="${y}" rx="${r1(s * 1.3)}" ry="${r1(s * 0.65)}"/><rect class="kf thin" ${F(c)} x="${r1(x - s * 1.1)}" y="${r1(y - s * 0.22)}" width="${r1(s * 2.2)}" height="${r1(s * 0.44)}" rx="${r1(s * 0.15)}"/><circle ${F('#4E737A')} cx="${r1(x - s * 0.4)}" cy="${y}" r="${r1(s * 0.08)}"/><circle ${F('#4E737A')} cx="${r1(x + s * 0.3)}" cy="${y}" r="${r1(s * 0.1)}"/><ellipse ${F('#A86C36')} cx="${r1(x + s * 0.1)}" cy="${r1(y - s * 0.35)}" rx="${r1(s * 0.35)}" ry="${r1(s * 0.25)}"/>`;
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
    <g class="a-bake">${[88, 120, 152].map((x) => item(sh === 'spoon' ? 'crouton' : sh, x, 100, 11, L)).join('')}</g>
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
  // 1. brie truffé (en haut)
  { const [x, y] = at(-90, 152); b += pop(i++, `<g transform="rotate(-20 ${r1(x)} ${r1(y)})"><path d="M${r1(x - 48)} ${r1(y + 10)}L${r1(x + 42)} ${r1(y - 26)}Q${r1(x + 54)} ${r1(y)} ${r1(x + 44)} ${r1(y + 28)}Z" fill="#F6EED6"/><path d="M${r1(x + 42)} ${r1(y - 26)}Q${r1(x + 54)} ${r1(y)} ${r1(x + 44)} ${r1(y + 28)}" stroke="#FFFFFF" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M${r1(x - 44)} ${r1(y + 10)}L${r1(x + 47)} ${r1(y + 1)}" stroke="#2A2320" stroke-width="5" stroke-linecap="round"/>${dots(rnd, x + 10, y + 3, 14, 8, ['#2A2320'], 1)}</g>`, x, y); }
  // 2. comté
  { const [x, y] = at(-18, 152); b += pop(i++, `<g transform="rotate(40 ${r1(x)} ${r1(y)})"><path d="M${r1(x - 46)} ${r1(y + 26)}L${r1(x + 40)} ${r1(y - 34)}L${r1(x + 48)} ${r1(y + 22)}Z" fill="#F3DC8C"/><path d="M${r1(x + 40)} ${r1(y - 34)}L${r1(x + 48)} ${r1(y + 22)}" stroke="#B5843A" stroke-width="9" stroke-linecap="round"/>${dots(rnd, x + 12, y + 6, 14, 6, ['#FFF2C2'], 1.6)}</g>${[0, 1, 2].map((k) => `<rect x="${r1(x - 34 + k * 16)}" y="${r1(y + 34)}" width="11" height="30" rx="2" fill="#F3DC8C" stroke="#D9B85E"/>`).join('')}`, x, y); }
  // 4. mimolette extra-vieille
  { const [x, y] = at(54, 152); b += pop(i++, `<g transform="rotate(120 ${r1(x)} ${r1(y)})"><path d="M${r1(x - 46)} ${r1(y + 14)}A46 46 0 0 1 ${r1(x + 46)} ${r1(y + 14)}Z" fill="#E8752A"/><path d="M${r1(x - 46)} ${r1(y + 14)}A46 46 0 0 1 ${r1(x + 46)} ${r1(y + 14)}" stroke="#A9A39A" stroke-width="8" fill="none"/>${dots(rnd, x, y, 22, 10, ['#FFF2E2'], 1)}</g>${[[-30, 40], [-6, 52], [20, 44]].map(([dx, dy]) => `<path d="M${r1(x + dx - 9)} ${r1(y + dy)}L${r1(x + dx)} ${r1(y + dy - 9)}L${r1(x + dx + 10)} ${r1(y + dy - 2)}L${r1(x + dx + 4)} ${r1(y + dy + 8)}Z" fill="#EC7E2C" stroke="#C45A14"/>`).join('')}`, x, y); }
  // 5. Roquefort
  { const [x, y] = at(126, 152); b += pop(i++, `<g transform="rotate(200 ${r1(x)} ${r1(y)})"><path d="M${r1(x - 44)} ${r1(y + 24)}L${r1(x + 40)} ${r1(y - 30)}L${r1(x + 46)} ${r1(y + 22)}Z" fill="#F4F2EA" stroke="#E2DDCF" stroke-width="2"/>${dots(rnd, x + 14, y + 6, 18, 18, ['#4E737A', '#2F4E54', '#7E9CA0'], 1.8)}</g>`, x, y); }
  // bouchées : sucettes de mimolette, aumônières, rosettes de comté
  { const [x, y] = at(198, 150);
    b += pop(i++, `<path d="M${r1(x - 30)} ${r1(y - 10)}l-20 26M${r1(x - 4)} ${r1(y - 22)}l-8 32" stroke="#D9BC86" stroke-width="4" stroke-linecap="round"/><circle cx="${r1(x - 30)}" cy="${r1(y - 12)}" r="16" fill="#EC7E2C" stroke="#C45A14"/><circle cx="${r1(x - 4)}" cy="${r1(y - 26)}" r="15" fill="#EC7E2C" stroke="#C45A14"/>`, x - 16, y - 16);
    b += pop(i++, `<path d="M${r1(x + 14)} ${r1(y + 30)}q-10 -22 8 -26h10q18 4 8 26q-13 8 -26 0Z" fill="url(#${u}-gold)" stroke="#A3662A"/><path d="M${r1(x + 22)} ${r1(y + 4)}l-8 -12l10 6l8 -8l2 12Z" fill="#F2CB7C" stroke="#B9782C"/><circle cx="${r1(x - 16)}" cy="${r1(y + 22)}" r="14" fill="#FFFFFF"/><circle cx="${r1(x - 16)}" cy="${r1(y + 22)}" r="10" fill="#F3DC8C" stroke="#D9B85E"/><circle cx="${r1(x - 16)}" cy="${r1(y + 22)}" r="3" fill="#E59A1C"/>`, x, y + 14); }
  // 4. Mont d'Or au centre
  b += pop(i++, `<circle cx="${cx}" cy="${cy}" r="78" fill="#E5CB96"/><circle cx="${cx}" cy="${cy}" r="75" fill="none" stroke="#C8A469"/><circle cx="${cx}" cy="${cy}" r="70" fill="#9A6A3B"/><circle cx="${cx}" cy="${cy}" r="66" fill="#B88451"/><circle cx="${cx}" cy="${cy}" r="64" fill="url(#${u}-crust)"/><path d="${blob(rnd, cx, cy, 34, 14, 0.25)}" fill="url(#${u}-melt)"/><ellipse cx="${cx - 10}" cy="${cy - 12}" rx="12" ry="5" fill="#FFFFFF" opacity=".55"/>${[0, 1, 2, 3, 4].map((k) => `<circle class="bubble" style="animation-delay:${k * 0.6}s" cx="${r1(cx - 16 + rnd() * 32)}" cy="${r1(cy - 14 + rnd() * 28)}" r="${r1(2.5 + rnd() * 2)}" fill="none" stroke="#E7BF62" stroke-width="1.4"/>`).join('')}`, cx, cy);
  s += `<g class="platter-spin" style="transform-origin:${cx}px ${cy}px">${b}</g>`;
  s += steam(cx, cy - 30) + steam(cx - 24, cy - 14, 1);
  s += sparkles([[70, 80, 1.3], [450, 96, 1], [470, 420, 1.2], [56, 430, 1], [260, 20, 0.9]]);
  return `<svg class="platter" viewBox="0 0 520 520" role="img" aria-label="Le plateau vu du dessus : brie truffé, comté, mimolette, Roquefort et bouchées autour du Mont d’Or chaud">${s}</svg>`;
}
