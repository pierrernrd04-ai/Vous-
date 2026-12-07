// Analyse du visage et champ de déformation de la caricature (thread principal).
// Principe : on aligne les 468 points du visage sur le visage moyen de MediaPipe (en 3D),
// on mesure l'écart de la personne à ce visage moyen, puis on amplifie cet écart :
// c'est ce qui rend la caricature ressemblante. S'y ajoutent des retouches par trait
// (nez, bouche, yeux...) et la « grosse tête ».
import { CANON, TRIS } from './canonical.js';

export const NV = 468;
const C = CANON;

export const FACE_OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377,
  152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];

const cx = (i) => C[3 * i], cy = (i) => C[3 * i + 1];
const mid = (a, b) => [(cx(a) + cx(b)) / 2, (cy(a) + cy(b)) / 2];

// Zones du visage dans le repère du visage moyen (cm, y vers le bas).
const ZONES = [
  { k: 'nose', c: [mid(168, 2)], sx: 2.0, sy: 2.9 },
  { k: 'mouth', c: [mid(13, 14)], sx: 3.0, sy: 1.5 },
  { k: 'eyes', c: [mid(33, 133), mid(362, 263)], sx: 1.8, sy: 1.15 },
  { k: 'brows', c: [[-4.3, -4.85], [4.3, -4.85]], sx: 2.3, sy: 0.9 },
  { k: 'chin', c: [[0, 8.1]], sx: 3.2, sy: 1.7 },
  { k: 'forehead', c: [[0, -7.0]], sx: 5.0, sy: 1.8 },
  { k: 'cheeks', c: [[-5.6, 1.0], [5.6, 1.0]], sx: 1.9, sy: 2.4 },
];
export const ZONE_KEYS = [...ZONES.map((z) => z.k), 'shape'];

const gauss = (x, y, c, sx, sy) => Math.exp(-(((x - c[0]) / sx) ** 2) - (((y - c[1]) / sy) ** 2));

// Appartenance de chaque sommet à chaque zone (somme = 1, reste = « forme du visage »).
const MEMB = (() => {
  const m = ZONE_KEYS.map(() => new Float32Array(NV));
  for (let i = 0; i < NV; i++) {
    let sum = 0;
    ZONES.forEach((z, g) => {
      let v = 0;
      for (const c of z.c) v = Math.max(v, gauss(cx(i), cy(i), c, z.sx, z.sy));
      m[g][i] = v; sum += v;
    });
    const k = sum > 1 ? 1 / sum : 1;
    ZONES.forEach((z, g) => { m[g][i] *= k; });
    m[ZONES.length][i] = Math.max(0, 1 - Math.min(1, sum));
  }
  return m;
})();

// Voisins (pour lisser le bruit des points) et triangles.
const NEIGH = (() => {
  const s = Array.from({ length: NV }, () => new Set());
  for (let t = 0; t < TRIS.length; t += 3) {
    const a = TRIS[t], b = TRIS[t + 1], c = TRIS[t + 2];
    s[a].add(b); s[a].add(c); s[b].add(a); s[b].add(c); s[c].add(a); s[c].add(b);
  }
  return s.map((x) => Int32Array.from(x));
})();

// Points de contrôle de la déformation : échantillonnage régulier du maillage + points clés.
const CTRL = (() => {
  const key = [1, 4, 168, 2, 10, 152, 61, 291, 0, 17, 33, 133, 362, 263, 159, 145, 386, 374, 234, 454, 172, 397,
    64, 294, 105, 334, 70, 300, 9, 175, 199, 58, 288, 127, 356, 93, 323, 132, 361, 136, 365, 149, 378, 109, 338,
    67, 297, 103, 332, 54, 284, 21, 251, 162, 389, 50, 280, 205, 425, 98, 327, 6, 197, 195, 5];
  const chosen = new Set(key);
  const inner = new Set([13, 14, 78, 308, 82, 312, 87, 317, 81, 311, 178, 402, 80, 310, 88, 318, 95, 324, 191, 415]);
  const d2 = new Float32Array(NV).fill(1e9);
  const upd = (j) => { for (let i = 0; i < NV; i++) { const d = (cx(i) - cx(j)) ** 2 + (cy(i) - cy(j)) ** 2; if (d < d2[i]) d2[i] = d; } };
  chosen.forEach(upd);
  while (chosen.size < 150) {
    let best = -1, bd = -1;
    for (let i = 0; i < NV; i++) if (!chosen.has(i) && !inner.has(i) && d2[i] > bd) { bd = d2[i]; best = i; }
    chosen.add(best); upd(best);
  }
  return Int32Array.from(chosen);
})();

