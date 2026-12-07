// Worker de rendu : déformation de la photo, fond, style pictural et réglages.
// Tout est calculé en JavaScript sur des tableaux de pixels (aucune dépendance au GPU).
import { macroInv } from './geometry.js';

let SRC = null;   // { w, h, data: Uint8ClampedArray RGBA }
let MASK = null;  // Float32Array w*h : confiance « personne », affinée
let BLUR = null;  // { w, h, s, r, g, b } version floue et réduite (fond flou, extension)
let cacheA = null, cacheB = null;

self.onmessage = (e) => {
  const m = e.data;
  try {
    if (m.type === 'source') {
      setSource(m);
      self.postMessage({ type: 'sourceReady', id: m.id });
    } else if (m.type === 'render') {
      const res = render(m);
      self.postMessage(res, [res.rgba, res.mask]);
    }
  } catch (err) {
    self.postMessage({ type: 'error', id: m.id, message: String((err && err.stack) || err) });
  }
};

// ---------- Outils ----------
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function boxMean(src, w, h, r, out, tmp, acc) {
  if (r < 1) { out.set(src); return out; }
  const inv = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) {
    const o = y * w; let s = 0;
    for (let x = -r; x <= r; x++) s += src[o + (x < 0 ? 0 : x >= w ? w - 1 : x)];
    for (let x = 0; x < w; x++) {
      tmp[o + x] = s * inv;
      const xa = x + r + 1, xs = x - r;
      s += src[o + (xa >= w ? w - 1 : xa)] - src[o + (xs < 0 ? 0 : xs)];
    }
  }
  acc.fill(0);
  for (let y = -r; y <= r; y++) { const o = (y < 0 ? 0 : y >= h ? h - 1 : y) * w; for (let x = 0; x < w; x++) acc[x] += tmp[o + x]; }
  for (let y = 0; y < h; y++) {
    const o = y * w, ya = y + r + 1, ys = y - r;
    const oa = (ya >= h ? h - 1 : ya) * w, os = (ys < 0 ? 0 : ys) * w;
    for (let x = 0; x < w; x++) { out[o + x] = acc[x] * inv; acc[x] += tmp[oa + x] - tmp[os + x]; }
  }
  return out;
}

class Ctx {
  constructor(w, h) { this.w = w; this.h = h; this.tmp = new Float32Array(w * h); this.acc = new Float32Array(w); }
  box(src, r, out) { return boxMean(src, this.w, this.h, r, out || new Float32Array(this.w * this.h), this.tmp, this.acc); }
  gauss(src, sigma, out) {
    const r = Math.max(1, Math.round((Math.sqrt(4 * sigma * sigma + 1) - 1) / 2));
    const a = this.box(src, r, out);
    const b = this.box(a, r);
    return this.box(b, r, a);
  }
}

function lum(R, G, B) {
  const L = new Float32Array(R.length);
  for (let i = 0; i < R.length; i++) L[i] = 0.299 * R[i] + 0.587 * G[i] + 0.114 * B[i];
  return L;
}

