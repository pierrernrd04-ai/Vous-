/* FORGE · Moteur d'animation des exercices
   Mannequin vectoriel (SVG) animé par images clés et cinématique inverse à 2 segments.
   Chaque exercice est une suite de poses ; les segments des muscles qui travaillent s'allument. */
(() => {
  'use strict';
  const F = 200;                                   // ligne du sol
  const T = 56, NK = 8, UA = 31, FA = 29, TH = 44, SH = 42, FT = 13;
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const P = (x, y) => ({ x, y });
  const dv = (a, l) => P(Math.cos(a * D2R) * l, Math.sin(a * D2R) * l);
  const add = (a, b) => P(a.x + b.x, a.y + b.y);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) * R2D;
  const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // ---------- cinématique ----------
  function ik(A, C, l1, l2, s) {
    const dx = C.x - A.x, dy = C.y - A.y;
    let d = Math.hypot(dx, dy) || 1e-3;
    const ux = dx / d, uy = dy / d;
    d = clamp(d, Math.abs(l1 - l2) + 0.05, l1 + l2 - 0.05);
    const a = Math.atan2(uy, ux);
    const b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    return [P(A.x + Math.cos(a + s * b) * l1, A.y + Math.sin(a + s * b) * l1), P(A.x + ux * d, A.y + uy * d)];
  }
  function limb(J, root, spec, l1, l2, s, kb, kc, sc) {
    if (!spec) return;
    l1 *= sc; l2 *= sc;
    if (spec.x != null) { const r = ik(root, spec, l1, l2, s); J[kb] = r[0]; J[kc] = r[1]; }
    else { J[kb] = add(root, dv(spec.u, l1)); J[kc] = add(J[kb], dv(spec.f != null ? spec.f : spec.k, l2)); }
  }
  function rotAll(J, deg, c) {
    const co = Math.cos(deg * D2R), si = Math.sin(deg * D2R);
    for (const k in J) { const q = J[k], x = q.x - c.x, y = q.y - c.y; J[k] = P(c.x + x * co - y * si, c.y + x * si + y * co); }
  }
  const armAng = (sh, W, s) => { const [B, C] = ik(sh, W, UA, FA, s); return { u: ang(sh, B), f: ang(B, C) }; };

  // Vue de profil (le mannequin regarde vers la droite)
  function buildSide(p) {
    const J = {};
    let hip, sh;
    if (p.root === 'sh') { sh = P(p.sx, p.sy); hip = add(sh, dv(p.ta + 180, T)); }
    else { hip = P(p.hx, p.hy); sh = add(hip, dv(p.ta, T)); }
    const cv = (p.cv || 0) * 12, n = dv(p.ta - 90, 1);
    J.hip = hip; J.sh = sh;
    J.mid = P((hip.x + sh.x) / 2 + n.x * cv, (hip.y + sh.y) / 2 + n.y * cv);
    const nd = p.cv ? (ang(J.mid, sh) + p.ta) / 2 : p.ta;
    J.neck = add(sh, dv(nd, NK));
    J.head = add(J.neck, dv(nd + (p.hd || 0), 12));
    const sa = p.sa != null ? p.sa : 1, sl = p.sl != null ? p.sl : -1;
    limb(J, sh, p.an, UA, FA, p.saN != null ? p.saN : sa, 'elN', 'wrN', p.asN != null ? p.asN : 1);
    limb(J, sh, p.af, UA, FA, p.saF != null ? p.saF : sa, 'elF', 'wrF', p.asF != null ? p.asF : 1);
    limb(J, hip, p.ln, TH, SH, p.slN != null ? p.slN : sl, 'knN', 'anN', p.lsN != null ? p.lsN : 1);
    limb(J, hip, p.lf, TH, SH, p.slF != null ? p.slF : sl, 'knF', 'anF', p.lsF != null ? p.lsF : 1);
    if (J.anN && p.fn != null) J.toN = add(J.anN, dv(p.fn, FT * (p.lsN || 1)));
    if (J.anF && p.ff != null) J.toF = add(J.anF, dv(p.ff, FT * (p.lsF || 1)));
    if (p.rot) rotAll(J, p.rot, P(p.px, p.py));
    return J;
  }

  // Vue de face (ou de dessus pour les exercices allongés)
  function buildFront(p) {
    const J = {};
    const cx = p.cx, sy = p.sy, hy = p.hy, hx = cx + (p.hdx || 0);
    const sw = p.sw != null ? p.sw : 21, hw = p.hw != null ? p.hw : 12, t = (p.tilt || 0) * D2R;
    J.shL = P(cx - sw * Math.cos(t), sy - sw * Math.sin(t));
    J.shR = P(cx + sw * Math.cos(t), sy + sw * Math.sin(t));
    J.hipL = P(hx - hw, hy); J.hipR = P(hx + hw, hy);
    const wy = sy + (hy - sy) * 0.62, wx = cx + (hx - cx) * 0.62, ww = ((sw + hw) / 2 - 2.5) * (p.wst != null ? p.wst : 1);
    J.waL = P(wx - ww, wy); J.waR = P(wx + ww, wy);
    J.sm = P(cx, sy);
    const hd = p.hd || { x: 0, y: -20 };
    J.head = P(cx + hd.x, sy + hd.y);
    J.neck = P(cx + hd.x * 0.5, sy + hd.y * 0.5);
    limb(J, J.shL, p.aL, UA, FA, p.saL != null ? p.saL : 1, 'elL', 'wrL', p.asL != null ? p.asL : 1);
    limb(J, J.shR, p.aR, UA, FA, p.saR != null ? p.saR : -1, 'elR', 'wrR', p.asR != null ? p.asR : 1);
    limb(J, J.hipL, p.lL, TH, SH, p.slL != null ? p.slL : 1, 'knL', 'anL', p.lsL != null ? p.lsL : 1);
    limb(J, J.hipR, p.lR, TH, SH, p.slR != null ? p.slR : -1, 'knR', 'anR', p.lsR != null ? p.lsR : 1);
    if (J.anL && p.fL != null) J.toL = add(J.anL, dv(p.fL, 9 * (p.lsL || 1)));
    if (J.anR && p.fR != null) J.toR = add(J.anR, dv(p.fR, 9 * (p.lsR || 1)));
    if (p.rot) rotAll(J, p.rot, P(p.px, p.py));
    return J;
  }

  // ---------- interpolation ----------
  const ANG = new Set(['ta', 'hd', 'u', 'f', 'k', 'fn', 'ff', 'fL', 'fR', 'tilt', 'rot']);
  const DISC = new Set(['sa', 'sl', 'saN', 'saF', 'slN', 'slF', 'saL', 'saR', 'slL', 'slR', 'root']);
  function mix(a, b, t, key) {
    if (typeof a === 'number' && typeof b === 'number') {
      if (DISC.has(key)) return t < 0.5 ? a : b;
      if (ANG.has(key)) { const d = (((b - a) % 360) + 540) % 360 - 180; return a + d * t; }
      return a + (b - a) * t;
    }
    if (a && typeof a === 'object' && b && typeof b === 'object') {
      const o = {};
      for (const k in a) o[k] = k in b ? mix(a[k], b[k], t, k) : a[k];
      return o;
    }
    return t < 0.5 ? a : b;
  }
  const EASE = {
    io: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t),
    out: (t) => 1 - (1 - t) * (1 - t),
    in: (t) => t * t,
    lin: (t) => t,
  };

  // ---------- bibliothèque de poses ----------
  function pushGeom(o = {}) {
    const fh = o.footH || 0, hh = o.handH || 0, knees = !!o.knees;
    const A = P(o.ax != null ? o.ax : 66, F - fh - 12);
    const piv = knees ? P(A.x + 52, F - 6) : A;
    const R = knees ? 100 : 142, Rh = R - T;
    const thAt = (y) => Math.asin(clamp((piv.y - y) / R, -1, 1)) * R2D;
    const shAt = (th) => add(piv, dv(-th, R));
    let thT, W;
    if (o.forearm) { thT = thAt(F - 34 - hh); const s = shAt(thT); W = P(s.x + 26, F - 3 - hh); }
    else { const off = o.off || 0; thT = thAt(F - hh - 1 - Math.sqrt(58 * 58 - off * off)); const s = shAt(thT); W = P(s.x + off, F - hh - 1); }
    const thB = thAt(W.y - (o.depth != null ? o.depth : 16));
    const st = o.stag || 0;
    const pose = (th, ex) => {
      const hip = add(piv, dv(-th, Rh));
      const p = {
        hx: hip.x, hy: hip.y, ta: -th, hd: 16, cv: 0, sa: o.sa || 1,
        an: { x: W.x + st, y: W.y }, af: { x: W.x - st + 4, y: W.y - 0.5 }, asN: 1, asF: 1, lsN: 1, lsF: 1,
      };
      if (knees) Object.assign(p, { ln: { u: 180 - th, k: 196 }, lf: { u: 180 - th, k: 201 }, fn: 250, ff: 255 });
      else if (o.legAng) Object.assign(p, { ln: { u: 180 - th, k: 180 - th }, lf: { u: 180 - th, k: 180 - th }, fn: 67, ff: 67 });
      else Object.assign(p, { ln: { x: A.x, y: A.y }, lf: { x: A.x - 4, y: A.y }, fn: 67, ff: 67 });
      return ex ? Object.assign(p, ex) : p;
    };
    const props = [];
    if (hh) props.push(o.blocks ? { t: 'box', x: W.x - 11, y: F - hh, w: 24, h: hh } : { t: 'box', x: W.x - 26, y: F - hh, w: 56, h: hh });
    if (fh) props.push({ t: 'box', x: A.x - 30, y: F - fh, w: 58, h: fh });
    return { A, W, piv, thT, thB, pose, props, shAt, thAt };
  }

  const pushStd = (o = {}, tp = [850, 130, 700, 160], extra = {}) => () => {
    const g = pushGeom(o);
    return Object.assign({
      view: 'side', props: g.props, frames: [
        { p: g.pose(g.thT), h: tp[3], d: tp[0] },
        { p: g.pose(g.thB), h: tp[1], d: tp[2] },
      ],
    }, extra);
  };

  function clapPush() {
    const g = pushGeom({});
    const air = g.thT + 7, s = g.shAt(air);
    const hands = { an: { x: s.x + 12, y: s.y + 40 }, af: { x: s.x + 14, y: s.y + 40 } };
    return {
      view: 'side', frames: [
        { p: g.pose(g.thT), h: 120, d: 620 },
        { p: g.pose(g.thB), h: 40, d: 230, e: 'out' },
        { p: g.pose(air, hands), h: 70, d: 260, e: 'in' },
      ],
    };
  }

  function spider() {
    const g = pushGeom({ legAng: true });
    const m = (g.thT + g.thB) / 2;
    const KM = { u: 235, k: 150 }, KB = { u: -4, k: 177 };
    const out = (th, side, leg, ls) => g.pose(th, side === 'N' ? { ln: leg, lsN: ls } : { lf: leg, lsF: ls });
    const seq = (s) => [
      { p: g.pose(g.thT), h: 120, d: 420 },
      { p: out(m, s, KM, 0.55), h: 0, d: 420 },
      { p: out(g.thB, s, KB, 0.95), h: 180, d: 420 },
      { p: out(m, s, KM, 0.55), h: 0, d: 420 },
    ];
    return { view: 'side', rpl: 2, frames: [...seq('N'), ...seq('F')] };
  }

  function climbers(cross) {
    const g = pushGeom({ legAng: true });
    const th = g.thT;
    const MID = { u: 108, k: 178 }, DR = { u: cross ? 26 : 32, k: 172 };
    const d = cross ? 165 : 145;
    const n = (leg, ls) => g.pose(th, { ln: leg, lsN: ls });
    const f = (leg, ls) => g.pose(th, { lf: leg, lsF: ls });
    return {
      view: 'side', rpl: 2, frames: [
        { p: g.pose(th), h: 0, d }, { p: n(MID, 0.78), h: 0, d }, { p: n(DR, 0.86), h: 50, d }, { p: n(MID, 0.78), h: 0, d },
        { p: g.pose(th), h: 0, d }, { p: f(MID, 0.78), h: 0, d }, { p: f(DR, 0.86), h: 50, d }, { p: f(MID, 0.78), h: 0, d },
      ],
    };
  }

  function tPush() {
    const g = pushGeom({});
    const s = g.shAt(g.thT);
    return {
      view: 'side', frames: [
        { p: g.pose(g.thT), h: 100, d: 800 },
        { p: g.pose(g.thB), h: 100, d: 650 },
        { p: g.pose(g.thT), h: 60, d: 320 },
        { p: g.pose(g.thT, { an: { x: s.x + 50, y: s.y + 10 } }), h: 0, d: 320 },
        { p: g.pose(g.thT + 1.5, { an: { x: s.x + 2, y: s.y - 60 } }), h: 650, d: 330 },
        { p: g.pose(g.thT, { an: { x: s.x + 50, y: s.y + 10 } }), h: 0, d: 320 },
      ],
    };
  }

  function taps() {
    const g = pushGeom({ sa: -1 });
    const s = g.shAt(g.thT);
    return {
      view: 'side', rpl: 2, frames: [
        { p: g.pose(g.thT), h: 140, d: 360 },
        { p: g.pose(g.thT, { an: { x: s.x - 2, y: s.y + 6 } }), h: 200, d: 360 },
        { p: g.pose(g.thT), h: 140, d: 360 },
        { p: g.pose(g.thT, { af: { x: s.x + 2, y: s.y + 6 } }), h: 200, d: 360 },
      ],
    };
  }

  function scap() {
    const g = pushGeom({});
    return {
      view: 'side', frames: [
        { p: g.pose(g.thT + 0.8), h: 260, d: 700 },
        { p: g.pose(g.thT - 2.6, { cv: -0.28 }), h: 320, d: 700 },
      ],
    };
  }

  function plankStatic(rkc) {
    const g = pushGeom({ forearm: true });
    return {
      view: 'side', frames: [
        { p: g.pose(g.thT, { cv: rkc ? 0.14 : 0 }), h: 300, d: 1500 },
        { p: g.pose(g.thT + 0.7, { cv: rkc ? 0.2 : 0.06 }), h: 300, d: 1500 },
      ],
    };
  }

  function saw() {
    const g = pushGeom({ forearm: true });
    const th = g.thT, T0 = add(g.A, dv(67, FT));
    const at = (dx) => {
      const A2 = P(g.A.x + dx, g.A.y - Math.abs(dx) * 0.12), hip = add(A2, dv(-th, 86));
      return {
        hx: hip.x, hy: hip.y, ta: -th, hd: 16, cv: 0, sa: 1, an: { x: g.W.x, y: g.W.y }, af: { x: g.W.x + 4, y: g.W.y },
        ln: { x: A2.x, y: A2.y }, lf: { x: A2.x - 4, y: A2.y }, fn: ang(A2, T0), ff: ang(A2, T0), asN: 1, asF: 1, lsN: 1, lsF: 1,
      };
    };
    return { view: 'side', frames: [{ p: at(11), h: 220, d: 1100 }, { p: at(-9), h: 220, d: 1100 }] };
  }

  function updown() {
    const gF = pushGeom({ forearm: true }), gH = pushGeom({});
    const thL = gF.thT, thH = gH.thT, thM = (thL + thH) / 2;
    const Fn = { x: gF.W.x, y: gF.W.y }, Ff = { x: gF.W.x + 4, y: gF.W.y }, Hn = { x: gH.W.x, y: gH.W.y }, Hf = { x: gH.W.x + 4, y: gH.W.y };
    const fr = (th, n, f) => gH.pose(th, { an: n, af: f });
    return {
      view: 'side', frames: [
        { p: fr(thL, Fn, Ff), h: 160, d: 430 },
        { p: fr(thM, Hn, Ff), h: 60, d: 430 },
        { p: fr(thH, Hn, Hf), h: 200, d: 430 },
        { p: fr(thM, Fn, Hf), h: 60, d: 430 },
      ],
    };
  }

  function hipTwist() {
    const g = pushGeom({ forearm: true });
    const s = g.shAt(g.thT);
    const base = (ta, lfx, lnx) => ({
      root: 'sh', sx: s.x, sy: s.y, ta, hd: 16, cv: 0, sa: 1, an: { x: g.W.x, y: g.W.y }, af: { x: g.W.x + 4, y: g.W.y },
      ln: { x: g.A.x + lnx, y: g.A.y }, lf: { x: g.A.x - 4 + lfx, y: g.A.y }, fn: 67, ff: 67, asN: 1, asF: 1, lsN: 1, lsF: 1,
    });
    const ta0 = -g.thT;
    return {
      view: 'side', rpl: 2, frames: [
        { p: base(ta0, 0, 0), h: 120, d: 520 },
        { p: base(ta0 + 9, -9, 4), h: 220, d: 520 },
        { p: base(ta0, 0, 0), h: 120, d: 520 },
        { p: base(ta0 + 9, 7, -7), h: 220, d: 520 },
      ],
    };
  }

  function sphinx() {
    const g = pushGeom({ forearm: true });
    let lo = g.thT, hi = 50;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (dist(g.shAt(m), g.W) < 58) lo = m; else hi = m; }
    return { view: 'side', frames: [{ p: g.pose(g.thT), h: 300, d: 760 }, { p: g.pose(lo), h: 260, d: 900 }] };
  }

  // Pompes vues de face (mains écartées, archer, diamant…)
  function frontPush(kind) {
    const cx = 160, hx = { large: 46, diamant: 7, archer: 46, type: 46 }[kind];
    const lat = Math.max(0, Math.abs(hx - 21) - 2);
    const topY = F - 1 - Math.sqrt(58 * 58 - lat * lat);
    const pose = (sy, shift = 0) => ({
      cx: cx + shift, sy, hy: sy - 21, hdx: -shift * 0.6, sw: 21, hw: 10, tilt: 0, wst: 1, hd: { x: shift * 0.12, y: 3 },
      aL: { x: cx - hx, y: F - 1 }, aR: { x: cx + hx, y: F - 1 }, asL: 1, asR: 1,
      lL: null, lR: null, lsL: 1, lsR: 1,
    });
    const base = { view: 'front', legW: 0.6, legTone: 'far', frontPush: true };
    if (kind === 'archer') {
      const b = F - 24;
      return Object.assign(base, { rpl: 2, frames: [
        { p: pose(topY), h: 120, d: 900 }, { p: pose(b, -26), h: 160, d: 800 },
        { p: pose(topY), h: 120, d: 900 }, { p: pose(b, 26), h: 160, d: 800 },
      ] });
    }
    if (kind === 'type') {
      const b = F - 24;
      return Object.assign(base, { rpl: 2, frames: [
        { p: pose(topY), h: 120, d: 800 }, { p: pose(b, -26), h: 120, d: 1000 }, { p: pose(b, 26), h: 120, d: 800 },
        { p: pose(topY), h: 120, d: 800 }, { p: pose(b, 26), h: 120, d: 1000 }, { p: pose(b, -26), h: 120, d: 800 },
      ] });
    }
    return Object.assign(base, { frames: [{ p: pose(topY), h: 160, d: 850 }, { p: pose(F - 21), h: 130, d: 700 }] });
  }

  // Pike, chien tête en bas, Hindu : mains et pieds fixes
  function fixedPose(A, W, hip, ta, hd, ex) {
    return Object.assign({
      hx: hip.x, hy: hip.y, ta, hd, cv: 0, sa: 1, an: { x: W.x, y: W.y }, af: { x: W.x + 4, y: W.y },
      ln: { x: A.x, y: A.y }, lf: { x: A.x - 4, y: A.y }, fn: 67, ff: 67, asN: 1, asF: 1, lsN: 1, lsF: 1,
    }, ex);
  }
  function pikePush() {
    const A = P(64, F - 12), W = P(A.x + 110, F - 1);
    return {
      view: 'side', frames: [
        { p: fixedPose(A, W, add(A, P(37.7, -77.3)), 51, 0), h: 160, d: 850 },
        { p: fixedPose(A, W, add(A, P(59.9, -63.9)), 55, 8), h: 140, d: 750 },
      ],
    };
  }
  function dogFrames() {
    const A = P(56, F - 12), W = P(A.x + 134, F - 1);
    const K = {
      plank: fixedPose(A, W, add(A, dv(-19.3, 86)), -19.3, 16),
      dog: fixedPose(A, W, add(A, P(51.3, -69)), 44.3, 0),
      m1: fixedPose(A, W, add(A, dv(-42, 86)), 40, 5),
      swoop: fixedPose(A, W, add(A, dv(-28, 86)), 30, -5),
      m2: fixedPose(A, W, add(A, dv(-18, 86)), -4, -15),
      cobra: fixedPose(A, W, add(A, dv(-10, 86)), -34.5, -26),
    };
    return K;
  }
  function plankDog() {
    const K = dogFrames();
    return { view: 'side', frames: [{ p: K.plank, h: 300, d: 950 }, { p: K.dog, h: 500, d: 950 }] };
  }
  function hindu() {
    const K = dogFrames();
    return {
      view: 'side', frames: [
        { p: K.dog, h: 260, d: 420 }, { p: K.m1, h: 0, d: 360 }, { p: K.swoop, h: 0, d: 360 }, { p: K.m2, h: 0, d: 380 },
        { p: K.cobra, h: 420, d: 950 },
      ],
    };
  }
  function diveBomber() {
    const K = dogFrames();
    return {
      view: 'side', frames: [
        { p: K.dog, h: 260, d: 420 }, { p: K.m1, h: 0, d: 360 }, { p: K.swoop, h: 0, d: 360 }, { p: K.m2, h: 0, d: 380 },
        { p: K.cobra, h: 360, d: 380 }, { p: K.m2, h: 0, d: 360 }, { p: K.swoop, h: 0, d: 360 }, { p: K.m1, h: 0, d: 420 },
      ],
    };
  }
  function pikeElev() {
    const A = P(124, F - 58), W = P(200, F - 1);
    const fr = (sx, sy, ta) => ({
      root: 'sh', sx, sy, ta, hd: 0, cv: 0, sa: 1, an: { x: W.x, y: W.y }, af: { x: W.x + 4, y: W.y },
      ln: { x: A.x, y: A.y }, lf: { x: A.x - 4, y: A.y }, fn: 67, ff: 67, asN: 1, asF: 1, lsN: 1, lsF: 1,
    });
    return {
      view: 'side', props: [{ t: 'chair', x: 86, w: 48, h: 46 }],
      frames: [{ p: fr(194, F - 58, 85), h: 160, d: 900 }, { p: fr(206, F - 26, 90), h: 140, d: 800 }],
    };
  }
  function hspu() {
    const W = P(222, F - 1);
    const fr = (sx, sy, ta, ay) => ({
      root: 'sh', sx, sy, ta, hd: 0, cv: 0, sa: -1, an: { x: W.x, y: W.y }, af: { x: W.x + 4, y: W.y },
      ln: { x: 209, y: ay }, lf: { x: 212, y: ay + 2 }, fn: 300, ff: 300, asN: 1, asF: 1, lsN: 1, lsF: 1,
    });
    return {
      view: 'side', vb: '0 -66 320 286', props: [{ t: 'wall', x: 186, w: 14 }],
      frames: [{ p: fr(220, F - 58, 86, F - 199), h: 220, d: 1100 }, { p: fr(223, F - 24, 88, F - 165), h: 160, d: 900 }],
    };
  }

  // Debout (profil)
  const stand = (x, ex) => Object.assign({
    hx: x, hy: F - 91, ta: -90, hd: 0, cv: 0, sa: 1, sl: -1,
    an: { u: 86, f: 92 }, af: { u: 94, f: 98 }, asN: 1, asF: 1,
    ln: { x: x + 3, y: F - 5 }, lf: { x: x - 2, y: F - 5 }, lsN: 1, lsF: 1, fn: 0, ff: 0,
  }, ex);

  function burpee(push) {
    const x = 150;
    const S = stand(x);
    const sqHip = P(x - 12, F - 46), sqTa = -14, sqSh = add(sqHip, dv(sqTa, T));
    const W = P(sqSh.x + 2, F - 1);
    const thT = Math.asin(47 / 142) * R2D, thB = Math.asin(5 / 142) * R2D;
    const A = P(W.x - 142 * Math.cos(thT * D2R), F - 12);
    const arms = (sh) => ({ an: armAng(sh, W, 1), af: armAng(sh, P(W.x + 4, W.y), 1) });
    const SQ = stand(x, Object.assign({ hx: sqHip.x, hy: sqHip.y, ta: sqTa, hd: 22 }, arms(sqSh)));
    const plk = (th) => {
      const hip = add(A, dv(-th, 86)), sh = add(A, dv(-th, 142));
      return stand(x, Object.assign({ hx: hip.x, hy: hip.y, ta: -th, hd: 16, ln: { x: A.x, y: A.y }, lf: { x: A.x - 4, y: A.y }, fn: 67, ff: 67 }, arms(sh)));
    };
    const kHip = P(x - 8, F - 56), kTa = -12;
    const KICK = stand(x, Object.assign({ hx: kHip.x, hy: kHip.y, ta: kTa, hd: 12, ln: { x: x - 46, y: F - 30 }, lf: { x: x - 50, y: F - 30 }, fn: 40, ff: 40 }, arms(add(kHip, dv(kTa, T)))));
    const JUMP = stand(x, { hy: F - 106, ta: -92, an: { u: -84, f: -82 }, af: { u: -80, f: -78 }, ln: { x: x + 3, y: F - 20 }, lf: { x: x - 2, y: F - 20 }, fn: 60, ff: 60 });
    const fr = [
      { p: S, h: 120, d: 330 },
      { p: SQ, h: 40, d: 170 },
      { p: KICK, h: 0, d: 170, e: 'out' },
      { p: plk(thT), h: 80, d: push ? 480 : 170 },
    ];
    if (push) fr.push({ p: plk(thB), h: 60, d: 420 }, { p: plk(thT), h: 40, d: 170 });
    fr.push({ p: KICK, h: 0, d: 170 }, { p: SQ, h: 60, d: 260, e: 'out' }, { p: JUMP, h: 40, d: 300, e: 'in' });
    return { view: 'side', frames: fr };
  }

  function inchworm() {
    const x = 92;
    const S = stand(x, { an: { u: 88, f: 90 }, af: { u: 92, f: 94 } });
    const A = P(x, F - 12);
    const hipAt = (h, ta, W) => { const sh = add(h, dv(ta, T)); return { hx: h.x, hy: h.y, ta, an: armAng(sh, W, 1), af: armAng(sh, P(W.x + 4, W.y), 1) }; };
    const FOLD = stand(x, Object.assign({ hd: 10 }, hipAt(P(x + 2, F - 90), 44, P(x + 58, F - 1))));
    const MID = stand(x, Object.assign({ hd: 14, ln: { x: x + 3, y: F - 7 }, lf: { x: x - 2, y: F - 7 }, fn: 30, ff: 30 }, hipAt(P(x + 40, F - 64), 8, P(x + 98, F - 1))));
    const thT = Math.asin(47 / 142) * R2D, thB = Math.asin(5 / 142) * R2D;
    const shT = add(A, dv(-thT, 142)), W = P(shT.x + 1, F - 1);
    const plk = (th) => stand(x, Object.assign({ hd: 16, ln: { x: A.x, y: A.y }, lf: { x: A.x - 4, y: A.y }, fn: 67, ff: 67 }, hipAt(add(A, dv(-th, 86)), -th, W)));
    return {
      view: 'side', frames: [
        { p: S, h: 220, d: 700 }, { p: FOLD, h: 160, d: 520 }, { p: MID, h: 60, d: 520 },
        { p: plk(thT), h: 140, d: 520 }, { p: plk(thB), h: 100, d: 480 }, { p: plk(thT), h: 100, d: 520 },
        { p: MID, h: 60, d: 520 }, { p: FOLD, h: 120, d: 700 },
      ],
    };
  }

  function squatJump() {
    const SQ = stand(150, { hx: 128, hy: F - 50, ta: -48, hd: -36, an: { u: -4, f: -4 }, af: { u: -2, f: -2 } });
    const UP = stand(150, { hy: F - 108, ta: -90, an: { u: 112, f: 112 }, af: { u: 116, f: 116 }, ln: { x: 152, y: F - 22 }, lf: { x: 148, y: F - 22 }, fn: 62, ff: 62 });
    return { view: 'side', frames: [{ p: SQ, h: 160, d: 240, e: 'out' }, { p: UP, h: 30, d: 300, e: 'in' }] };
  }

  function highKnees() {
    const x = 150;
    const NU = stand(x, { hy: F - 93, ta: -86, ln: { x: x + 22, y: F - 57 }, lf: { x: x - 1, y: F - 5 }, fn: 50, ff: 0, an: { u: 118, f: 58 }, af: { u: 52, f: -28 } });
    const MD = stand(x, { hy: F - 96, ta: -86, ln: { x: x + 8, y: F - 10 }, lf: { x: x - 1, y: F - 8 }, fn: 20, ff: 10, an: { u: 86, f: 16 }, af: { u: 86, f: 16 } });
    const FU = stand(x, { hy: F - 93, ta: -86, lf: { x: x + 22, y: F - 57 }, ln: { x: x - 1, y: F - 5 }, ff: 50, fn: 0, af: { u: 118, f: 58 }, an: { u: 52, f: -28 } });
    return { view: 'side', rpl: 2, frames: [{ p: NU, h: 40, d: 150 }, { p: MD, h: 0, d: 150 }, { p: FU, h: 40, d: 150 }, { p: MD, h: 0, d: 150 }] };
  }

  // Debout (face)
  const fstand = (ex) => Object.assign({
    cx: 160, sy: F - 147, hy: F - 91, hdx: 0, sw: 21, hw: 12, tilt: 0, wst: 1, hd: { x: 0, y: -20 },
    aL: { u: 97, f: 95 }, aR: { u: 83, f: 85 }, asL: 1, asR: 1,
    lL: { x: 150, y: F - 5 }, lR: { x: 170, y: F - 5 }, lsL: 1, lsR: 1, fL: 115, fR: 65,
  }, ex);
  function mirrorF(p, c = 160) {
    const m = clone(p);
    const mx = (v) => 2 * c - v, ma = (a) => 180 - a;
    const lm = (s) => {
      if (!s) return s;
      if (s.x != null) return { x: mx(s.x), y: s.y };
      const o = { u: ma(s.u) };
      if (s.f != null) o.f = ma(s.f);
      if (s.k != null) o.k = ma(s.k);
      return o;
    };
    m.cx = mx(p.cx); m.hdx = -(p.hdx || 0); m.tilt = -(p.tilt || 0);
    if (p.hd) m.hd = { x: -p.hd.x, y: p.hd.y };
    m.aL = lm(p.aR); m.aR = lm(p.aL); m.lL = lm(p.lR); m.lR = lm(p.lL);
    m.asL = p.asR; m.asR = p.asL; m.lsL = p.lsR; m.lsR = p.lsL;
    if (p.fR != null) m.fL = ma(p.fR);
    if (p.fL != null) m.fR = ma(p.fL);
    if (p.rot) { m.rot = -p.rot; m.px = mx(p.px); }
    return m;
  }
  function jacks() {
    const C = fstand();
    const AIR = fstand({ sy: F - 157, hy: F - 101, aL: { u: 168, f: 170 }, aR: { u: 12, f: 10 }, lL: { x: 138, y: F - 16 }, lR: { x: 182, y: F - 16 } });
    const O = fstand({ sy: F - 143, hy: F - 87, aL: { u: 236, f: 246 }, aR: { u: -56, f: -66 }, lL: { x: 122, y: F - 5 }, lR: { x: 198, y: F - 5 }, fL: 135, fR: 45 });
    return { view: 'front', frames: [{ p: C, h: 60, d: 190 }, { p: AIR, h: 0, d: 190 }, { p: O, h: 60, d: 190 }, { p: AIR, h: 0, d: 190 }] };
  }
  function skaters() {
    const R = fstand({ cx: 196, sy: F - 134, hy: F - 80, hdx: -3, tilt: -7, aL: { u: 42, f: 28 }, aR: { u: -14, f: -6 }, lR: { x: 202, y: F - 5 }, lL: { x: 222, y: F - 24 }, fL: 60, fR: 70 });
    const AIR = fstand({ sy: F - 152, hy: F - 96, aL: { u: 110, f: 100 }, aR: { u: 70, f: 80 }, lL: { x: 146, y: F - 18 }, lR: { x: 174, y: F - 18 } });
    return { view: 'front', rpl: 2, frames: [{ p: R, h: 150, d: 260 }, { p: AIR, h: 0, d: 260 }, { p: mirrorF(R), h: 150, d: 260 }, { p: AIR, h: 0, d: 260 }] };
  }
  function armCircles() {
    const fr = [];
    for (let i = 0; i < 8; i++) {
      const ph = (i / 8) * Math.PI * 2, s = Math.sin(ph) * 10, c = 1 - Math.cos(ph) * 0.06;
      fr.push({ p: fstand({ aL: { u: 180 + s, f: 180 + s }, aR: { u: -s, f: -s }, asL: c, asR: c }), h: 0, d: 130, e: 'lin' });
    }
    return { view: 'front', frames: fr };
  }
  function wallAngels() {
    const Wp = fstand({ aL: { u: 192, f: 268 }, aR: { u: -12, f: -88 } });
    const Yp = fstand({ aL: { u: 236, f: 238 }, aR: { u: -56, f: -58 } });
    return { view: 'front', props: [{ t: 'wallBack' }], frames: [{ p: Wp, h: 300, d: 1300 }, { p: Yp, h: 300, d: 1300 }] };
  }
  function towelPull() {
    const Yp = fstand({ aL: { u: 246, f: 250 }, aR: { u: -66, f: -70 } });
    const Wp = fstand({ aL: { u: 160, f: 256 }, aR: { u: 20, f: -76 } });
    return { view: 'front', towel: 'hands', frames: [{ p: Yp, h: 300, d: 900 }, { p: Wp, h: 900, d: 900 }] };
  }
  function vacuum() {
    const base = (w) => fstand({ aL: { x: 143, y: F - 98 }, aR: { x: 177, y: F - 98 }, wst: w });
    return { view: 'front', frames: [{ p: base(1), h: 500, d: 1800 }, { p: base(0.72), h: 1600, d: 1500 }] };
  }

  // Assis / allongé (face ou dessus)
  function russian() {
    const seat = (ex) => Object.assign({
      cx: 160, sy: F - 64, hy: F - 12, hdx: 0, sw: 20, hw: 13, tilt: 0, wst: 1, hd: { x: 0, y: -20 },
      aL: { x: 160, y: F - 42 }, aR: { x: 160, y: F - 42 }, asL: 1, asR: 1,
      lL: { u: 258, k: 100 }, lR: { u: 282, k: 80 }, lsL: 0.55, lsR: 0.55, fL: 100, fR: 80,
    }, ex);
    const TL = seat({ aL: { x: 122, y: F - 30 }, aR: { x: 124, y: F - 30 }, sw: 13, tilt: 7, hd: { x: -7, y: -19 }, hdx: 2, lL: { u: 262, k: 104 }, lR: { u: 286, k: 84 } });
    return { view: 'front', rpl: 2, frames: [{ p: TL, h: 120, d: 650 }, { p: mirrorF(TL), h: 120, d: 650 }] };
  }
  function wipers() {
    const b = (u, sh) => ({
      cx: 160, sy: F - 24, hy: F - 10, hdx: sh, sw: 19, hw: 12, tilt: sh * 0.3, wst: 1, hd: { x: 0, y: -13 },
      aL: { x: 84, y: F - 20 }, aR: { x: 236, y: F - 20 }, asL: 1, asR: 1,
      lL: { u, k: u }, lR: { u, k: u }, lsL: 1, lsR: 1, fL: u - 90, fR: u - 90,
    });
    return { view: 'front', legsFront: true, lying: 'feet', rpl: 2, frames: [{ p: b(222, -4), h: 120, d: 1300 }, { p: b(318, 4), h: 120, d: 1300 }] };
  }
  const topBody = (ex) => Object.assign({
    cx: 160, sy: 54, hy: 110, hdx: 0, sw: 21, hw: 12, tilt: 0, wst: 1, hd: { x: 0, y: -20 },
    aL: { u: 96, f: 94 }, aR: { u: 84, f: 86 }, asL: 1, asR: 1,
    lL: { x: 151, y: 194 }, lR: { x: 169, y: 194 }, lsL: 1, lsR: 1,
  }, ex);
  const TOPV = { view: 'front', top: true, noFloor: true, props: [{ t: 'mat', x: 96, y: 18, w: 128, h: 188 }] };
  function heelTouch() {
    const C = topBody({ lL: { x: 134, y: 158 }, lR: { x: 186, y: 158 } });
    const L = topBody({ cx: 151, tilt: -9, aL: { u: 102, f: 104 }, aR: { u: 80, f: 82 }, asL: 1.05, lL: { x: 134, y: 158 }, lR: { x: 186, y: 158 } });
    return Object.assign({}, TOPV, { rpl: 2, frames: [{ p: C, h: 40, d: 280 }, { p: L, h: 120, d: 280 }, { p: C, h: 40, d: 280 }, { p: mirrorF(L), h: 120, d: 280 }] });
  }
  function scissors() {
    const O = topBody({ lL: { x: 130, y: 190 }, lR: { x: 190, y: 190 } });
    const X1 = topBody({ lL: { x: 178, y: 193 }, lR: { x: 142, y: 193 } });
    const X2 = topBody({ lL: { x: 170, y: 194 }, lR: { x: 150, y: 194 } });
    return Object.assign({}, TOPV, { rpl: 2, frames: [{ p: O, h: 0, d: 300 }, { p: X1, h: 40, d: 300 }, { p: O, h: 0, d: 300 }, { p: X2, h: 40, d: 300 }] });
  }
  function ytw() {
    const Y = topBody({ aL: { u: 228, f: 228 }, aR: { u: -48, f: -48 } });
    const Tp = topBody({ aL: { u: 180, f: 180 }, aR: { u: 0, f: 0 } });
    const Wp = topBody({ aL: { u: 140, f: 222 }, aR: { u: 40, f: -42 } });
    return Object.assign({}, TOPV, { frames: [{ p: Y, h: 700, d: 650 }, { p: Tp, h: 700, d: 650 }, { p: Wp, h: 700, d: 650 }] });
  }
  function snowAngels() {
    const D = topBody({ aL: { u: 100, f: 100 }, aR: { u: 80, f: 80 } });
    const Tp = topBody({ aL: { u: 180, f: 180 }, aR: { u: 0, f: 0 } });
    const U = topBody({ aL: { u: 250, f: 250 }, aR: { u: -70, f: -70 } });
    return Object.assign({}, TOPV, { frames: [{ p: D, h: 300, d: 800 }, { p: Tp, h: 0, d: 800 }, { p: U, h: 300, d: 800 }, { p: Tp, h: 0, d: 800 }] });
  }
  function floorPulldown() {
    const Y = topBody({ aL: { u: 236, f: 236 }, aR: { u: -56, f: -56 } });
    const Wp = topBody({ aL: { u: 140, f: 226 }, aR: { u: 40, f: -46 } });
    return Object.assign({}, TOPV, { frames: [{ p: Y, h: 250, d: 800 }, { p: Wp, h: 600, d: 900 }] });
  }

  // Planche latérale (vue de face, corps incliné)
  const sideBase = (ex) => Object.assign({
    cx: 110, sy: F - 147, hy: F - 91, hdx: 0, sw: 21, hw: 12, tilt: 0, wst: 1, hd: { x: 0, y: -20 },
    aL: { u: 96, f: 96 }, aR: { u: 14, f: -72 }, asL: 1, asR: 1,
    lL: { x: 106, y: F - 5 }, lR: { x: 114, y: F - 5 }, lsL: 1, lsR: 1, fL: 100, fR: 80,
    rot: 69, px: 110, py: F - 5,
  }, ex);
  function sidePlank() { return { view: 'front', frames: [{ p: sideBase(), h: 400, d: 1500 }, { p: sideBase({ hdx: -2, wst: 0.96 }), h: 400, d: 1500 }] }; }
  function sideDips() { return { view: 'front', frames: [{ p: sideBase({ hdx: -2 }), h: 200, d: 700 }, { p: sideBase({ hdx: 13 }), h: 150, d: 700 }] }; }
  function sideThread() {
    return {
      view: 'front', frames: [
        { p: sideBase({ aL: { u: 200, f: 200 } }), h: 250, d: 900 },
        { p: sideBase({ aL: { u: 32, f: 32 }, sw: 13, hdx: -3 }), h: 200, d: 900 },
      ],
    };
  }

  // Allongé sur le dos (profil, tête à droite)
  const sup = (ex) => Object.assign({
    hx: 150, hy: F - 9, ta: 0, hd: 0, cv: 0, sa: 1, sl: 1,
    an: { u: 178, f: 178 }, af: { u: 178, f: 178 }, asN: 1, asF: 1,
    ln: { u: 180, k: 180 }, lf: { u: 180, k: 180 }, lsN: 1, lsF: 1, fn: 270, ff: 270,
  }, ex);
  function crunch() {
    const legs = { ln: { x: 90, y: F - 5 }, lf: { x: 86, y: F - 5 }, fn: 180, ff: 180 };
    const D = sup(Object.assign({ an: { u: -71, f: 71 }, af: { u: -75, f: 67 } }, legs));
    const U = sup(Object.assign({ ta: -30, hd: -14, an: { u: -101, f: 41 }, af: { u: -105, f: 37 } }, legs));
    return { view: 'side', frames: [{ p: D, h: 160, d: 650 }, { p: U, h: 380, d: 750 }] };
  }
  function toeTouch() {
    const legs = { ln: { u: 268, k: 268 }, lf: { u: 271, k: 271 }, fn: 358, ff: 1 };
    const D = sup(Object.assign({ an: { u: 272, f: 272 }, af: { u: 274, f: 274 } }, legs));
    const U = sup(Object.assign({ ta: -32, hd: -10, an: { u: 248, f: 248 }, af: { u: 250, f: 250 } }, legs));
    return { view: 'side', frames: [{ p: D, h: 140, d: 600 }, { p: U, h: 320, d: 650 }] };
  }
  function reverseCrunch() {
    const b = (ta, u, k) => sup({ root: 'sh', sx: 206, sy: F - 9, ta, an: { u: 180, f: 180 }, af: { u: 181, f: 181 }, ln: { u, k }, lf: { u: u + 2, k: k + 2 }, fn: k + 90, ff: k + 92 });
    return { view: 'side', frames: [{ p: b(0, 270, 180), h: 200, d: 700 }, { p: b(26, 300, 215), h: 320, d: 800 }] };
  }
  function legRaise() {
    const b = (u) => sup({ ln: { u, k: u }, lf: { u: u + 1.5, k: u + 1.5 }, fn: u + 90, ff: u + 91.5 });
    return { view: 'side', frames: [{ p: b(186), h: 160, d: 1100 }, { p: b(266), h: 220, d: 1300 }] };
  }
  function flutter() {
    const b = (a, c) => sup({ ta: -8, hd: -8, an: { u: 186, f: 186 }, af: { u: 186, f: 186 }, ln: { u: a, k: a }, lf: { u: c, k: c }, fn: a + 90, ff: c + 90 });
    return { view: 'side', rpl: 2, frames: [{ p: b(198, 186), h: 0, d: 230 }, { p: b(186, 198), h: 0, d: 230 }] };
  }
  function hollow(rock) {
    const b = (ta, l, rot) => sup({ ta, hd: -10, an: { u: 354, f: 354 }, af: { u: 356, f: 356 }, ln: { u: l, k: l }, lf: { u: l + 1, k: l + 1 }, fn: l + 80, ff: l + 81, rot, px: 166, py: F + 6 });
    if (rock) return { view: 'side', frames: [{ p: b(-14, 194, -9), h: 0, d: 520 }, { p: b(-14, 194, 9), h: 0, d: 520 }] };
    return { view: 'side', frames: [{ p: b(-14, 194, 0), h: 300, d: 1500 }, { p: b(-15.5, 195.5, 0), h: 300, d: 1500 }] };
  }
  function vUp() {
    const D = sup({ ta: -4, an: { u: 356, f: 356 }, af: { u: 357, f: 357 }, ln: { u: 186, k: 186 }, lf: { u: 187, k: 187 }, fn: 270, ff: 271 });
    const U = sup({ ta: -52, hd: -10, an: { u: 246, f: 246 }, af: { u: 248, f: 248 }, ln: { u: 230, k: 230 }, lf: { u: 231, k: 231 }, fn: 314, ff: 315 });
    return { view: 'side', frames: [{ p: D, h: 150, d: 600, e: 'out' }, { p: U, h: 220, d: 700 }] };
  }
  function tuckUp() {
    const D = sup({ ta: -4, an: { u: 356, f: 356 }, af: { u: 357, f: 357 }, ln: { u: 186, k: 186 }, lf: { u: 187, k: 187 }, fn: 270, ff: 271 });
    const U = sup({ ta: -46, hd: -10, an: { u: 262, f: 202 }, af: { u: 264, f: 204 }, ln: { u: 262, k: 168 }, lf: { u: 264, k: 170 }, fn: 250, ff: 252 });
    return { view: 'side', frames: [{ p: D, h: 150, d: 600, e: 'out' }, { p: U, h: 220, d: 700 }] };
  }
  function hipRaise() {
    const b = (ta) => sup({ root: 'sh', sx: 206, sy: F - 9, ta, an: { u: 180, f: 180 }, af: { u: 181, f: 181 }, ln: { u: 268, k: 268 }, lf: { u: 270, k: 270 }, fn: 358, ff: 0 });
    return { view: 'side', frames: [{ p: b(0), h: 150, d: 600 }, { p: b(20), h: 260, d: 700 }] };
  }
  function deadBug() {
    const B = sup({ an: { u: 270, f: 270 }, af: { u: 268, f: 268 }, ln: { u: 270, k: 180 }, lf: { u: 268, k: 178 }, fn: 270, ff: 268 });
    const E1 = sup({ an: { u: 352, f: 352 }, af: { u: 268, f: 268 }, ln: { u: 270, k: 180 }, lf: { u: 190, k: 190 }, fn: 270, ff: 280 });
    const E2 = sup({ an: { u: 270, f: 270 }, af: { u: 352, f: 352 }, ln: { u: 190, k: 190 }, lf: { u: 268, k: 178 }, fn: 280, ff: 268 });
    return { view: 'side', rpl: 2, frames: [{ p: B, h: 100, d: 650 }, { p: E1, h: 260, d: 650 }, { p: B, h: 100, d: 650 }, { p: E2, h: 260, d: 650 }] };
  }
  function bicycle() {
    const b = (n, f) => sup({ ta: -22, hd: -12, an: { u: -70, f: 28 }, af: { u: -74, f: 24 }, ln: n, lf: f, fn: n.k + 90, ff: f.k + 90 });
    const IN = { u: 300, k: 200 }, OUT = { u: 192, k: 192 };
    return { view: 'side', rpl: 2, frames: [{ p: b(IN, OUT), h: 90, d: 420 }, { p: b(OUT, IN), h: 90, d: 420 }] };
  }
  function bridge() {
    const b = (ta) => sup({ root: 'sh', sx: 212, sy: F - 9, ta, an: { u: 180, f: 180 }, af: { u: 181, f: 181 }, ln: { x: 102, y: F - 5 }, lf: { x: 98, y: F - 5 }, fn: 180, ff: 180 });
    return { view: 'side', frames: [{ p: b(0), h: 160, d: 700 }, { p: b(35), h: 420, d: 700 }] };
  }

  // Allongé sur le ventre
  const prone = (ex) => Object.assign({
    hx: 150, hy: F - 9, ta: 0, hd: 10, cv: 0, sa: 1, sl: 1,
    an: { u: 357, f: 357 }, af: { u: 358, f: 358 }, asN: 1, asF: 1,
    ln: { u: 180, k: 180 }, lf: { u: 180, k: 180 }, lsN: 1, lsF: 1, fn: 180, ff: 180,
  }, ex);
  function superman() {
    const U = prone({ ta: -10, hd: -6, an: { u: 348, f: 348 }, af: { u: 349, f: 349 }, ln: { u: 188, k: 188 }, lf: { u: 189, k: 189 }, fn: 188, ff: 189 });
    return { view: 'side', frames: [{ p: prone(), h: 220, d: 800 }, { p: U, h: 900, d: 700 }] };
  }
  function swimmers() {
    const A = prone({ ta: -9, hd: -6, an: { u: 342, f: 342 }, af: { u: 354, f: 354 }, ln: { u: 184, k: 184 }, lf: { u: 195, k: 195 }, fn: 184, ff: 195 });
    const B = prone({ ta: -9, hd: -6, an: { u: 354, f: 354 }, af: { u: 342, f: 342 }, ln: { u: 195, k: 195 }, lf: { u: 184, k: 184 }, fn: 195, ff: 184 });
    return { view: 'side', rpl: 2, frames: [{ p: A, h: 0, d: 300 }, { p: B, h: 0, d: 300 }] };
  }

  // Quatre pattes
  const quad = (ex) => Object.assign({
    hx: 120, hy: F - 50, ta: -11, hd: 12, cv: 0, sa: 1, sl: 1,
    an: { u: 90, f: 90 }, af: { u: 92, f: 92 }, asN: 1, asF: 1,
    ln: { u: 90, k: 180 }, lf: { u: 92, k: 180 }, lsN: 1, lsF: 1, fn: 180, ff: 180,
  }, ex);
  function birdDog() {
    const E1 = quad({ an: { u: -6, f: -6 }, lf: { u: 186, k: 186 }, ff: 186 });
    const E2 = quad({ af: { u: -4, f: -4 }, ln: { u: 186, k: 186 }, fn: 186 });
    return { view: 'side', rpl: 2, frames: [{ p: quad(), h: 120, d: 800 }, { p: E1, h: 500, d: 800 }, { p: quad(), h: 120, d: 800 }, { p: E2, h: 500, d: 800 }] };
  }
  function catCow() {
    return { view: 'side', frames: [{ p: quad({ cv: 0.95, hd: 52 }), h: 400, d: 1400 }, { p: quad({ cv: -0.7, hd: -30 }), h: 400, d: 1400 }] };
  }
  function bear() {
    const B = (ex) => quad(Object.assign({ hy: F - 54, ta: -8, ln: { u: 94, k: 168 }, lf: { u: 96, k: 168 }, fn: 62, ff: 62 }, ex));
    const S1 = B({ an: { u: 74, f: 100 }, lf: { u: 80, k: 158 }, hy: F - 56 });
    const S2 = B({ af: { u: 76, f: 102 }, ln: { u: 80, k: 158 }, hy: F - 56 });
    return { view: 'side', rpl: 2, frames: [{ p: B(), h: 40, d: 240 }, { p: S1, h: 40, d: 240 }, { p: B(), h: 40, d: 240 }, { p: S2, h: 40, d: 240 }] };
  }

  // Avec support : chaise, table, porte, barre
  function dips() {
    const W = P(113, F - 47), A = P(192, F - 5);
    const fr = (sx, sy, ta) => ({
      root: 'sh', sx, sy, ta, hd: 0, cv: 0, sa: 1, sl: -1, an: { x: W.x, y: W.y }, af: { x: W.x - 3, y: W.y },
      ln: { x: A.x, y: A.y }, lf: { x: A.x - 4, y: A.y }, fn: 290, ff: 290, asN: 1, asF: 1, lsN: 1, lsF: 1,
    });
    return { view: 'side', props: [{ t: 'chair', x: 66, w: 48, h: 46 }], frames: [{ p: fr(118, F - 105, -90), h: 160, d: 900 }, { p: fr(121, F - 78, -86), h: 160, d: 750 }] };
  }
  function tableRow() {
    const A = P(14, F - 8), W = P(154, F - 78);
    const shAt = (th) => add(A, dv(-th, 142));
    const solve = (target) => { let lo = 0, hi = 45; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (dist(shAt(m), W) > target) lo = m; else hi = m; } return (lo + hi) / 2; };
    const fr = (th) => {
      const hip = add(A, dv(-th, 86));
      return {
        hx: hip.x, hy: hip.y, ta: -th, hd: -12, cv: 0, sa: -1, an: { x: W.x, y: W.y }, af: { x: W.x + 4, y: W.y },
        ln: { x: A.x, y: A.y }, lf: { x: A.x - 4, y: A.y }, fn: -th - 78, ff: -th - 78, asN: 1, asF: 1, lsN: 1, lsF: 1,
      };
    };
    return { view: 'side', props: [{ t: 'table', x1: 146, x2: 316, y: F - 79 }], frames: [{ p: fr(solve(58)), h: 160, d: 800 }, { p: fr(solve(22)), h: 380, d: 900 }] };
  }
  function doorRow() {
    const A = P(222, F - 5), H = P(264, F - 96);
    const fr = (phi, pull) => {
      const hip = add(A, dv(-90 - phi, 86)), sh = add(A, dv(-90 - phi, 142));
      const u = ang(sh, H), ext = add(sh, dv(u, 57)), inn = P(sh.x + 20, sh.y + 20);
      const W = P(ext.x + (inn.x - ext.x) * pull, ext.y + (inn.y - ext.y) * pull);
      return {
        hx: hip.x, hy: hip.y, ta: -90 - phi, hd: 4, cv: 0, sa: 1, an: { x: W.x, y: W.y }, af: { x: W.x + 3, y: W.y + 2 },
        ln: { x: A.x, y: A.y }, lf: { x: A.x - 4, y: A.y }, fn: 0, ff: 0, asN: 1, asF: 1, lsN: 1, lsF: 1,
      };
    };
    return { view: 'side', towel: { x: H.x, y: H.y }, props: [{ t: 'door', x: 266, hx: H.x, hy: H.y }], frames: [{ p: fr(26, 0), h: 200, d: 800 }, { p: fr(13, 1), h: 380, d: 900 }] };
  }
  function pullUp() {
    const fr = (sy) => ({
      root: 'sh', sx: 160, sy, ta: -89, hd: 0, cv: 0, sa: 1, an: { x: 160, y: 14 }, af: { x: 164, y: 14 },
      ln: { u: 100, k: 150 }, lf: { u: 98, k: 146 }, fn: 120, ff: 118, asN: 1, asF: 1, lsN: 1, lsF: 1,
    });
    return { view: 'side', props: [{ t: 'bar', x1: 108, x2: 214, y: 14 }], frames: [{ p: fr(73), h: 300, d: 1000 }, { p: fr(32), h: 260, d: 900 }] };
  }
  function reversePlank() {
    const W = P(108, F - 1), A = P(246, F - 8);
    const fr = (hx, hy, ta) => ({
      hx, hy, ta, hd: -6, cv: 0, sa: 1, sl: -1, an: { x: W.x, y: W.y }, af: { x: W.x - 4, y: W.y },
      ln: { x: A.x, y: A.y }, lf: { x: A.x + 4, y: A.y }, fn: 280, ff: 280, asN: 1, asF: 1, lsN: 1, lsF: 1,
    });
    return { view: 'side', frames: [{ p: fr(162, F - 12, 225), h: 220, d: 800 }, { p: fr(160.6, F - 38.9, 200.2), h: 650, d: 800 }] };
  }

  // ---------- catalogue : identifiant d'exercice → animation ----------
  const DEFS = {
    pompe_classique: pushStd(),
    pompe_genoux: pushStd({ knees: true }),
    pompe_inclinee: pushStd({ handH: 44 }),
    pompe_declinee: pushStd({ footH: 42 }),
    pompe_large: () => frontPush('large'),
    pompe_archer: () => frontPush('archer'),
    pompe_decalee: pushStd({ stag: 13 }),
    pompe_spiderman: spider,
    pompe_claquee: clapPush,
    pompe_tempo: pushStd({}, [3000, 400, 900, 300]),
    pompe_pause: pushStd({}, [1000, 1700, 750, 200]),
    pompe_deficit: pushStd({ handH: 9, blocks: true, depth: 4 }),
    pompe_typewriter: () => frontPush('type'),
    pompe_pseudo: pushStd({ off: -30, depth: 20 }),
    pompe_poings: pushStd({}, undefined, { fist: true }),
    pike: pikePush,
    pike_surelevee: pikeElev,
    hspu_mur: hspu,
    pompe_hindu: hindu,
    dive_bomber: diveBomber,
    pompe_t: tPush,
    shoulder_taps: taps,
    plank_dog: plankDog,
    pompe_scapulaire: scap,
    superman,
    ytw,
    anges_inverses: snowAngels,
    tirage_sol: floorPulldown,
    rowing_table: tableRow,
    rowing_porte: doorRow,
    nageur: swimmers,
    planche_inversee: reversePlank,
    traction_barre: pullUp,
    tirage_serviette: towelPull,
    pompe_diamant: () => frontPush('diamant'),
    pompe_serree: pushStd({ stag: 0 }, [900, 120, 700, 160]),
    dips_chaise: dips,
    pompe_sphinx: sphinx,
    chaturanga: pushStd({ depth: 31 }, [1100, 1500, 800, 220]),
    rowing_supination: tableRow,
    crunch,
    toe_touches: toeTouch,
    releve_jambes: legRaise,
    crunch_inverse: reverseCrunch,
    battements: flutter,
    ciseaux: scissors,
    hollow_hold: () => hollow(false),
    hollow_rocks: () => hollow(true),
    v_ups: vUp,
    tuck_ups: tuckUp,
    hip_raise: hipRaise,
    dead_bug: deadBug,
    russian_twist: russian,
    velo: bicycle,
    planche_laterale: sidePlank,
    planche_lat_dips: sideDips,
    planche_lat_rotation: sideThread,
    touches_talons: heelTouch,
    essuie_glaces: wipers,
    mc_croises: () => climbers(true),
    planche_hanches: hipTwist,
    planche: () => plankStatic(false),
    planche_rkc: () => plankStatic(true),
    planche_scie: saw,
    up_down: updown,
    bird_dog: birdDog,
    pont_fessier: bridge,
    bear_crawl: bear,
    vacuum,
    burpee: () => burpee(false),
    burpee_pompe: () => burpee(true),
    mountain_climbers: () => climbers(false),
    jumping_jacks: jacks,
    montees_genoux: highKnees,
    squat_saute: squatJump,
    patineur: skaters,
    inchworm,
    cercles_bras: armCircles,
    chat_vache: catCow,
    anges_mur: wallAngels,
  };

  // Orientation de la poitrine pour la 3D : allongé sur le dos (profil) / sur le ventre (vue de dessus)
  const FACE_UP = new Set(['crunch', 'toe_touches', 'releve_jambes', 'crunch_inverse', 'battements', 'hollow_hold', 'hollow_rocks', 'v_ups', 'tuck_ups', 'hip_raise', 'dead_bug', 'velo', 'pont_fessier', 'rowing_table', 'rowing_supination', 'planche_inversee']);
  const FACE_DOWN_TOP = new Set(['ytw', 'anges_inverses', 'tirage_sol']);
  const CACHE = {};
  function getDef(id) {
    if (CACHE[id]) return CACHE[id];
    const d = (DEFS[id] || DEFS.pompe_classique)();
    d.build = d.view === 'front' ? buildFront : buildSide;
    const n = d.frames.length, keys = new Set();
    d.frames.forEach((f) => Object.keys(f.p).forEach((k) => keys.add(k)));
    d.frames.forEach((f, i) => keys.forEach((k) => {
      if (k in f.p) return;
      for (let j = 1; j <= n; j++) { const g = d.frames[(i - j + n) % n]; if (k in g.p) { f.p[k] = clone(g.p[k]); break; } }
    }));
    d.total = d.frames.reduce((s, f) => s + (f.h || 0) + (f.d || 0), 0);
    d.lab = d.lab || (d.view === 'front' ? (d.top ? 'Vue de dessus' : 'Vue de face') : 'Vue de profil');
    d.flip = FACE_UP.has(id); d.flipTop = FACE_DOWN_TOP.has(id);
    // cadrage automatique : boîte englobante de toutes les poses (+ accessoires)
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const grow = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
    const probe = { def: d };
    for (let i = 0; i < 36; i++) { const J = Fig.prototype.pose.call(probe, (d.total * i) / 36); for (const k in J) grow(J[k].x, J[k].y); }
    for (const p of d.props || []) {
      if (p.t === 'box') { grow(p.x, p.y); grow(p.x + p.w, p.y); }
      else if (p.t === 'chair') { grow(p.x, F - p.h - 46); grow(p.x + p.w, F); }
      else if (p.t === 'table') { grow(p.x1 + 6, p.y - 4); }
      else if (p.t === 'bar') { grow(p.x1, p.y - 6); grow(p.x2, p.y); }
      else if (p.t === 'door') { grow(p.x + 16, p.hy - 40); }
      else if (p.t === 'mat') { grow(p.x, p.y); grow(p.x + p.w, p.y + p.h); }
      else if (p.t === 'wall') { grow(p.x, F - 40); }
    }
    const pad = 16, AR = 320 / 220;
    let w = Math.max(200, x1 - x0 + pad * 2), h = y1 - y0 + pad * 2;
    const bottom = d.noFloor ? y1 + pad : Math.max(y1 + pad * 0.6, F + 10);
    if (!d.noFloor) h = bottom - (y0 - pad);
    if (w / h > AR) h = w / AR; else w = h * AR;
    const cx = (x0 + x1) / 2, top = d.noFloor ? (y0 + y1) / 2 - h / 2 : bottom - h;
    d.box = { x: cx - w / 2, y: top, w, h };
    return (CACHE[id] = d);
  }

  // ---------- rendu SVG ----------
  const NS = 'http://www.w3.org/2000/svg';
  function mk(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const ZONE = {
    ua: ['triceps', 'biceps'], fa: ['avantBras'],
    tu: ['pecs', 'pecsSup', 'dorsaux', 'trapezes', 'rhomboides', 'dentele'],
    tl: ['abdosHaut', 'abdosBas', 'obliques', 'transverse', 'lombaires'],
    th: ['quadriceps', 'ischios', 'adducteurs', 'psoas'], sn: ['mollets', 'tibial'],
    jSh: ['deltAnt', 'deltLat', 'deltPost'], jHip: ['fessiers', 'psoas'],
  };
  const SIDE_ORDER = [
    ['l', 'uaF', 'sh', 'elF', 10, 'ua', 'far'], ['l', 'faF', 'elF', 'wrF', 8.5, 'fa', 'far'],
    ['l', 'thF', 'hip', 'knF', 13, 'th', 'far'], ['l', 'snF', 'knF', 'anF', 10.5, 'sn', 'far'], ['l', 'ftF', 'anF', 'toF', 6, 'sn', 'far'],
    ['l', 'tl', 'hip', 'mid', 17, 'tl', 'torso'], ['l', 'tu', 'mid', 'sh', 20, 'tu', 'torso'], ['l', 'nk', 'sh', 'neck', 8, null, 'torso'],
    ['c', 'head', 10.5],
    ['l', 'thN', 'hip', 'knN', 13, 'th', 'near'], ['l', 'snN', 'knN', 'anN', 10.5, 'sn', 'near'], ['l', 'ftN', 'anN', 'toN', 6, 'sn', 'near'],
    ['j', 'hip', 6.8, 'jHip'],
    ['l', 'uaN', 'sh', 'elN', 10, 'ua', 'near'], ['l', 'faN', 'elN', 'wrN', 8.5, 'fa', 'near'],
    ['j', 'sh', 6.4, 'jSh'],
  ];
  const FRONT_LEGS = [
    ['l', 'thL', 'hipL', 'knL', 13, 'th', 'near2'], ['l', 'snL', 'knL', 'anL', 10.5, 'sn', 'near2'], ['l', 'ftL', 'anL', 'toL', 6, 'sn', 'near2'],
    ['l', 'thR', 'hipR', 'knR', 13, 'th', 'near'], ['l', 'snR', 'knR', 'anR', 10.5, 'sn', 'near'], ['l', 'ftR', 'anR', 'toR', 6, 'sn', 'near'],
  ];
  const FRONT_BODY = [
    ['p', 'abdo', ['waL', 'waR', 'hipR', 'hipL'], 'tl'], ['p', 'chest', ['shL', 'shR', 'waR', 'waL'], 'tu'],
    ['l', 'nk', 'sm', 'neck', 8, null, 'torso'],
    ['l', 'uaL', 'shL', 'elL', 10, 'ua', 'near2'], ['l', 'faL', 'elL', 'wrL', 8.5, 'fa', 'near2'],
    ['l', 'uaR', 'shR', 'elR', 10, 'ua', 'near'], ['l', 'faR', 'elR', 'wrR', 8.5, 'fa', 'near'],
    ['j', 'shL', 6.6, 'jSh'], ['j', 'shR', 6.6, 'jSh'],
    ['c', 'head', 11],
  ];
  function drawProps(g, props) {
    for (const p of props) {
      if (p.t === 'box') mk('rect', { x: p.x, y: p.y, width: p.w, height: p.h, rx: 3, class: 'pr' }, g);
      else if (p.t === 'chair') {
        const top = F - p.h;
        mk('line', { x1: p.x + 4, y1: top, x2: p.x + 4, y2: F, class: 'prl' }, g);
        mk('line', { x1: p.x + p.w - 4, y1: top, x2: p.x + p.w - 4, y2: F, class: 'prl' }, g);
        mk('line', { x1: p.x + 3, y1: top, x2: p.x + 3, y2: top - 46, class: 'prl' }, g);
        mk('rect', { x: p.x, y: top - 3, width: p.w, height: 6, rx: 2, class: 'pr' }, g);
      } else if (p.t === 'table') {
        mk('line', { x1: p.x1 + 12, y1: p.y, x2: p.x1 + 12, y2: F, class: 'prl dim' }, g);
        mk('line', { x1: p.x2 - 8, y1: p.y, x2: p.x2 - 8, y2: F, class: 'prl' }, g);
        mk('rect', { x: p.x1, y: p.y - 3, width: p.x2 - p.x1, height: 7, rx: 2, class: 'pr' }, g);
      } else if (p.t === 'bar') {
        mk('line', { x1: p.x1, y1: p.y - 8, x2: p.x1, y2: F, class: 'prl dim' }, g);
        mk('line', { x1: p.x2, y1: p.y - 8, x2: p.x2, y2: F, class: 'prl dim' }, g);
        mk('line', { x1: p.x1 - 4, y1: p.y, x2: p.x2 + 4, y2: p.y, class: 'prb' }, g);
      } else if (p.t === 'door') {
        mk('rect', { x: p.x, y: 18, width: 16, height: F - 18, rx: 2, class: 'pr' }, g);
        mk('circle', { cx: p.hx, cy: p.hy, r: 3.6, class: 'prk' }, g);
      } else if (p.t === 'wall') mk('rect', { x: p.x, y: -200, width: p.w, height: F + 200, class: 'pr' }, g);
      else if (p.t === 'wallBack') mk('rect', { x: 92, y: 8, width: 136, height: F - 8, rx: 4, class: 'pr soft' }, g);
      else if (p.t === 'mat') mk('rect', { x: p.x, y: p.y, width: p.w, height: p.h, rx: 12, class: 'mat' }, g);
    }
  }

  const FIGS = new Set();
  let raf = 0, lastTs = 0, frameN = 0;
  const io = typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver((es) => es.forEach((e) => { const f = e.target.__fig; if (f) f.visible = e.isIntersecting; }), { rootMargin: '60px' })
    : null;
  function loop(ts) {
    const dt = Math.min(50, ts - (lastTs || ts));
    lastTs = ts; frameN++;
    for (const f of FIGS) {
      if (!f.svg.isConnected) { FIGS.delete(f); if (io) io.unobserve(f.svg); continue; }
      if (!f.visible || !f.playing || document.hidden) continue;
      if (f.mini && (frameN & 1)) { f.acc += dt; continue; }
      f.advance(dt + f.acc); f.acc = 0;
    }
    raf = FIGS.size ? requestAnimationFrame(loop) : 0;
  }
  const f1 = (v) => Math.round(v * 10) / 10;
  function setL(el, a, b) { el.setAttribute('x1', f1(a.x)); el.setAttribute('y1', f1(a.y)); el.setAttribute('x2', f1(b.x)); el.setAttribute('y2', f1(b.y)); }

  class Fig {
    constructor(host, id, mus = {}, opt = {}) {
      const def = getDef(id);
      this.def = def; this.id = id; this.mini = !!opt.mini; this.speed = opt.speed || 1;
      this.playing = opt.autoplay !== false; this.visible = true; this.acc = 0;
      this.t = (opt.phase || 0) * def.total; this.onRep = opt.onRep || null; this.rep = 0;
      const P1 = new Set(mus.p || []), P2 = new Set(mus.s || []);
      const lvl = (z) => { const ms = ZONE[z] || []; if (ms.some((m) => P1.has(m))) return 'm1'; if (ms.some((m) => P2.has(m))) return 'm2'; return ''; };
      const B = def.box;
      const svg = (this.svg = mk('svg', { viewBox: `${f1(B.x)} ${f1(B.y)} ${f1(B.w)} ${f1(B.h)}`, class: 'fig' + (this.mini ? ' mini' : ''), 'aria-hidden': 'true' }));
      svg.__fig = this;
      const gp = mk('g', { class: 'props' }, svg);
      if (!def.noFloor) mk('line', { x1: f1(B.x + 6), y1: F + 1.5, x2: f1(B.x + B.w - 6), y2: F + 1.5, class: 'fl' }, gp);
      drawProps(gp, def.props || []);
      this.shd = def.noFloor ? null : mk('ellipse', { class: 'shd', cx: 160, cy: F + 1.5, rx: 40, ry: 3.4 }, svg);
      const gG = mk('g', { class: 'glow' }, svg), gB = mk('g', { class: 'bodyg' }, svg);
      this.segs = []; this.polys = []; this.dots = [];
      const lw = def.legW || 1;
      let order;
      if (def.view === 'front') order = def.legsFront ? [...FRONT_BODY.slice(0, 2), ...FRONT_LEGS, ...FRONT_BODY.slice(2)] : [...FRONT_LEGS, ...FRONT_BODY];
      else order = SIDE_ORDER;
      if (def.towel) order = [...order.slice(0, -2), ['t'], ...order.slice(-2)];
      for (const it of order) {
        if (it[0] === 'l') {
          const [, key, a, b, w0, zone, tone] = it;
          const isLeg = zone === 'th' || zone === 'sn';
          const w = isLeg && def.view === 'front' ? w0 * lw : w0;
          const L = zone ? lvl(zone) : '';
          const tn = isLeg && def.legTone ? def.legTone : tone;
          const el = mk('line', { class: 'sg ' + tn + (L ? ' ' + L : ''), 'stroke-width': w }, gB);
          const g = L === 'm1' ? mk('line', { class: 'gl', 'stroke-width': w + 8 }, gG) : null;
          this.segs.push({ key, a, b, el, g, on: true });
        } else if (it[0] === 'p') {
          const [, key, pts, zone] = it;
          const L = lvl(zone);
          const el = mk('polygon', { class: 'pt' + (L ? ' ' + L : '') }, gB);
          const g = L === 'm1' ? mk('polygon', { class: 'glp' }, gG) : null;
          this.polys.push({ key, pts, el, g });
        } else if (it[0] === 'c') {
          const el = mk('circle', { class: 'hd', r: it[2] }, gB);
          this.dots.push({ k: it[1], el });
        } else if (it[0] === 'j') {
          const L = lvl(it[3]);
          const el = mk('circle', { class: 'jt' + (L ? ' ' + L : ''), r: it[2] }, gB);
          const g = L === 'm1' ? mk('circle', { class: 'glc', r: it[2] + 5 }, gG) : null;
          this.dots.push({ k: it[1], el, g });
        } else if (it[0] === 't') {
          this.towel = mk('path', { class: 'towel' }, gB);
        }
      }
      if (def.fist) { this.dots.push({ k: 'wrF', el: mk('circle', { class: 'hd far', r: 5 }, gB) }); this.dots.push({ k: 'wrN', el: mk('circle', { class: 'hd', r: 5.4 }, gB) }); }
      if (def.lab && !this.mini && opt.label !== false) mk('text', { x: f1(B.x + 10), y: f1(B.y + 16 * B.h / 220), class: 'vl', style: `font-size:${f1(9 * B.h / 220)}px` }, svg).textContent = def.lab;
      host.appendChild(svg);
      this.draw(this.pose(this.t));
      FIGS.add(this);
      if (io) io.observe(svg);
      if (!raf) raf = requestAnimationFrame(loop);
    }
    pose(t) {
      const fr = this.def.frames, n = fr.length;
      let tt = ((t % this.def.total) + this.def.total) % this.def.total;
      for (let i = 0; i < n; i++) {
        const f = fr[i];
        if (tt < (f.h || 0)) return this.def.build(f.p);
        tt -= f.h || 0;
        if (tt < f.d) { const g = fr[(i + 1) % n]; return this.def.build(mix(f.p, g.p, (EASE[f.e] || EASE.io)(tt / f.d))); }
        tt -= f.d;
      }
      return this.def.build(fr[0].p);
    }
    advance(dt) {
      this.t += dt * this.speed;
      const r = Math.floor(this.t / this.def.total) * (this.def.rpl || 1);
      if (r !== this.rep) { this.rep = r; if (this.onRep) this.onRep(r); }
      this.draw(this.pose(this.t));
    }
    draw(J) {
      for (const s of this.segs) {
        const a = J[s.a], b = J[s.b];
        if (!a || !b) { if (s.on) { s.el.style.display = 'none'; if (s.g) s.g.style.display = 'none'; s.on = false; } continue; }
        if (!s.on) { s.el.style.display = ''; if (s.g) s.g.style.display = ''; s.on = true; }
        setL(s.el, a, b); if (s.g) setL(s.g, a, b);
      }
      for (const p of this.polys) {
        const str = p.pts.map((k) => f1(J[k].x) + ',' + f1(J[k].y)).join(' ');
        p.el.setAttribute('points', str); if (p.g) p.g.setAttribute('points', str);
      }
      for (const d of this.dots) {
        const q = J[d.k]; if (!q) continue;
        d.el.setAttribute('cx', f1(q.x)); d.el.setAttribute('cy', f1(q.y));
        if (d.g) { d.g.setAttribute('cx', f1(q.x)); d.g.setAttribute('cy', f1(q.y)); }
      }
      if (this.towel) {
        const tw = this.def.towel;
        let a, b;
        if (tw === 'hands') { a = J.wrL; b = J.wrR; } else { a = J.wrN; b = tw; }
        if (a && b) {
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + (tw === 'hands' ? 2 : 6);
          this.towel.setAttribute('d', `M${f1(a.x)} ${f1(a.y)} Q${f1(mx)} ${f1(my)} ${f1(b.x)} ${f1(b.y)}`);
        }
      }
      if (this.shd) {
        let mn = 1e9, mx = -1e9, my = -1e9;
        for (const k in J) { const q = J[k]; if (q.x < mn) mn = q.x; if (q.x > mx) mx = q.x; if (q.y > my) my = q.y; }
        const gap = Math.max(0, F - my);
        this.shd.setAttribute('cx', f1((mn + mx) / 2));
        this.shd.setAttribute('rx', f1(Math.max(14, (mx - mn) / 2 + 6 - gap * 0.2)));
        this.shd.style.opacity = clamp(0.55 - gap / 90, 0.12, 0.55).toFixed(2);
      }
    }
    play() { this.playing = true; }
    pause() { this.playing = false; }
    toggle() { this.playing = !this.playing; return this.playing; }
    setSpeed(s) { this.speed = s; }
    reset() { this.t = 0; this.rep = 0; this.draw(this.pose(0)); }
    destroy() { FIGS.delete(this); if (io) io.unobserve(this.svg); this.svg.remove(); }
  }

  // Image fixe (SVG autonome, couleurs en ligne) d'une pose : sert aux cadrans de la montre.
  function staticSVG(id, mus = {}, phase = 0.5, pal = {}) {
    const def = getDef(id), C = Object.assign({ near: '#e6eaf0', near2: '#c4cad4', far: '#69717f', torso: '#cdd3dc', hot: '#ff5a36', hotD: '#b5442b', warm: '#ffa36a', warmD: '#8f6449' }, pal);
    const J = Fig.prototype.pose.call({ def }, def.total * phase);
    const P1 = new Set(mus.p || []), P2 = new Set(mus.s || []);
    const lvl = (z) => { const ms = ZONE[z] || []; return ms.some((m) => P1.has(m)) ? 2 : ms.some((m) => P2.has(m)) ? 1 : 0; };
    const col = (tone, L) => (L === 2 ? (tone === 'far' ? C.hotD : C.hot) : L === 1 ? (tone === 'far' ? C.warmD : C.warm) : C[tone] || C.near);
    const order = def.view === 'front' ? (def.legsFront ? [...FRONT_BODY.slice(0, 2), ...FRONT_LEGS, ...FRONT_BODY.slice(2)] : [...FRONT_LEGS, ...FRONT_BODY]) : SIDE_ORDER;
    let out = '';
    for (const it of order) {
      if (it[0] === 'l') {
        const [, , a, b, w0, zone, tone] = it, A = J[a], B = J[b];
        if (!A || !B) continue;
        const isLeg = zone === 'th' || zone === 'sn';
        const w = isLeg && def.view === 'front' ? w0 * (def.legW || 1) : w0;
        out += `<line x1="${f1(A.x)}" y1="${f1(A.y)}" x2="${f1(B.x)}" y2="${f1(B.y)}" stroke="${col(isLeg && def.legTone ? def.legTone : tone, zone ? lvl(zone) : 0)}" stroke-width="${w}" stroke-linecap="round"/>`;
      } else if (it[0] === 'p') {
        const pts = it[2].map((k) => `${f1(J[k].x)},${f1(J[k].y)}`).join(' ');
        out += `<polygon points="${pts}" fill="${col('torso', lvl(it[3]))}"/>`;
      } else if (it[0] === 'c') {
        const q = J[it[1]]; if (q) out += `<circle cx="${f1(q.x)}" cy="${f1(q.y)}" r="${it[2]}" fill="${C.near}"/>`;
      } else if (it[0] === 'j') {
        const q = J[it[1]], L = lvl(it[3]); if (q) out += `<circle cx="${f1(q.x)}" cy="${f1(q.y)}" r="${it[2]}" fill="${L ? col('near', L) : C.near}"/>`;
      }
    }
    const B = def.box;
    return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(B.x)} ${f1(B.y)} ${f1(B.w)} ${f1(B.h)}">${out}</svg>`, ratio: B.w / B.h };
  }

  window.ForgeAnim = {
    staticSVG,
    pose: (id, t) => Fig.prototype.pose.call({ def: getDef(id) }, t),
    info: (id) => getDef(id),
    zones: ZONE,
    mount: (host, id, mus, opt) => new Fig(host, id, mus, opt),
    has: (id) => !!DEFS[id],
    ids: () => Object.keys(DEFS),
    cycleMs: (id) => getDef(id).total,
    repsPerCycle: (id) => getDef(id).rpl || 1,
    _getDef: getDef,
  };
})();