// ---------- Petite algèbre ----------
function jacobiMaxEigen4(A) {
  const a = A.map((r) => r.slice());
  const v = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
  for (let sweep = 0; sweep < 40; sweep++) {
    let off = 0;
    for (let p = 0; p < 4; p++) for (let q = p + 1; q < 4; q++) off += a[p][q] ** 2;
    if (off < 1e-18) break;
    for (let p = 0; p < 4; p++) for (let q = p + 1; q < 4; q++) {
      if (Math.abs(a[p][q]) < 1e-15) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]);
      const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
      const c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < 4; k++) {
        const akp = a[k][p], akq = a[k][q];
        a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq;
      }
      for (let k = 0; k < 4; k++) {
        const apk = a[p][k], aqk = a[q][k];
        a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk;
      }
      for (let k = 0; k < 4; k++) {
        const vkp = v[k][p], vkq = v[k][q];
        v[k][p] = c * vkp - s * vkq; v[k][q] = s * vkp + c * vkq;
      }
    }
  }
  let bi = 0;
  for (let i = 1; i < 4; i++) if (a[i][i] > a[bi][bi]) bi = i;
  return [v[0][bi], v[1][bi], v[2][bi], v[3][bi]];
}

// Similitude 3D (rotation, échelle, translation) qui envoie A sur B au mieux (méthode de Horn).
function similarity(A, B, w) {
  let sw = 0; const ca = [0, 0, 0], cb = [0, 0, 0];
  for (let i = 0; i < NV; i++) for (let k = 0; k < 3; k++) { ca[k] += w[i] * A[3 * i + k]; cb[k] += w[i] * B[3 * i + k]; }
  for (let i = 0; i < NV; i++) sw += w[i];
  for (let k = 0; k < 3; k++) { ca[k] /= sw; cb[k] /= sw; }
  const S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  let va = 0;
  for (let i = 0; i < NV; i++) {
    const a = [A[3 * i] - ca[0], A[3 * i + 1] - ca[1], A[3 * i + 2] - ca[2]];
    const b = [B[3 * i] - cb[0], B[3 * i + 1] - cb[1], B[3 * i + 2] - cb[2]];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) S[r][c] += w[i] * a[r] * b[c];
    va += w[i] * (a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
  }
  const [[Sxx, Sxy, Sxz], [Syx, Syy, Syz], [Szx, Szy, Szz]] = S;
  const N = [
    [Sxx + Syy + Szz, Syz - Szy, Szx - Sxz, Sxy - Syx],
    [Syz - Szy, Sxx - Syy - Szz, Sxy + Syx, Szx + Sxz],
    [Szx - Sxz, Sxy + Syx, -Sxx + Syy - Szz, Syz + Szy],
    [Sxy - Syx, Szx + Sxz, Syz + Szy, -Sxx - Syy + Szz],
  ];
  const [q0, q1, q2, q3] = jacobiMaxEigen4(N);
  const R = [
    [q0 * q0 + q1 * q1 - q2 * q2 - q3 * q3, 2 * (q1 * q2 - q0 * q3), 2 * (q1 * q3 + q0 * q2)],
    [2 * (q2 * q1 + q0 * q3), q0 * q0 - q1 * q1 + q2 * q2 - q3 * q3, 2 * (q2 * q3 - q0 * q1)],
    [2 * (q3 * q1 - q0 * q2), 2 * (q3 * q2 + q0 * q1), q0 * q0 - q1 * q1 - q2 * q2 + q3 * q3],
  ];
  let num = 0;
  for (let i = 0; i < NV; i++) {
    const a = [A[3 * i] - ca[0], A[3 * i + 1] - ca[1], A[3 * i + 2] - ca[2]];
    const b = [B[3 * i] - cb[0], B[3 * i + 1] - cb[1], B[3 * i + 2] - cb[2]];
    for (let r = 0; r < 3; r++) num += w[i] * b[r] * (R[r][0] * a[0] + R[r][1] * a[1] + R[r][2] * a[2]);
  }
  const s = num / va;
  const t = [0, 1, 2].map((r) => cb[r] - s * (R[r][0] * ca[0] + R[r][1] * ca[1] + R[r][2] * ca[2]));
  return { s, R, t };
}