// Bruit de valeur lissé (texture de toile, de papier, fonds marbrés).
function hash(x, y, s) { let n = (x * 374761393 + y * 668265263 + s * 982451653) | 0; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return (n & 0xffff) / 65535; }
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// ---------- Source ----------
function setSource(m) {
  SRC = { w: m.w, h: m.h, data: new Uint8ClampedArray(m.rgba) };
  cacheA = cacheB = null;
  const { w, h, data } = SRC;
  // Version réduite et floue : extension du décor et fond flou.
  const s = Math.max(1, Math.round(Math.max(w, h) / 360));
  const bw = Math.ceil(w / s), bh = Math.ceil(h / s);
  const r = new Float32Array(bw * bh), g = new Float32Array(bw * bh), b = new Float32Array(bw * bh);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    let sr = 0, sg = 0, sb = 0, n = 0;
    for (let yy = y * s; yy < Math.min(h, y * s + s); yy++) for (let xx = x * s; xx < Math.min(w, x * s + s); xx++) {
      const o = 4 * (yy * w + xx); sr += data[o]; sg += data[o + 1]; sb += data[o + 2]; n++;
    }
    const o = y * bw + x; r[o] = sr / n / 255; g[o] = sg / n / 255; b[o] = sb / n / 255;
  }
  const c = new Ctx(bw, bh);
  const sig = Math.max(bw, bh) * 0.012;
  BLUR = { w: bw, h: bh, s, r: c.gauss(r, sig), g: c.gauss(g, sig), b: c.gauss(b, sig) };
  // Masque : affiné avec un filtre guidé par la luminance pour suivre les cheveux.
  MASK = null;
  if (m.mask) {
    const p = new Float32Array(m.mask);
    const N = w * h, I = new Float32Array(N);
    for (let i = 0; i < N; i++) I[i] = (0.299 * data[4 * i] + 0.587 * data[4 * i + 1] + 0.114 * data[4 * i + 2]) / 255;
    const k = new Ctx(w, h), rad = Math.max(2, Math.round(Math.max(w, h) * 0.006)), eps = 2e-3;
    const mI = k.box(I, rad), mp = k.box(p, rad);
    const t = new Float32Array(N);
    for (let i = 0; i < N; i++) t[i] = I[i] * I[i];
    const cII = k.box(t, rad);
    for (let i = 0; i < N; i++) t[i] = I[i] * p[i];
    const cIp = k.box(t, rad);
    const a = new Float32Array(N), bb = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const va = cII[i] - mI[i] * mI[i], cv = cIp[i] - mI[i] * mp[i];
      a[i] = cv / (va + eps); bb[i] = mp[i] - a[i] * mI[i];
    }
    const ma = k.box(a, rad, mI), mb = k.box(bb, rad, mp);
    for (let i = 0; i < N; i++) p[i] = smooth(0.2, 0.8, ma[i] * I[i] + mb[i]);
    MASK = p;
  }
}

function sampleBlur(x, y, out) {
  const { w, h, s, r, g, b } = BLUR;
  let fx = x / s - 0.5, fy = y / s - 0.5;
  fx = fx < 0 ? 0 : fx > w - 1.001 ? w - 1.001 : fx; fy = fy < 0 ? 0 : fy > h - 1.001 ? h - 1.001 : fy;
  const x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0, o = y0 * w + x0;
  const k00 = (1 - tx) * (1 - ty), k10 = tx * (1 - ty), k01 = (1 - tx) * ty, k11 = tx * ty;
  out[0] = r[o] * k00 + r[o + 1] * k10 + r[o + w] * k01 + r[o + w + 1] * k11;
  out[1] = g[o] * k00 + g[o + 1] * k10 + g[o + w] * k01 + g[o + w + 1] * k11;
  out[2] = b[o] * k00 + b[o + 1] * k10 + b[o + w] * k01 + b[o + w + 1] * k11;
}

// ---------- Déformation ----------
function tpsDisp(t, wn, x, y, out) {
  const lx = (x - wn.cx) * wn.ct + (y - wn.cy) * wn.st, ly = -(x - wn.cx) * wn.st + (y - wn.cy) * wn.ct;
  const rho = Math.sqrt((lx / wn.ha) ** 2 + (ly / wn.hb) ** 2);
  const wv = 1 - smooth(1.45, 2.2, rho);
  if (wv <= 0) { out[0] = 0; out[1] = 0; return; }
  const X = (x - t.cx) / t.sc, Y = (y - t.cy) / t.sc, n = t.n, c = t.ctrl, wx = t.wx, wy = t.wy;
  let vx = wx[n] + wx[n + 1] * X + wx[n + 2] * Y, vy = wy[n] + wy[n + 1] * X + wy[n + 2] * Y;
  for (let i = 0; i < n; i++) {
    const ddx = X - c[2 * i], ddy = Y - c[2 * i + 1], r2 = ddx * ddx + ddy * ddy;
    if (r2 > 1e-12) { const u = 0.5 * r2 * Math.log(r2); vx += wx[i] * u; vy += wy[i] * u; }
  }
  out[0] = vx * t.sc * wv; out[1] = vy * t.sc * wv;
}