// ---------- Diagnostic du caricaturiste ----------
const MEAS = [
  { k: 'noseLen', z: 'nose', p: [[168, 2]], up: 'Nez long', dn: 'Petit nez' },
  { k: 'noseWid', z: 'nose', p: [[64, 294]], up: 'Nez large', dn: 'Nez fin' },
  { k: 'mouthWid', z: 'mouth', p: [[61, 291]], up: 'Grande bouche', dn: 'Petite bouche' },
  { k: 'lips', z: 'mouth', p: [[0, 13], [14, 17]], sum: true, up: 'Lèvres pulpeuses', dn: 'Lèvres fines' },
  { k: 'eyeWid', z: 'eyes', p: [[33, 133], [362, 263]], up: 'Grands yeux', dn: 'Petits yeux' },
  { k: 'eyeOpen', z: 'eyes', p: [[159, 145], [386, 374]], up: 'Regard grand ouvert', dn: 'Yeux rieurs' },
  { k: 'eyeGap', z: 'eyes', p: [[133, 362]], up: 'Yeux écartés', dn: 'Yeux rapprochés' },
  { k: 'brows', z: 'brows', p: [[105, 159], [334, 386]], up: 'Sourcils hauts', dn: 'Sourcils bas' },
  { k: 'forehead', z: 'forehead', p: [[10, 9]], up: 'Grand front', dn: 'Petit front' },
  { k: 'chin', z: 'chin', p: [[17, 152]], up: 'Menton long', dn: 'Petit menton' },
  { k: 'faceWid', z: 'cheeks', p: [[234, 454]], up: 'Visage large', dn: 'Visage fin' },
  { k: 'jawWid', z: 'shape', p: [[172, 397]], up: 'Mâchoire carrée', dn: 'Mâchoire fine' },
  { k: 'faceLen', z: 'shape', p: [[10, 152]], up: 'Visage long', dn: 'Visage court' },
];

function measure(P, m) {
  const d = (a, b) => Math.hypot(P[3 * a] - P[3 * b], P[3 * a + 1] - P[3 * b + 1], P[3 * a + 2] - P[3 * b + 2]);
  const v = m.p.map(([a, b]) => d(a, b));
  return m.sum ? v.reduce((x, y) => x + y, 0) : v.reduce((x, y) => x + y, 0) / v.length;
}

// lms : 478 points normalisés de MediaPipe ; W, H : taille de l'image en pixels.
export function analyze(lms, W, H) {
  const L = new Float64Array(NV * 3);
  for (let i = 0; i < NV; i++) { L[3 * i] = lms[i].x * W; L[3 * i + 1] = lms[i].y * H; L[3 * i + 2] = lms[i].z * W; }
  const w = new Float64Array(NV);
  for (let i = 0; i < NV; i++) w[i] = 1 - 0.7 * MEMB[1][i] - 0.4 * MEMB[4][i];
  const { s, R, t } = similarity(C, L, w);
  // Visage de la personne dans le repère du visage moyen.
  const Lm = new Float64Array(NV * 3);
  for (let i = 0; i < NV; i++) {
    const b = [L[3 * i] - t[0], L[3 * i + 1] - t[1], L[3 * i + 2] - t[2]];
    for (let r = 0; r < 3; r++) Lm[3 * i + r] = (R[0][r] * b[0] + R[1][r] * b[1] + R[2][r] * b[2]) / s;
  }
  let D = new Float64Array(NV * 3);
  for (let i = 0; i < NV * 3; i++) D[i] = Lm[i] - C[i];
  for (let it = 0; it < 2; it++) {
    const E = new Float64Array(NV * 3);
    for (let i = 0; i < NV; i++) {
      const nb = NEIGH[i]; const m = [0, 0, 0];
      for (const j of nb) for (let k = 0; k < 3; k++) m[k] += D[3 * j + k];
      for (let k = 0; k < 3; k++) E[3 * i + k] = 0.5 * D[3 * i + k] + 0.5 * m[k] / nb.length;
    }
    D = E;
  }
  // Diagnostic
  const traits = MEAS.map((m) => {
    const r = measure(Lm, m) / measure(C, m);
    return { k: m.k, z: m.z, ratio: r, label: r >= 1 ? m.up : m.dn, score: Math.abs(Math.log(r)) };
  });
  const lipC = (Lm[3 * 13 + 1] + Lm[3 * 14 + 1]) / 2, corner = (Lm[3 * 61 + 1] + Lm[3 * 291 + 1]) / 2;
  const smileDev = (lipC - corner) - ((cy(13) + cy(14)) / 2 - (cy(61) + cy(291)) / 2);
  const open = Math.hypot(Lm[3 * 13] - Lm[3 * 14], Lm[3 * 13 + 1] - Lm[3 * 14 + 1]);
  const smile = Math.max(0, smileDev) + Math.max(0, open - 0.6) * 0.5;
  if (smile > 0.25) traits.push({ k: 'smile', z: 'mouth', ratio: 1 + smile, label: smile > 0.6 ? 'Sourire XXL' : 'Grand sourire', score: Math.min(0.5, smile * 0.4) });
  traits.sort((a, b) => b.score - a.score);
  // Accent automatique : la zone la plus singulière est poussée davantage.
  const zs = {}; for (const z of ZONE_KEYS) zs[z] = 0;
  for (const tr of traits) zs[tr.z] = Math.max(zs[tr.z], tr.score);
  const order = ZONE_KEYS.slice().sort((a, b) => zs[b] - zs[a]);
  const emph = {}; for (const z of ZONE_KEYS) emph[z] = 1;
  emph[order[0]] = 1.6; emph[order[1]] = 1.3;
  if (smile > 0.6) emph.mouth = Math.min(emph.mouth, 1.15);
  const roll = Math.atan2(L[3 * 263 + 1] - L[3 * 33 + 1], L[3 * 263] - L[3 * 33]);
  const yaw = Math.atan2(-R[2][0], Math.hypot(R[0][0], R[1][0]));
  return { L, Lm, D, s, R, t, W, H, traits, emph, roll, yaw, smile };
}