// Étape A : photo déformée + fond, en plans flottants R, G, B et masque M.
function stageA(m) {
  const { outW: w, outH: h, crop, warp, bg } = m;
  const N = w * h, R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), M = new Float32Array(N);
  const step = m.step || 6, gw = Math.ceil((w - 1) / step) + 2, gh = Math.ceil((h - 1) / step) + 2;
  const GX = new Float32Array(gw * gh), GY = new Float32Array(gw * gh);
  const sc = crop.w / w, q = [0, 0], d = [0, 0];
  const ident = !warp;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const X = crop.x + (i * step + 0.5) * sc, Y = crop.y + (j * step + 0.5) * sc;
    if (ident) { q[0] = X; q[1] = Y; d[0] = d[1] = 0; } else { macroInv(warp.macro, X, Y, q); tpsDisp(warp.tps, warp.win, q[0], q[1], d); }
    GX[j * gw + i] = q[0] + d[0] - 0.5; GY[j * gw + i] = q[1] + d[1] - 0.5;
  }
  const { w: SW, h: SH, data } = SRC;
  const band = Math.max(SW, SH) * 0.015, fade = Math.max(SW, SH) * 0.05, fill = [0, 0, 0];
  const mode = MASK ? bg.mode : 'photo';
  const c1 = bg.c1 || [0.9, 0.85, 0.7], c2 = bg.c2 || [0.4, 0.2, 0.2];
  const fx0 = m.face.x, fy0 = m.face.y - m.face.r * 0.4, diag = Math.hypot(w, h) * 0.6;
  const seed = 7;
  for (let y = 0; y < h; y++) {
    const gyf = y / step, gj = gyf | 0, ty = gyf - gj, row0 = gj * gw, row1 = row0 + gw;
    for (let x = 0; x < w; x++) {
      const gxf = x / step, gi = gxf | 0, tx = gxf - gi;
      const a0 = row0 + gi, a1 = row1 + gi;
      const sx = (GX[a0] * (1 - tx) + GX[a0 + 1] * tx) * (1 - ty) + (GX[a1] * (1 - tx) + GX[a1 + 1] * tx) * ty;
      const sy = (GY[a0] * (1 - tx) + GY[a0 + 1] * tx) * (1 - ty) + (GY[a1] * (1 - tx) + GY[a1 + 1] * tx) * ty;
      // Photo (bilinéaire, coordonnées bornées)
      const cxp = sx < 0 ? 0 : sx > SW - 1.001 ? SW - 1.001 : sx, cyp = sy < 0 ? 0 : sy > SH - 1.001 ? SH - 1.001 : sy;
      const x0 = cxp | 0, y0 = cyp | 0, fx = cxp - x0, fy = cyp - y0;
      const p00 = (y0 * SW + x0), p10 = p00 + 1, p01 = p00 + SW, p11 = p01 + 1;
      const k00 = (1 - fx) * (1 - fy), k10 = fx * (1 - fy), k01 = (1 - fx) * fy, k11 = fx * fy;
      let r = (data[4 * p00] * k00 + data[4 * p10] * k10 + data[4 * p01] * k01 + data[4 * p11] * k11) / 255;
      let g = (data[4 * p00 + 1] * k00 + data[4 * p10 + 1] * k10 + data[4 * p01 + 1] * k01 + data[4 * p11 + 1] * k11) / 255;
      let b = (data[4 * p00 + 2] * k00 + data[4 * p10 + 2] * k10 + data[4 * p01 + 2] * k01 + data[4 * p11 + 2] * k11) / 255;
      let mk = MASK ? MASK[p00] * k00 + MASK[p10] * k10 + MASK[p01] * k01 + MASK[p11] * k11 : 1;
      // Hors de la photo : décor prolongé en flou ; la silhouette s'estompe vers les bords.
      const sd = Math.max(-sx, sx - (SW - 1), -sy, sy - (SH - 1));
      if (sd > -band) {
        const t = smooth(-band, band, sd);
        sampleBlur(sx + 0.5, sy + 0.5, fill);
        r += (fill[0] - r) * t; g += (fill[1] - g) * t; b += (fill[2] - b) * t;
      }
      if (MASK) mk *= smooth(0, fade, Math.min(sx, SW - 1 - sx)) * smooth(0, fade * 1.6, SH - 1 - sy) * smooth(0, fade * 0.5, sy);
      if (mode !== 'photo') {
        let br, bgc, bb;
        if (mode === 'blur') { sampleBlur(sx + 0.5, sy + 0.5, fill); br = fill[0]; bgc = fill[1]; bb = fill[2]; }
        else {
          const dx = x - fx0, dy = y - fy0, rr = Math.sqrt(dx * dx + dy * dy) / diag;
          let t;
          if (mode === 'rays') {
            const ang = Math.atan2(dy, dx), k = 0.5 + 0.5 * Math.cos(ang * 18);
            t = 0.25 + 0.5 * smooth(0.42, 0.58, k) + rr * 0.35;
          } else {
            t = smooth(0, 1.15, rr) + (vnoise(x / (w * 0.09), y / (w * 0.09), seed) - 0.5) * 0.22 + (vnoise(x / (w * 0.025), y / (w * 0.025), seed + 1) - 0.5) * 0.06;
          }
          t = clamp01(t);
          br = c1[0] + (c2[0] - c1[0]) * t; bgc = c1[1] + (c2[1] - c1[1]) * t; bb = c1[2] + (c2[2] - c1[2]) * t;
        }
        r = br + (r - br) * mk; g = bgc + (g - bgc) * mk; b = bb + (b - bb) * mk;
      }
      const o = y * w + x;
      R[o] = r; G[o] = g; B[o] = b; M[o] = mk;
    }
  }
  return { R, G, B, M, w, h };
}