// Déplacements (repère du visage moyen) produits par les réglages.
function modelDisplacements(an, p) {
  const { Lm, D } = an;
  const out = new Float64Array(NV * 3);
  const P = (i, k) => Lm[3 * i + k];
  const cen = (ids) => { const c = [0, 0, 0]; for (const i of ids) for (let k = 0; k < 3; k++) c[k] += P(i, k) / ids.length; return c; };
  const nose = cen([168, 2, 1, 64, 294]), mouth = cen([13, 14, 61, 291]);
  const eyeR = cen([33, 133, 159, 145]), eyeL = cen([362, 263, 386, 374]);
  const yMouth = mouth[1], yChin = P(152, 1), yBrow = (P(105, 1) + P(334, 1)) / 2, yTop = P(10, 1), yNose = P(2, 1);
  const auto = p.auto !== false;
  const emph = ZONE_KEYS.map((z) => (auto ? an.emph[z] : 1));
  const kx = p.exag;
  for (let i = 0; i < NV; i++) {
    const x = P(i, 0), y = P(i, 1), z = P(i, 2);
    let wz = 0;
    for (let g = 0; g < ZONE_KEYS.length; g++) wz += MEMB[g][i] * emph[g];
    let dx = kx * wz * D[3 * i], dy = kx * wz * D[3 * i + 1], dz = kx * wz * D[3 * i + 2];
    const g2 = (c, sx, sy) => Math.exp(-(((x - c[0]) / sx) ** 2) - (((y - c[1]) / sy) ** 2));
    // Nez
    if (p.nose) { const m = g2(nose, 2.2, 3.2) * p.nose * 0.9; dx += m * (x - nose[0]); dy += m * (y - nose[1]); dz += m * (z - nose[2]) * 1.2; }
    // Bouche
    if (p.mouth) { const m = g2(mouth, 3.0, 1.7) * p.mouth * 0.7; dx += m * (x - mouth[0]); dy += m * (y - mouth[1]); }
    // Sourire : coins de la bouche vers le haut et l'extérieur
    if (p.smile) {
      for (const [ci, sg] of [[61, -1], [291, 1]]) {
        const m = g2([P(ci, 0), P(ci, 1)], 1.4, 1.2) * p.smile;
        dx += m * 0.55 * sg; dy -= m * 1.0;
      }
      const lo = g2([P(17, 0), P(17, 1)], 1.6, 0.9) * p.smile; dy += lo * 0.35;
    }
    // Yeux
    if (p.eyes) for (const e of [eyeR, eyeL]) { const m = g2(e, 1.7, 1.1) * p.eyes * 0.8; dx += m * (x - e[0]); dy += m * (y - e[1]); }
    // Sourcils
    if (p.brows) dy -= p.brows * 0.9 * Math.max(MEMB[3][i] * 1.6, 0) * (1 / (1 + MEMB[2][i] * 3));
    // Menton : étire le bas du visage
    if (p.chin && y > yMouth) { const f = (y - yMouth) / (yChin - yMouth); dy += p.chin * 0.38 * (y - yMouth) * Math.min(1.2, f); dz -= p.chin * 0.4 * f * f; }
    // Front : étire le haut du visage
    if (p.forehead && y < yBrow) dy -= p.forehead * 0.45 * (yBrow - y) * Math.min(1, (yBrow - y) / (yBrow - yTop));
    // Mâchoire
    if (p.jaw && y > yNose) { const f = Math.min(1, (y - yNose) / (yChin - yNose)); dx += p.jaw * 0.3 * x * f * f * (1 - 0.6 * Math.exp(-((x / 2) ** 2))); }
    // Joues
    if (p.cheeks) { const m = MEMB[6][i] * p.cheeks; dx += m * 1.1 * Math.sign(x); dz -= m * 0.6; }
    out[3 * i] = dx; out[3 * i + 1] = dy; out[3 * i + 2] = dz;
  }
  return out;
}