// ---------- Styles ----------
// Kuwahara lissé : moyenne des 4 quadrants pondérée par l'inverse de leur variance.
function kuwahara(c, R, G, B, L, rad) {
  const { w, h } = c, N = w * h;
  const L2 = new Float32Array(N);
  for (let i = 0; i < N; i++) L2[i] = L[i] * L[i];
  const half = rad >> 1;
  const mR = c.box(R, half), mG = c.box(G, half), mB = c.box(B, half), mL = c.box(L, half), mL2 = c.box(L2, half);
  const oR = new Float32Array(N), oG = new Float32Array(N), oB = new Float32Array(N);
  const off = half + 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let sw = 0, sr = 0, sg = 0, sb = 0;
    for (let q = 0; q < 4; q++) {
      let xx = x + (q & 1 ? off : -off), yy = y + (q & 2 ? off : -off);
      xx = xx < 0 ? 0 : xx >= w ? w - 1 : xx; yy = yy < 0 ? 0 : yy >= h ? h - 1 : yy;
      const o = yy * w + xx, v = Math.max(0, mL2[o] - mL[o] * mL[o]);
      const wt = 1 / ((v + 2e-4) * (v + 2e-4));
      sw += wt; sr += wt * mR[o]; sg += wt * mG[o]; sb += wt * mB[o];
    }
    const o = y * w + x;
    oR[o] = sr / sw; oG[o] = sg / sw; oB[o] = sb / sw;
  }
  return [oR, oG, oB];
}

function saturate(R, G, B, s, i) {
  const l = 0.299 * R[i] + 0.587 * G[i] + 0.114 * B[i];
  R[i] = l + (R[i] - l) * s; G[i] = l + (G[i] - l) * s; B[i] = l + (B[i] - l) * s;
}