// Déplacements des 468 points dans l'image, avec limiteur anti-repli.
export function landmarkTargets(an, p) {
  const md = modelDisplacements(an, p);
  const { s, R, L } = an;
  const img = new Float64Array(NV * 2);
  for (let i = 0; i < NV; i++) {
    const d = [md[3 * i], md[3 * i + 1], md[3 * i + 2]];
    img[2 * i] = s * (R[0][0] * d[0] + R[0][1] * d[1] + R[0][2] * d[2]);
    img[2 * i + 1] = s * (R[1][0] * d[0] + R[1][1] * d[1] + R[1][2] * d[2]);
  }
  // Limiteur : on réduit l'effet tant que des triangles bien de face se retournent
  // (les triangles du contour, vus de biais, peuvent se replier sans dommage).
  const tri = [];
  let areaSum = 0;
  for (let t = 0; t < TRIS.length; t += 3) {
    const a = TRIS[t], b = TRIS[t + 1], c = TRIS[t + 2];
    const ux = L[3 * b] - L[3 * a], uy = L[3 * b + 1] - L[3 * a + 1], uz = L[3 * b + 2] - L[3 * a + 2];
    const vx = L[3 * c] - L[3 * a], vy = L[3 * c + 1] - L[3 * a + 1], vz = L[3 * c + 2] - L[3 * a + 2];
    const A2 = ux * vy - vx * uy, A3 = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, A2);
    if (A3 > 0 && Math.abs(A2) / A3 > 0.55) { tri.push(t, A2); areaSum += Math.abs(A2); }
  }
  const amin = (areaSum / (tri.length / 2)) * 0.2;
  let mu = 1;
  for (let it = 0; it < 12; it++) {
    let flips = 0;
    const X = (i) => L[3 * i] + mu * img[2 * i], Y = (i) => L[3 * i + 1] + mu * img[2 * i + 1];
    for (let k = 0; k < tri.length; k += 2) {
      const t = tri[k], A0 = tri[k + 1]; if (Math.abs(A0) < amin) continue;
      const a = TRIS[t], b = TRIS[t + 1], c = TRIS[t + 2];
      const A1 = (X(b) - X(a)) * (Y(c) - Y(a)) - (X(c) - X(a)) * (Y(b) - Y(a));
      if (A1 / A0 < 0.02) flips++;
    }
    if (flips <= 1) break;
    mu *= 0.88;
  }
  const src = new Float64Array(NV * 2), dst = new Float64Array(NV * 2);
  for (let i = 0; i < NV; i++) {
    src[2 * i] = L[3 * i]; src[2 * i + 1] = L[3 * i + 1];
    dst[2 * i] = L[3 * i] + mu * img[2 * i]; dst[2 * i + 1] = L[3 * i + 1] + mu * img[2 * i + 1];
  }
  return { src, dst, limited: mu < 0.999 };
}