function stageB(A, m) {
  const { w, h } = A, N = w * h, c = new Ctx(w, h);
  const f = m.face, base = Math.max(0.6, f.r / 180);
  const R = Float32Array.from(A.R), G = Float32Array.from(A.G), B = Float32Array.from(A.B);
  const style = m.style || 'studio';
  if (style === 'studio' || style === 'vintage') {
    const L = lum(R, G, B), rad = Math.max(2, Math.round(3.5 * base)), eps = 0.0022;
    const mI = c.box(L, rad), t = new Float32Array(N);
    for (let i = 0; i < N; i++) t[i] = L[i] * L[i];
    const vI = c.box(t, rad);
    for (let i = 0; i < N; i++) vI[i] -= mI[i] * mI[i];
    const S = [R, G, B].map((P) => {
      const mp = c.box(P, rad);
      for (let i = 0; i < N; i++) t[i] = L[i] * P[i];
      const cIp = c.box(t, rad);
      const a = new Float32Array(N);
      for (let i = 0; i < N; i++) { a[i] = (cIp[i] - mI[i] * mp[i]) / (vI[i] + eps); mp[i] = mp[i] - a[i] * mI[i]; }
      const ma = c.box(a, rad), mb = c.box(mp, rad, cIp);
      for (let i = 0; i < N; i++) a[i] = ma[i] * L[i] + mb[i];
      return a;
    });
    const g1 = c.gauss(L, 0.9 * base), g2 = c.gauss(L, 9 * base);
    const bloom = new Float32Array(N);
    for (let i = 0; i < N; i++) bloom[i] = Math.max(0, L[i] - 0.68);
    const bl = c.gauss(bloom, 6 * base);
    for (let i = 0; i < N; i++) {
      const det = (L[i] - g1[i]) * 0.55 + (L[i] - g2[i]) * 0.45 + bl[i] * 0.35;
      R[i] = S[0][i] + det; G[i] = S[1][i] + det; B[i] = S[2][i] + det;
      saturate(R, G, B, style === 'vintage' ? 0.35 : 1.14, i);
      if (style === 'vintage') {
        const l = 0.299 * R[i] + 0.587 * G[i] + 0.114 * B[i];
        R[i] = R[i] * 0.55 + (l * 1.08 + 0.05) * 0.45; G[i] = G[i] * 0.55 + (l * 0.96 + 0.03) * 0.45; B[i] = B[i] * 0.55 + (l * 0.78) * 0.45;
      }
    }
  } else if (style === 'oil') {
    const L = lum(R, G, B);
    const r1 = Math.max(2, Math.round(3 * base)), r2 = Math.max(3, Math.round(6.5 * base));
    const K1 = kuwahara(c, R, G, B, L, r1);
    const K2 = kuwahara(c, R, G, B, L, r2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, dd = Math.hypot(x - f.x, (y - f.y) * 0.85) / f.r, t = smooth(0.95, 1.9, dd);
      R[i] = K1[0][i] + (K2[0][i] - K1[0][i]) * t; G[i] = K1[1][i] + (K2[1][i] - K1[1][i]) * t; B[i] = K1[2][i] + (K2[2][i] - K1[2][i]) * t;
    }
    const H = c.gauss(lum(R, G, B), 1.1 * base);
    const per = Math.max(3, 3.2 * base);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = H[i + 1] - H[i - 1], gy = H[i + w] - H[i - w];
      const relief = (-gx * 0.7 - gy * 0.7) * 2.2;
      const weave = (Math.sin(x * 6.283 / per) * Math.sin(y * 6.283 / per)) * 0.5 + (hash(x, y, 3) - 0.5) * 0.6;
      const k = 1 + relief - weave * 0.035;
      R[i] = R[i] * k * 1.03; G[i] = G[i] * k; B[i] = B[i] * k * 0.94;
      saturate(R, G, B, 1.2, i);
    }
  } else if (style === 'aquarelle' || style === 'fusain') {
    const L = lum(R, G, B), inv = new Float32Array(N);
    for (let i = 0; i < N; i++) inv[i] = 1 - L[i];
    const bi = c.gauss(inv, (style === 'fusain' ? 2.6 : 2.0) * base);
    const sk = new Float32Array(N);
    const gam = style === 'fusain' ? 2.4 : 1.7;
    for (let i = 0; i < N; i++) sk[i] = Math.pow(Math.min(1, L[i] / Math.max(1e-3, 1 - bi[i])), gam);
    let K = null;
    if (style === 'aquarelle') {
      K = kuwahara(c, R, G, B, L, Math.max(3, Math.round(5 * base)));
      const KL = lum(K[0], K[1], K[2]), KB = c.gauss(KL, 2.5 * base);
      for (let i = 0; i < N; i++) {
        const edge = clamp01(Math.abs(KL[i] - KB[i]) * 5);
        for (const P of K) P[i] = 1 - (1 - P[i]) * 0.78 * (1 + edge * 0.6);
      }
    }
    const hp = Math.max(3, 4.5 * base);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const paper = 0.965 + (vnoise(x / (3 * base), y / (3 * base), 5) - 0.5) * 0.05 + (hash(x, y, 9) - 0.5) * 0.03;
      let v = sk[i];
      if (style === 'fusain') {
        const hatch = 0.5 + 0.5 * Math.sin((x + y) * 6.283 / hp);
        const hatch2 = 0.5 + 0.5 * Math.sin((x - y) * 6.283 / hp);
        if (L[i] < 0.5) v *= 0.82 + 0.18 * hatch;
        if (L[i] < 0.28) v *= 0.82 + 0.18 * hatch2;
        const bgk = 0.35 + 0.65 * A.M[i];
        v = 1 - (1 - v) * bgk;
        R[i] = v * paper; G[i] = v * paper * 0.985; B[i] = v * paper * 0.95;
      } else {
        const lines = 0.22 + 0.78 * v, bgk = 0.3 + 0.7 * A.M[i];
        R[i] = (1 - (1 - K[0][i] * lines) * bgk) * paper;
        G[i] = (1 - (1 - K[1][i] * lines) * bgk) * paper * 0.99;
        B[i] = (1 - (1 - K[2][i] * lines) * bgk) * paper * 0.96;
      }
    }
  } else if (style === 'bd') {
    const L0 = lum(R, G, B);
    const K = kuwahara(c, R, G, B, L0, Math.max(2, Math.round(3 * base)));
    const KL = lum(K[0], K[1], K[2]);
    const s1 = 0.85 * base, g1 = c.gauss(L0, s1), g2 = c.gauss(L0, s1 * 1.6);
    const cell = Math.max(4, 5.5 * base), levels = 5;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, l = Math.max(1e-3, KL[i]);
      const qv = l * levels, fl = Math.floor(qv), lq = Math.min(1, (fl + smooth(0.3, 0.7, qv - fl)) / levels + 0.06);
      let r = K[0][i] * lq / l, g = K[1][i] * lq / l, b = K[2][i] * lq / l;
      const dog = g1[i] - 0.985 * g2[i];
      const ink = dog >= 0 ? 1 : 1 + Math.tanh(dog * 75);
      let ht = 1;
      if (lq < 0.5) {
        const u = (x + y) * 0.7071 / cell, v = (x - y) * 0.7071 / cell;
        const du = u - Math.round(u), dv = v - Math.round(v), dist = Math.sqrt(du * du + dv * dv);
        const rad = Math.sqrt((0.5 - lq) / 0.5) * 0.48;
        ht = dist < rad ? 0.62 : 1;
      }
      const k = clamp01(ink) * ht;
      r *= k; g *= k; b *= k;
      const lm = 0.299 * r + 0.587 * g + 0.114 * b;
      R[i] = lm + (r - lm) * 1.4; G[i] = lm + (g - lm) * 1.4; B[i] = lm + (b - lm) * 1.4;
    }
  }
  return { R, G, B, w, h };
}