// ---------- Tête entière (cheveux compris) ----------
// mask : confiance « personne » à la taille de l'image (ou null).
export function estimateHead(an, mask) {
  const { L, W, H } = an;
  const pt = (i) => [L[3 * i], L[3 * i + 1]];
  const top = pt(10), chin = pt(152);
  const fh = Math.hypot(top[0] - chin[0], top[1] - chin[1]);
  const u = [(top[0] - chin[0]) / fh, (top[1] - chin[1]) / fh];
  const v = [-u[1], u[0]];
  const fw = Math.hypot(L[3 * 454] - L[3 * 234], L[3 * 454 + 1] - L[3 * 234 + 1]);
  const m = (x, y) => {
    if (!mask) return 0;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= H) return 0;
    return mask[yi * W + xi];
  };
  let hair = 0.36 * fh;
  if (mask) {
    let found = 0.9 * fh;
    for (let tt = 0.05 * fh; tt < 1.1 * fh; tt += 0.01 * fh) {
      let acc = 0;
      for (let k = -2; k <= 2; k++) { const o = k * 0.07 * fw; acc += m(top[0] + u[0] * tt + v[0] * o, top[1] + u[1] * tt + v[1] * o); }
      if (acc / 5 < 0.35) { found = tt; break; }
    }
    hair = Math.min(0.9 * fh, Math.max(0.12 * fh, found));
  }
  const eye = [(L[3 * 33] + L[3 * 263]) / 2, (L[3 * 33 + 1] + L[3 * 263 + 1]) / 2];
  let half = 0.58 * fw;
  if (mask) {
    const ext = [];
    for (const sg of [-1, 1]) {
      let f = 0.85 * fw;
      for (let ss = 0.3 * fw; ss < 1.1 * fw; ss += 0.01 * fw) {
        if (m(eye[0] + v[0] * ss * sg, eye[1] + v[1] * ss * sg) < 0.35) { f = ss; break; }
      }
      ext.push(f);
    }
    half = Math.min(0.85 * fw, Math.max(0.5 * fw, Math.max(...ext)));
  }
  const headTop = [top[0] + u[0] * hair, top[1] + u[1] * hair];
  const hRaw = Math.hypot(headTop[0] - chin[0], headTop[1] - chin[1]) / 2;
  const lat = (eye[0] - chin[0]) * v[0] + (eye[1] - chin[1]) * v[1];
  const c = [chin[0] + u[0] * hRaw + v[0] * lat * 0.5, chin[1] + u[1] * hRaw + v[1] * lat * 0.5];
  const hb = hRaw * 1.03, ha = half * (mask ? 1.1 : 1.12);
  const theta = Math.atan2(v[1], v[0]);
  const N = [chin[0] - u[0] * 0.01 * hb, chin[1] - u[1] * 0.01 * hb];
  const faceC = [(L[3 * 1] + L[3 * 168]) / 2, (L[3 * 1 + 1] + L[3 * 168 + 1]) / 2];
  return { c, ha, hb, theta, N, u, v, fh, fw, faceC, faceR: Math.max(fh, fw) * 0.55 };
}

// Points qui font suivre les cheveux et ancres fixes autour de la tête.
function headRing(head, srcPts, dstPts) {
  const { c, ha, hb, theta } = head;
  const ct = Math.cos(theta), st = Math.sin(theta);
  const at = (a, k) => [c[0] + ct * ha * k * Math.cos(a) - st * hb * k * Math.sin(a), c[1] + st * ha * k * Math.cos(a) + ct * hb * k * Math.sin(a)];
  const S = [], V = [];
  // Contour supérieur de la tête : suit l'ovale du visage le plus proche.
  for (let j = 0; j <= 12; j++) {
    const a = Math.PI + (j / 12) * Math.PI; // de gauche à droite par le haut (y vers le bas)
    const p = at(a, 1.0);
    let best = [], bd = [];
    for (const i of FACE_OVAL) {
      const d = Math.hypot(srcPts[2 * i] - p[0], srcPts[2 * i + 1] - p[1]);
      best.push(i); bd.push(d);
    }
    const ord = best.map((_, k) => k).sort((x, y) => bd[x] - bd[y]).slice(0, 3);
    let dx = 0, dy = 0, ws = 0;
    for (const k of ord) { const i = best[k], wv = 1 / (bd[k] + 1); dx += wv * (dstPts[2 * i] - srcPts[2 * i]); dy += wv * (dstPts[2 * i + 1] - srcPts[2 * i + 1]); ws += wv; }
    S.push(p); V.push([0.85 * dx / ws, 0.85 * dy / ws]);
  }
  for (let j = 0; j < 20; j++) { S.push(at((j / 20) * 2 * Math.PI, 1.6)); V.push([0, 0]); }
  for (let j = 0; j < 12; j++) { S.push(at((j / 12) * 2 * Math.PI + 0.13, 2.35)); V.push([0, 0]); }
  return { S, V };
}