// Étape C : réglages (lumière, contraste, saturation, chaleur, netteté, vignette, grain).
function stageC(Bst, A, m) {
  const { w, h, R, G, B } = Bst, N = w * h;
  const a = m.adj || {}, out = new Uint8ClampedArray(N * 4);
  const bright = (a.bright || 0) * 0.25, contrast = 1 + (a.contrast || 0) * 0.6, sat = 1 + (a.sat || 0) * 0.8;
  const warm = (a.warm || 0) * 0.08, vig = 0.15 + (a.vignette || 0) * 0.6, grain = (a.grain || 0) * 0.12, sharp = (a.sharp || 0) * 1.6;
  let SL = null;
  if (sharp > 0.01) { const c = new Ctx(w, h), L = lum(R, G, B); const bl = c.gauss(L, Math.max(0.8, m.face.r / 180)); SL = L; for (let i = 0; i < N; i++) SL[i] = (L[i] - bl[i]) * sharp; }
  const cx = w / 2, cy = h * 0.45, rd = Math.hypot(w, h) * 0.55;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    let r = R[i], g = G[i], b = B[i];
    if (SL) { r += SL[i]; g += SL[i]; b += SL[i]; }
    r += bright; g += bright; b += bright;
    r = (r - 0.5) * contrast + 0.5; g = (g - 0.5) * contrast + 0.5; b = (b - 0.5) * contrast + 0.5;
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    r = l + (r - l) * sat + warm; g = l + (g - l) * sat + warm * 0.25; b = l + (b - l) * sat - warm;
    const dv = Math.hypot(x - cx, y - cy) / rd, vk = 1 - vig * smooth(0.55, 1.15, dv);
    r *= vk; g *= vk; b *= vk;
    if (grain > 0) { const n = (hash(x, y, 77) - 0.5) * grain; r += n; g += n; b += n; }
    const o = 4 * i;
    out[o] = r * 255 + 0.5; out[o + 1] = g * 255 + 0.5; out[o + 2] = b * 255 + 0.5; out[o + 3] = 255;
  }
  return out;
}

function render(m) {
  let A, Bs;
  if (m.export) {
    A = stageA(m); Bs = stageB(A, m);
  } else {
    if (!cacheA || cacheA.key !== m.keyA) { cacheA = { key: m.keyA, v: stageA(m) }; cacheB = null; }
    A = cacheA.v;
    const kb = m.keyA + '|' + m.keyB;
    if (!cacheB || cacheB.key !== kb) cacheB = { key: kb, v: stageB(A, m) };
    Bs = cacheB.v;
  }
  const rgba = stageC(Bs, A, m);
  const mask = new Uint8ClampedArray(A.w * A.h);
  for (let i = 0; i < mask.length; i++) mask[i] = A.M[i] * 255 + 0.5;
  return { type: 'done', id: m.id, w: A.w, h: A.h, rgba: rgba.buffer, mask: mask.buffer };
}