// Spline à plaques minces : déplacement inverse (cible -> source) défini sur les cibles.
function solveTPS(cx0, cy0, sc, pts, vals) {
  const n = pts.length, m = n + 3;
  const A = new Float64Array(m * m), bx = new Float64Array(m), by = new Float64Array(m);
  const X = pts.map((p) => (p[0] - cx0) / sc), Y = pts.map((p) => (p[1] - cy0) / sc);
  const U = (r2) => (r2 > 1e-12 ? 0.5 * r2 * Math.log(r2) : 0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) A[i * m + j] = U((X[i] - X[j]) ** 2 + (Y[i] - Y[j]) ** 2);
    A[i * m + i] += 1e-4;
    A[i * m + n] = 1; A[i * m + n + 1] = X[i]; A[i * m + n + 2] = Y[i];
    A[n * m + i] = 1; A[(n + 1) * m + i] = X[i]; A[(n + 2) * m + i] = Y[i];
    bx[i] = vals[i][0] / sc; by[i] = vals[i][1] / sc;
  }
  // Élimination de Gauss avec pivot partiel.
  for (let k = 0; k < m; k++) {
    let piv = k, pv = Math.abs(A[k * m + k]);
    for (let r = k + 1; r < m; r++) { const v = Math.abs(A[r * m + k]); if (v > pv) { pv = v; piv = r; } }
    if (pv < 1e-14) continue;
    if (piv !== k) {
      for (let c2 = 0; c2 < m; c2++) { const tmp = A[k * m + c2]; A[k * m + c2] = A[piv * m + c2]; A[piv * m + c2] = tmp; }
      let tmp = bx[k]; bx[k] = bx[piv]; bx[piv] = tmp; tmp = by[k]; by[k] = by[piv]; by[piv] = tmp;
    }
    const d = A[k * m + k];
    for (let r = k + 1; r < m; r++) {
      const f = A[r * m + k] / d; if (f === 0) continue;
      for (let c2 = k; c2 < m; c2++) A[r * m + c2] -= f * A[k * m + c2];
      bx[r] -= f * bx[k]; by[r] -= f * by[k];
    }
  }
  const wx = new Float64Array(m), wy = new Float64Array(m);
  for (let k = m - 1; k >= 0; k--) {
    let sx = bx[k], sy = by[k];
    for (let c2 = k + 1; c2 < m; c2++) { sx -= A[k * m + c2] * wx[c2]; sy -= A[k * m + c2] * wy[c2]; }
    const d = A[k * m + k] || 1;
    wx[k] = sx / d; wy[k] = sy / d;
  }
  const ctrl = new Float32Array(2 * n);
  for (let i = 0; i < n; i++) { ctrl[2 * i] = X[i]; ctrl[2 * i + 1] = Y[i]; }
  return { cx: cx0, cy: cy0, sc, n, ctrl, wx: Float32Array.from(wx), wy: Float32Array.from(wy) };
}

// Paramètres complets de la déformation (transmis au worker).
export function buildWarp(an, head, p) {
  const { src, dst, limited } = landmarkTargets(an, p);
  const pts = [], vals = [];
  const minD = head.fw * 0.012;
  for (const i of CTRL) {
    const q = [dst[2 * i], dst[2 * i + 1]];
    if (pts.some((o) => Math.abs(o[0] - q[0]) + Math.abs(o[1] - q[1]) < minD)) continue;
    pts.push(q); vals.push([src[2 * i] - q[0], src[2 * i + 1] - q[1]]);
  }
  const ring = headRing(head, src, dst);
  ring.S.forEach((s0, j) => {
    const q = [s0[0] + ring.V[j][0], s0[1] + ring.V[j][1]];
    pts.push(q); vals.push([-ring.V[j][0], -ring.V[j][1]]);
  });
  const tps = solveTPS(head.c[0], head.c[1], head.hb, pts, vals);
  const macro = makeMacro(head, p);
  const win = { cx: head.c[0], cy: head.c[1], ha: head.ha, hb: head.hb, ct: macro.ct, st: macro.st };
  // Contour réel de la tête après exagération (cheveux + ovale du visage), pour le cadrage.
  const outline = [];
  for (let j = 0; j <= 12; j++) outline.push(ring.S[j][0] + ring.V[j][0], ring.S[j][1] + ring.V[j][1]);
  for (const i of FACE_OVAL) outline.push(dst[2 * i], dst[2 * i + 1]);
  const headTop = [ring.S[6][0] + ring.V[6][0], ring.S[6][1] + ring.V[6][1]];
  return { tps, macro, win, limited, dst, outline, headTop };
}

// Grosse tête et petit corps : la tête est agrandie de M autour du cou, le reste réduit de S.
export function makeMacro(head, p) {
  const M = p.head || 1, S = Math.min(1, p.body || 1);
  return { M, S, Nx: head.N[0], Ny: head.N[1], cx: head.c[0], cy: head.c[1], ha: head.ha, hb: head.hb,
    ct: Math.cos(head.theta), st: Math.sin(head.theta), tau: Math.max(1.0, M / S - 1 + 0.6), tau0: 0.5 * head.hb };
}

// Sens inverse : point de l'image finale -> point de la photo (forme fermée, monotone par rayon).
export function macroInv(mp, x, y, out) {
  const M = mp.M, S = mp.S;
  if (M <= 1.0001 && S >= 0.9999) { out[0] = x; out[1] = y; return; }
  const dx = x - mp.Nx, dy = y - mp.Ny, rho = Math.sqrt(dx * dx + dy * dy);
  if (rho < 1e-6) { out[0] = mp.Nx; out[1] = mp.Ny; return; }
  const ux = dx / rho, uy = dy / rho;
  const ox = mp.Nx - mp.cx, oy = mp.Ny - mp.cy;
  const lox = ox * mp.ct + oy * mp.st, loy = -ox * mp.st + oy * mp.ct;
  const lux = ux * mp.ct + uy * mp.st, luy = -ux * mp.st + uy * mp.ct;
  const ia = 1 / (mp.ha * mp.ha), ib = 1 / (mp.hb * mp.hb);
  const A = lux * lux * ia + luy * luy * ib, B = 2 * (lox * lux * ia + loy * luy * ib), C = lox * lox * ia + loy * loy * ib - 1;
  const r1 = (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A);
  const r2 = r1 * (1 + mp.tau) + mp.tau0, a = M * r1, b = S * r2;
  let r;
  if (rho <= a) r = rho / M;
  else if (rho >= b) r = rho / S;
  else {
    const hh = b - a, t = (rho - a) / hh, t2 = t * t, t3 = t2 * t;
    r = (2 * t3 - 3 * t2 + 1) * r1 + (t3 - 2 * t2 + t) * hh / M + (-2 * t3 + 3 * t2) * r2 + (t3 - t2) * hh / S;
  }
  out[0] = mp.Nx + ux * r; out[1] = mp.Ny + uy * r;
}

// Sens direct (photo -> image finale), par dichotomie le long du rayon issu du cou.
export function macroForward(mp, x, y) {
  const dx = x - mp.Nx, dy = y - mp.Ny, d = Math.hypot(dx, dy);
  if (d < 1e-6) return [x, y];
  const ux = dx / d, uy = dy / d, o = [0, 0];
  let lo = 0, hi = d * Math.max(mp.M, 1 / mp.S) * 1.5 + 1;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    macroInv(mp, mp.Nx + ux * m, mp.Ny + uy * m, o);
    if (Math.hypot(o[0] - mp.Nx, o[1] - mp.Ny) < d) lo = m; else hi = m;
  }
  const r = (lo + hi) / 2;
  return [mp.Nx + ux * r, mp.Ny + uy * r];
}

// Cadrage autour de la tête agrandie. aspect = largeur / hauteur, zoom 0 (serré) à 1 (large).
export function computeCrop(head, mp, aspect, zoom, W, H, outline, topPad = 0) {
  const M = mp.M;
  const c = macroForward(mp, head.c[0], head.c[1]);
  const ha = head.ha * M, hb = head.hb * M;
  const ct = Math.cos(head.theta), st = Math.sin(head.theta);
  const bw0 = Math.sqrt((ha * ct) ** 2 + (hb * st) ** 2), bh0 = Math.sqrt((ha * st) ** 2 + (hb * ct) ** 2);
  let top = c[1] - bh0, bot = c[1] + bh0, left = c[0] - bw0, right = c[0] + bw0;
  if (outline) {
    for (let i = 0; i < outline.length; i += 2) {
      const f = macroForward(mp, outline[i], outline[i + 1]);
      if (f[1] < top) top = f[1]; if (f[1] > bot) bot = f[1];
      if (f[0] < left) left = f[0]; if (f[0] > right) right = f[0];
    }
  }
  const bh = (bot - top) / 2, bw = Math.max(c[0] - left, right - c[0]);
  const frac = 0.62 - zoom * 0.27;
  let h = (2 * bh) / frac, w = h * aspect;
  if (w < bw * 2.2) { w = bw * 2.2; h = w / aspect; }
  let y = top - h * (0.06 + zoom * 0.05 + topPad);
  // Bas de la photo une fois le corps réduit : on ne descend pas au-delà.
  const bottom = macroForward(mp, head.N[0], H)[1];
  if (y + h > bottom + h * 0.02) y = Math.max(bottom + h * 0.02 - h, top - h * 0.3);
  const x = (left + right) / 2 - w / 2;
  return { x, y, w, h };
}
