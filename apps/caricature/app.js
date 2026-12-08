// Grosse Tête : interface de l'atelier de caricature.
import { FaceLandmarker, ImageSegmenter } from './vendor/vision_bundle.mjs';
import { analyze, estimateHead, buildWarp, computeCrop, macroForward, makeMacro } from './geometry.js';
import { FRAMES, FONTS, artAspect, drawPoster, makeText, autoTexts } from './frames.js';
import { STICKERS, CATS, drawSticker, stickerIcon, stickerText } from './stickers.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DPR = Math.min(2, window.devicePixelRatio || 1);
const COARSE = matchMedia('(pointer: coarse)').matches;

// ---------- Réglages proposés ----------
const BASE = { exag: 2.0, head: 1.5, body: 0.68, zoom: 0.3, nose: 0.3, mouth: 0.12, smile: 0.2, eyes: 0.15, brows: 0.05, chin: 0.15, forehead: 0.12, jaw: 0, cheeks: 0, auto: true };
const PRESETS = [
  { k: 'subtil', label: 'Subtil', p: { exag: 1.2, head: 1.25, body: 0.85, nose: 0.1, mouth: 0.05, smile: 0.1, eyes: 0.05, brows: 0, chin: 0.05, forehead: 0.05, jaw: 0, cheeks: 0 } },
  { k: 'classique', label: 'Classique', p: {} },
  { k: 'enorme', label: 'Énorme', p: { exag: 2.8, head: 1.75, body: 0.58, nose: 0.5, mouth: 0.2, smile: 0.35, eyes: 0.25, brows: 0.15, chin: 0.25, forehead: 0.2, jaw: 0.1, cheeks: 0.15 } },
  { k: 'delirant', label: 'Délirant', p: { exag: 3.6, head: 1.95, body: 0.5, nose: 0.75, mouth: 0.3, smile: 0.5, eyes: 0.4, brows: 0.3, chin: 0.35, forehead: 0.3, jaw: 0.2, cheeks: 0.3 } },
  { k: 'surprise', label: 'Surprise', p: null },
];
const pct = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(Math.round(v * 100))} %`;
const SL_PROPS = [
  { k: 'exag', label: 'Exagération des traits', min: 0, max: 4, step: 0.05, fmt: (v) => `×${(1 + v).toFixed(1)}` },
  { k: 'head', label: 'Grosse tête', min: 1, max: 2.1, step: 0.01, fmt: (v) => `×${v.toFixed(2)}` },
  { k: 'body', label: 'Taille du corps', min: 0.45, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)} %` },
  { k: 'zoom', label: 'Cadrage', min: 0, max: 1, step: 0.01, fmt: (v) => (v < 0.34 ? 'Serré' : v < 0.67 ? 'Moyen' : 'Large') },
];
const SL_TRAITS = [['nose', 'Nez'], ['mouth', 'Bouche'], ['smile', 'Sourire'], ['eyes', 'Yeux'], ['brows', 'Sourcils'], ['chin', 'Menton'], ['forehead', 'Front'], ['jaw', 'Mâchoire'], ['cheeks', 'Joues']]
  .map(([k, label]) => ({ k, label, min: -1, max: 1, step: 0.01, fmt: pct }));
const SL_ADJ = [['bright', 'Lumière'], ['contrast', 'Contraste'], ['sat', 'Couleurs'], ['warm', 'Chaleur'], ['sharp', 'Netteté', 0, 1], ['vignette', 'Vignette'], ['grain', 'Grain', 0, 1]]
  .map(([k, label, min = -1, max = 1]) => ({ k, label, min, max, step: 0.01, fmt: pct }));
const STYLES = [
  { k: 'studio', name: 'Studio', sw: 'radial-gradient(circle at 40% 35%,#ffe2c4,#d9915f 45%,#5a2a14)' },
  { k: 'oil', name: 'Huile', sw: 'repeating-linear-gradient(115deg,#c8862e 0 6px,#8f3b1f 6px 11px,#e7b552 11px 15px)' },
  { k: 'aquarelle', name: 'Aquarelle', sw: 'radial-gradient(circle at 30% 40%,#9fd3f0 0 22%,transparent 23%),radial-gradient(circle at 68% 60%,#f5a7b8 0 26%,transparent 27%),#fbf7ef' },
  { k: 'fusain', name: 'Fusain', sw: 'repeating-linear-gradient(45deg,#333 0 1px,#f4f1ea 1px 5px)' },
  { k: 'bd', name: 'BD', sw: 'radial-gradient(#1d1416 22%,transparent 24%) 0 0/9px 9px,#ffcd38' },
  { k: 'vintage', name: 'Rétro', sw: 'linear-gradient(135deg,#e9d6ae,#8a6a3e)' },
];
const BGS = [{ k: 'color', name: 'Couleur' }, { k: 'rays', name: 'Rayons' }, { k: 'blur', name: 'Flou' }, { k: 'photo', name: "Photo d'origine" }];
const hex3 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const PALETTES = [['#ffe08a', '#b0262e'], ['#bff3ee', '#0f5e6b'], ['#efe1ff', '#5a3a8a'], ['#e3f7d2', '#2e6b3a'], ['#ffe1cc', '#b8573a'], ['#ffd6e5', '#b32766'], ['#dff0ff', '#2c5d9e'], ['#6a7aa8', '#0d1020']];
const TOOLS = [{ k: 'push', name: 'Pousser' }, { k: 'bulge', name: 'Gonfler' }, { k: 'pinch', name: 'Rétrécir' }, { k: 'restore', name: 'Restaurer' }];
const STK_COLORS = ['#1d1416', '#e8132b', '#2b6be8', '#ffd23f', '#1fa34a', '#ff3b6b', '#8a4bd8', '#ffffff'];

// ---------- État ----------
let doc = null;            // caricature en cours (enregistrée)
let S = null;              // { canvas, W, H, an, head, mask }
let art = null;            // { img: ImageData, mask: canvas, crop, sc, warp } dernier rendu
let field = null;          // retouches au doigt : Float32Array(LN*LN*2), en unités de R
const LN = 96;
let tab = 'welcome', tool = 'push', brush = { size: 0.16, force: 0.5 }, selStk = null, comparing = false;
const view = $('#view'), vctx = view.getContext('2d');
const liqCanvas = document.createElement('canvas'), finalCanvas = document.createElement('canvas'), maskCanvas = document.createElement('canvas');
let liqOut = null;

// ---------- Utilitaires d'interface ----------
let toastT = 0;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
function busy(on, text, p) {
  $('#busy').hidden = !on;
  if (text) $('#busyText').textContent = text;
  $('#busyBar').parentElement.style.display = p == null ? 'none' : '';
  if (p != null) $('#busyBar').style.width = `${Math.round(p * 100)}%`;
}
const fontsReady = (async () => { try { await Promise.all(FONTS.map((f) => document.fonts.load(f))); } catch (e) { /* polices de secours */ } })();

// ---------- Modèles de détection ----------
const MODEL_FILES = [['vendor/wasm/vision_wasm_internal.wasm', 9574032], ['models/face_landmarker.task', 3758596], ['models/selfie_segmenter.tflite', 249537]];
let modelsP = null, modelProgress = 0, modelListener = null;
async function fetchBytes(url, size, onp) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Téléchargement impossible : ' + url);
  if (!r.body || !r.body.getReader) { const b = new Uint8Array(await r.arrayBuffer()); onp(b.length); return b; }
  const total = +r.headers.get('content-length') || size, rd = r.body.getReader(), parts = [];
  let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onp(Math.min(got, total)); }
  const out = new Uint8Array(got); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
function loadModels() {
  if (modelsP) return modelsP;
  modelsP = (async () => {
    const tot = MODEL_FILES.reduce((a, f) => a + f[1], 0), got = MODEL_FILES.map(() => 0);
    const bufs = await Promise.all(MODEL_FILES.map(([u, sz], i) => fetchBytes(u, sz, (b) => { got[i] = b; modelProgress = got.reduce((a, x) => a + x, 0) / tot; modelListener && modelListener(modelProgress); })));
    const fileset = { wasmLoaderPath: new URL('vendor/wasm/vision_wasm_internal.js', location.href).href, wasmBinaryPath: URL.createObjectURL(new Blob([bufs[0]], { type: 'application/wasm' })) };
    const face = await FaceLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetBuffer: bufs[1], delegate: 'CPU' }, runningMode: 'IMAGE', numFaces: 3 });
    const seg = await ImageSegmenter.createFromOptions(fileset, { baseOptions: { modelAssetBuffer: bufs[2], delegate: 'CPU' }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false });
    return { face, seg };
  })();
  modelsP.catch(() => { modelsP = null; });
  return modelsP;
}

// ---------- Worker ----------
const worker = new Worker('render-worker.js', { type: 'module' });
let wid = 0; const pending = new Map();
worker.onmessage = (e) => { const m = e.data, p = pending.get(m.id); if (!p) return; pending.delete(m.id); if (m.type === 'error') p.rej(new Error(m.message)); else p.res(m); };
worker.onerror = (e) => { console.error(e); toast('Le moteur de rendu a rencontré un problème.'); };
function wcall(msg, tr) { const id = ++wid; msg.id = id; return new Promise((res, rej) => { pending.set(id, { res, rej }); worker.postMessage(msg, tr || []); }); }

// ---------- Document ----------
function newDoc(name, gender, trait) {
  const d = { id: 'c' + Date.now().toString(36), name, gender, trait, created: Date.now(), updated: Date.now(),
    params: { ...BASE }, preset: 'classique', style: 'studio', bg: { mode: 'color', pal: 0 },
    adj: { bright: 0, contrast: 0, sat: 0, warm: 0, sharp: 0, vignette: 0, grain: 0 }, frame: 'gallery', stickers: [], edited: {} };
  d.texts = autoTexts(d);
  return d;
}
const lite = () => { const { src, thumb, liq, ...rest } = doc; return rest; };

// Annuler / rétablir
const hist = { s: [], i: -1 };
function commit() {
  if (!doc) return;
  hist.s = hist.s.slice(0, hist.i + 1);
  hist.s.push({ d: JSON.stringify(lite()), f: field ? field.slice() : null });
  if (hist.s.length > 40) hist.s.shift();
  hist.i = hist.s.length - 1;
  updUndo(); scheduleSave();
}
function restore(h) {
  const keep = { src: doc.src };
  doc = Object.assign(JSON.parse(h.d), keep);
  field = h.f ? h.f.slice() : new Float32Array(LN * LN * 2);
  selStk = null; syncUI(); render('full'); scheduleSave();
}
function updUndo() { $('#btnUndo').disabled = hist.i <= 0; $('#btnRedo').disabled = hist.i >= hist.s.length - 1; }
$('#btnUndo').onclick = () => { if (hist.i > 0) { hist.i--; restore(hist.s[hist.i]); updUndo(); } };
$('#btnRedo').onclick = () => { if (hist.i < hist.s.length - 1) { hist.i++; restore(hist.s[hist.i]); updUndo(); } };
addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
    e.preventDefault(); (e.shiftKey ? $('#btnRedo') : $('#btnUndo')).click();
  }
});

// ---------- Stockage local (IndexedDB) ----------
let dbP = null;
function db() {
  if (!dbP) dbP = new Promise((res, rej) => { const r = indexedDB.open('grosse-tete', 1); r.onupgradeneeded = () => r.result.createObjectStore('docs', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  return dbP;
}
async function dbDo(mode, fn) { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('docs', mode), st = t.objectStore('docs'), r = fn(st); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); }
let saveT = 0;
function scheduleSave() { clearTimeout(saveT); saveT = setTimeout(saveDoc, 900); }
async function saveDoc() {
  if (!doc || !doc.src) return;
  try {
    doc.updated = Date.now();
    const thumb = await posterBlob(320, 'image/jpeg', 0.8);
    const rec = { ...lite(), src: doc.src, thumb, liq: field ? field.buffer.slice(0) : null };
    await dbDo('readwrite', (st) => st.put(rec));
  } catch (e) { console.warn('Sauvegarde impossible', e); }
}

// ---------- Chargement d'une photo ----------
async function bitmapFrom(blob) {
  try { return await createImageBitmap(blob, { imageOrientation: 'from-image' }); } catch (e) { /* repli */ }
  const url = URL.createObjectURL(blob);
  try { const im = new Image(); im.src = url; await im.decode(); return im; } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
}
async function prepare(blob) {
  const bmp = await bitmapFrom(blob);
  const bw = bmp.width || bmp.naturalWidth, bh = bmp.height || bmp.naturalHeight;
  const k = Math.min(1, 2000 / Math.max(bw, bh)), W = Math.round(bw * k), H = Math.round(bh * k);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0, W, H);
  if (!modelsP || modelProgress < 1) {
    modelListener = (p) => busy(true, `Préparation du caricaturiste… ${Math.round(p * 13.6 * 10) / 10} / 13,6 Mo`, p);
    modelListener(modelProgress);
  }
  const m = await loadModels();
  modelListener = null;
  busy(true, 'Le caricaturiste observe le visage…');
  await new Promise((r) => setTimeout(r, 30));
  const det = m.face.detect(c);
  if (!det.faceLandmarks || !det.faceLandmarks.length) throw new Error('noface');
  let best = 0, ba = -1;
  det.faceLandmarks.forEach((l, i) => { let x0 = 1, x1 = 0, y0 = 1, y1 = 0; for (const p of l) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } const a = (x1 - x0) * (y1 - y0); if (a > ba) { ba = a; best = i; } });
  if (det.faceLandmarks.length > 1) toast('Plusieurs visages : je prends le plus grand.');
  let mask = null;
  try {
    const sr = m.seg.segment(c), cm = sr.confidenceMasks, mm = cm[cm.length - 1];
    const raw = mm.getAsFloat32Array();
    if (mm.width === W && mm.height === H) mask = raw.slice();
    else { mask = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) mask[y * W + x] = raw[Math.min(mm.height - 1, Math.floor(y * mm.height / H)) * mm.width + Math.min(mm.width - 1, Math.floor(x * mm.width / W))]; }
    if (sr.close) sr.close();
  } catch (e) { console.warn('Détourage indisponible', e); }
  const an = analyze(det.faceLandmarks[best], W, H), head = estimateHead(an, mask);
  const rgba = g.getImageData(0, 0, W, H).data;
  const msk = mask ? mask.slice() : null;
  await wcall({ type: 'source', w: W, h: H, rgba: rgba.buffer, mask: msk && msk.buffer }, msk ? [rgba.buffer, msk.buffer] : [rgba.buffer]);
  return { canvas: c, W, H, an, head, mask: !!mask };
}
async function openPhoto(file) {
  busy(true, 'Lecture de la photo…', null);
  try {
    const s = await prepare(file);
    busy(false);
    const who = await askName();
    S = s;
    doc = newDoc(who.name, who.gender, who.trait);
    doc.src = await new Promise((r) => s.canvas.toBlob(r, 'image/jpeg', 0.92));
    field = new Float32Array(LN * LN * 2);
    art = null; hist.s = []; hist.i = -1;
    started(); syncUI(); setTab('caricature');
    await render('full');
    commit();
  } catch (e) {
    busy(false);
    console.error(e);
    toast(e.message === 'noface' ? "Je ne trouve pas de visage. Essaie une photo plus nette, de face et bien éclairée." : 'Impossible de lire cette photo. Essaie une autre image.', 4200);
  }
}
async function openDoc(rec) {
  busy(true, 'Ouverture…', null);
  try {
    const s = await prepare(rec.src);
    S = s;
    const { liq, thumb, ...rest } = rec;
    doc = rest; doc.src = rec.src;
    field = liq ? new Float32Array(liq) : new Float32Array(LN * LN * 2);
    art = null; hist.s = []; hist.i = -1; selStk = null;
    busy(false); started(); syncUI(); setTab('caricature');
    await render('full'); commit();
  } catch (e) { busy(false); console.error(e); toast("Impossible d'ouvrir cette caricature."); }
}
function started() {
  $('#empty').hidden = true;
  $$('#tabs button').forEach((b) => { b.disabled = false; });
  $('#btnShare').disabled = false; $('#btnCompare').hidden = false; $('#install').hidden = true;
}
function askName() {
  return new Promise((res) => {
    const d = $('#dlgName');
    $('#nName').value = ''; $('#nTrait').value = '';
    let g = 'm';
    $$('#nGender button').forEach((b) => { b.classList.toggle('on', b.dataset.g === g); b.onclick = () => { g = b.dataset.g; $$('#nGender button').forEach((x) => x.classList.toggle('on', x === b)); }; });
    d.onclose = () => res({ name: $('#nName').value.trim() || (g === 'f' ? 'Cousine' : 'Cousin'), gender: g, trait: $('#nTrait').value.trim() });
    d.showModal();
  });
}
$('#file').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) { $('#dlgGallery').close(); openPhoto(f); } });
$('#stage').addEventListener('dragover', (e) => e.preventDefault());
$('#stage').addEventListener('drop', (e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f && f.type.startsWith('image/')) openPhoto(f); });

// ---------- Rendu ----------
let warpCache = { key: '', v: null };
function getWarp() {
  const key = JSON.stringify(doc.params);
  if (warpCache.key !== key) warpCache = { key, v: buildWarp(S.an, S.head, doc.params) };
  return warpCache.v;
}
function artTarget() {
  const r = $('#stage').getBoundingClientRect();
  return clamp(Math.round(Math.min(r.height * 0.9, r.width * 1.3) * DPR), 520, 1300);
}
function renderMsg(kind, outH) {
  const aspect = artAspect(doc.frame), warp = getWarp();
  const crop = computeCrop(S.head, warp.macro, aspect, doc.params.zoom, S.W, S.H, warp.outline, doc.frame === 'magazine' ? 0.1 : 0);
  outH = Math.round(outH); const outW = Math.round(outH * aspect), sc = crop.w / outW;
  const fc = macroForward(warp.macro, S.head.faceC[0], S.head.faceC[1]);
  const pal = PALETTES[doc.bg.pal] || PALETTES[0];
  const bg = { mode: doc.bg.mode, c1: hex3(pal[0]), c2: hex3(pal[1]) };
  const face = { x: (fc[0] - crop.x) / sc, y: (fc[1] - crop.y) / sc, r: S.head.faceR * warp.macro.M / sc };
  return { msg: { type: 'render', outW, outH, crop, warp, bg, style: doc.style, adj: doc.adj, face, export: kind === 'export', step: kind === 'export' ? 8 : 6,
    keyA: JSON.stringify([doc.params, doc.bg, outW, outH]), keyB: doc.style }, crop, sc, warp };
}
let rendering = false, want = null;
async function render(kind = 'full') {
  if (!doc || !S) return;
  want = kind;
  if (rendering) return;
  rendering = true;
  try {
    while (want) {
      const k = want; want = null;
      const h = artTarget() * (k === 'draft' ? 0.55 : 1);
      const { msg, crop, sc, warp } = renderMsg(k, h);
      const res = await wcall(msg);
      const img = new ImageData(new Uint8ClampedArray(res.rgba), res.w, res.h);
      const mk = new Uint8ClampedArray(res.mask), mi = new ImageData(res.w, res.h);
      for (let i = 0; i < mk.length; i++) { mi.data[4 * i + 3] = mk[i]; }
      maskCanvas.width = res.w; maskCanvas.height = res.h; maskCanvas.getContext('2d').putImageData(mi, 0, 0);
      art = { img, crop, sc, warp, w: res.w, h: res.h };
      liqOut = new ImageData(res.w, res.h);
      refreshArt();
    }
  } catch (e) { console.error(e); toast('Le rendu a échoué : ' + e.message.split('\n')[0]); }
  rendering = false;
}

// Repère de la tête (indépendant du cadrage) : centre et rayon R de la zone des retouches.
function headFrame(warp) {
  const c = macroForward(warp.macro, S.head.c[0], S.head.c[1]);
  return { cx: c[0], cy: c[1], R: 2.2 * warp.macro.M * S.head.hb };
}
function applyLiquify(src, dst, crop, sc, warp) {
  dst.data.set(src.data);
  if (!field) return;
  let gx0 = LN, gx1 = -1, gy0 = LN, gy1 = -1;
  for (let j = 0; j < LN; j++) for (let i = 0; i < LN; i++) { const o = 2 * (j * LN + i); if (field[o] !== 0 || field[o + 1] !== 0) { gx0 = Math.min(gx0, i); gx1 = Math.max(gx1, i); gy0 = Math.min(gy0, j); gy1 = Math.max(gy1, j); } }
  if (gx1 < 0) return;
  const hf = headFrame(warp), w = src.width, h = src.height, sd = src.data, dd = dst.data;
  const toArtX = (g) => ((hf.cx + (g / (LN - 1) * 2 - 1) * hf.R) - crop.x) / sc - 0.5;
  const toArtY = (g) => ((hf.cy + (g / (LN - 1) * 2 - 1) * hf.R) - crop.y) / sc - 0.5;
  const x0 = clamp(Math.floor(toArtX(gx0 - 1)), 0, w - 1), x1 = clamp(Math.ceil(toArtX(gx1 + 1)), 0, w - 1);
  const y0 = clamp(Math.floor(toArtY(gy0 - 1)), 0, h - 1), y1 = clamp(Math.ceil(toArtY(gy1 + 1)), 0, h - 1);
  const k = sc / hf.R, gs = (LN - 1) / 2;
  for (let y = y0; y <= y1; y++) {
    const v = ((crop.y + (y + 0.5) * sc) - hf.cy) / hf.R, gy = (v + 1) * gs;
    if (gy < 0 || gy >= LN - 1) continue;
    const jy = gy | 0, ty = gy - jy;
    for (let x = x0; x <= x1; x++) {
      const u = ((crop.x + (x + 0.5) * sc) - hf.cx) / hf.R, gx = (u + 1) * gs;
      if (gx < 0 || gx >= LN - 1) continue;
      const ix = gx | 0, tx = gx - ix, o = 2 * (jy * LN + ix), o2 = o + 2 * LN;
      const fx = (field[o] * (1 - tx) + field[o + 2] * tx) * (1 - ty) + (field[o2] * (1 - tx) + field[o2 + 2] * tx) * ty;
      const fy = (field[o + 1] * (1 - tx) + field[o + 3] * tx) * (1 - ty) + (field[o2 + 1] * (1 - tx) + field[o2 + 3] * tx) * ty;
      if (fx === 0 && fy === 0) continue;
      let sx = x + fx / k, sy = y + fy / k;
      sx = sx < 0 ? 0 : sx > w - 1.001 ? w - 1.001 : sx; sy = sy < 0 ? 0 : sy > h - 1.001 ? h - 1.001 : sy;
      const xi = sx | 0, yi = sy | 0, ax = sx - xi, ay = sy - yi, p = 4 * (yi * w + xi), q = p + 4 * w, di = 4 * (y * w + x);
      for (let c = 0; c < 3; c++) dd[di + c] = (sd[p + c] * (1 - ax) + sd[p + 4 + c] * ax) * (1 - ay) + (sd[q + c] * (1 - ax) + sd[q + 4 + c] * ax) * ay;
    }
  }
}
function stickerToArt(st, crop, sc, warp, W) {
  const hf = headFrame(warp);
  const x = ((hf.cx + st.u * hf.R) - crop.x) / sc, y = ((hf.cy + st.v * hf.R) - crop.y) / sc;
  return { ...st, x: x / W, y: y / W, s: st.s * hf.R / sc / W };
}
function composeArt(img, crop, sc, warp, outCanvas, liqBuf) {
  const w = img.width, h = img.height;
  applyLiquify(img, liqBuf, crop, sc, warp);
  liqCanvas.width = w; liqCanvas.height = h; liqCanvas.getContext('2d').putImageData(liqBuf, 0, 0);
  outCanvas.width = w; outCanvas.height = h;
  const g = outCanvas.getContext('2d'); g.drawImage(liqCanvas, 0, 0);
  for (const st of doc.stickers) drawSticker(g, stickerToArt(st, crop, sc, warp, w), w);
}
function refreshArt() {
  if (!art) return;
  composeArt(art.img, art.crop, art.sc, art.warp, finalCanvas, liqOut);
  drawStage();
}

// ---------- Scène ----------
let layout = null; // où l'œuvre est dessinée dans la scène (pixels de l'écran)
function sizeView() {
  const r = $('#stage').getBoundingClientRect(), w = Math.round(r.width * DPR), h = Math.round(r.height * DPR);
  if (view.width !== w || view.height !== h) { view.width = w; view.height = h; }
  return { w, h };
}
function placeholderArt() {
  const c = document.createElement('canvas'); c.width = 400; c.height = 525;
  const g = c.getContext('2d'), gr = g.createRadialGradient(200, 200, 30, 200, 260, 380);
  gr.addColorStop(0, '#ffe08a'); gr.addColorStop(1, '#b0262e'); g.fillStyle = gr; g.fillRect(0, 0, 400, 525);
  g.fillStyle = 'rgba(40,10,15,0.85)';
  g.beginPath(); g.ellipse(200, 210, 118, 138, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(95, 525); g.quadraticCurveTo(110, 380, 200, 372); g.quadraticCurveTo(290, 380, 305, 525); g.fill();
  g.fillStyle = '#ffcd38'; g.font = '800 150px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 200, 215);
  return c;
}
let phArt = null;
function drawStage() {
  const { w, h } = sizeView();
  vctx.setTransform(1, 0, 0, 1, 0, 0); vctx.clearRect(0, 0, w, h);
  const editing = tab === 'retouche' || tab === 'accessoires';
  if (!doc || !art) {
    phArt = phArt || placeholderArt();
    const f = FRAMES.gallery, avail = doc ? h * 0.86 : h * 0.84 - 78 * DPR, pw = Math.min(w * 0.72, avail / f.H), ph = pw * f.H;
    const x = (w - pw) / 2, y = h * 0.06;
    shadowRect(x, y, pw, ph);
    vctx.save(); vctx.translate(x, y);
    drawPoster(vctx, pw, ph, phArt, { frame: 'gallery', texts: { title: 'Votre cousin ici', subtitle: `Huile sur toile, ${new Date().getFullYear()}` } });
    vctx.restore();
    layout = null; return;
  }
  const a = finalCanvas, aspect = a.width / a.height;
  if (editing) {
    const m = 14 * DPR, bw = w - 2 * m, bh = h - 2 * m;
    let aw = bw, ah = aw / aspect; if (ah > bh) { ah = bh; aw = ah * aspect; }
    const x = (w - aw) / 2, y = (h - ah) / 2;
    shadowRect(x, y, aw, ah);
    if (comparing) drawBefore(x, y, aw, ah); else vctx.drawImage(a, x, y, aw, ah);
    layout = { x, y, w: aw, h: ah };
    if (tab === 'accessoires' && selStk) drawSelection();
    if (tab === 'retouche' && hover) { vctx.beginPath(); vctx.arc(hover.x, hover.y, brush.size * aw / 2, 0, 7); vctx.strokeStyle = 'rgba(255,255,255,.9)'; vctx.lineWidth = 2 * DPR; vctx.stroke(); vctx.strokeStyle = 'rgba(0,0,0,.5)'; vctx.lineWidth = 1 * DPR; vctx.stroke(); }
    return;
  }
  const f = FRAMES[doc.frame], mt = h * 0.07, mb = h * 0.04, mx = w * 0.05;
  let pw = w - 2 * mx, ph = pw * f.H; if (ph > h - mt - mb) { ph = h - mt - mb; pw = ph / f.H; }
  const x = (w - pw) / 2, y = mt + (h - mt - mb - ph) / 2;
  shadowRect(x, y, pw, ph);
  vctx.save(); vctx.translate(x, y);
  let src = a;
  if (comparing) { const c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const g = c.getContext('2d'); drawBeforeTo(g, 0, 0, c.width, c.height); src = c; }
  drawPoster(vctx, pw, ph, src, doc, maskCanvas);
  vctx.restore();
  layout = { x: x + f.art.x * pw, y: y + f.art.y * pw, w: f.art.w * pw, h: f.art.h * pw };
}
function shadowRect(x, y, w, h) {
  vctx.save(); vctx.shadowColor = 'rgba(0,0,0,0.55)'; vctx.shadowBlur = 30 * DPR; vctx.shadowOffsetY = 14 * DPR;
  vctx.fillStyle = '#000'; vctx.fillRect(x, y, w, h); vctx.restore();
}
function drawBeforeTo(g, x, y, w, h) {
  const crop = computeCrop(S.head, makeMacro(S.head, { head: 1, body: 1 }), w / h, doc.params.zoom, S.W, S.H, null, doc.frame === 'magazine' ? 0.1 : 0);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = '#222'; g.fillRect(x, y, w, h);
  const k = w / crop.w; g.drawImage(S.canvas, x - crop.x * k, y - crop.y * k, S.W * k, S.H * k);
  g.restore();
}
function drawBefore(x, y, w, h) { drawBeforeTo(vctx, x, y, w, h); }
new ResizeObserver(() => { drawStage(); if (doc && art && Math.abs(artTarget() - art.h) > 160) render('full'); }).observe($('#stage'));

// Comparer avec la photo d'origine (appui maintenu)
const cmp = $('#btnCompare');
const cmpOn = (e) => { e.preventDefault(); comparing = true; drawStage(); };
const cmpOff = () => { if (comparing) { comparing = false; drawStage(); } };
cmp.addEventListener('pointerdown', cmpOn); cmp.addEventListener('pointerup', cmpOff); cmp.addEventListener('pointerleave', cmpOff); cmp.addEventListener('pointercancel', cmpOff);
cmp.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------- Retouche au doigt et accessoires ----------
let hover = null;
const pointers = new Map();
let stroke = null, gesture = null, pumpT = 0;
function stagePt(e) { const r = view.getBoundingClientRect(); return { x: (e.clientX - r.left) * DPR, y: (e.clientY - r.top) * DPR }; }
function toHead(p) { // point de la scène -> repère de la tête (u, v)
  const hf = headFrame(art.warp), ax = (p.x - layout.x) / layout.w * art.w, ay = (p.y - layout.y) / layout.h * art.h;
  return { u: ((art.crop.x + ax * art.sc) - hf.cx) / hf.R, v: ((art.crop.y + ay * art.sc) - hf.cy) / hf.R };
}
function brushR() { const hf = headFrame(art.warp); return brush.size * art.w * art.sc / hf.R; }
function fieldOp(kind, c, d) {
  const old = field.slice(), r = brushR(), gs = (LN - 1) / 2, a = brush.force;
  const i0 = clamp(Math.floor((c.u - r + 1) * gs), 0, LN - 1), i1 = clamp(Math.ceil((c.u + r + 1) * gs), 0, LN - 1);
  const j0 = clamp(Math.floor((c.v - r + 1) * gs), 0, LN - 1), j1 = clamp(Math.ceil((c.v + r + 1) * gs), 0, LN - 1);
  const sample = (u, v, out) => {
    const gx = clamp((u + 1) * gs, 0, LN - 1.001), gy = clamp((v + 1) * gs, 0, LN - 1.001), ix = gx | 0, iy = gy | 0, tx = gx - ix, ty = gy - iy, o = 2 * (iy * LN + ix), o2 = o + 2 * LN;
    out[0] = (old[o] * (1 - tx) + old[o + 2] * tx) * (1 - ty) + (old[o2] * (1 - tx) + old[o2 + 2] * tx) * ty;
    out[1] = (old[o + 1] * (1 - tx) + old[o + 3] * tx) * (1 - ty) + (old[o2 + 1] * (1 - tx) + old[o2 + 3] * tx) * ty;
  };
  const s = [0, 0];
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const u = i / gs - 1, v = j / gs - 1, dd = Math.hypot(u - c.u, v - c.v) / r;
    if (dd >= 1) continue;
    const fo = (1 - dd * dd) ** 2, o = 2 * (j * LN + i);
    if (kind === 'push') { const k = fo * (0.4 + a * 0.6); sample(u - d.u * k, v - d.v * k, s); field[o] = s[0] - d.u * k; field[o + 1] = s[1] - d.v * k; }
    else if (kind === 'bulge' || kind === 'pinch') {
      const k = (kind === 'bulge' ? 1 : -1) * fo * a * 0.06, qu = c.u + (u - c.u) * (1 - k), qv = c.v + (v - c.v) * (1 - k);
      sample(qu, qv, s); field[o] = s[0] + qu - u; field[o + 1] = s[1] + qv - v;
    } else { const k = 1 - fo * a * 0.25; field[o] = old[o] * k; field[o + 1] = old[o + 1] * k; }
  }
}
let liqRaf = 0;
function liqRefresh() { if (!liqRaf) liqRaf = requestAnimationFrame(() => { liqRaf = 0; refreshArt(); }); }
function hitSticker(p) {
  for (let i = doc.stickers.length - 1; i >= 0; i--) {
    const st = doc.stickers[i], b = stkBox(st);
    const dx = p.x - b.x, dy = p.y - b.y, c = Math.cos(-st.r), s = Math.sin(-st.r), lx = dx * c - dy * s, ly = dx * s + dy * c;
    if (Math.abs(lx) < b.w / 2 + 8 * DPR && Math.abs(ly) < b.h / 2 + 8 * DPR) return st;
  }
  return null;
}
function stkBox(st) { // centre et taille d'un accessoire dans la scène
  const hf = headFrame(art.warp), k = layout.w / art.w;
  const x = layout.x + ((hf.cx + st.u * hf.R) - art.crop.x) / art.sc * k, y = layout.y + ((hf.cy + st.v * hf.R) - art.crop.y) / art.sc * k;
  const w = st.s * hf.R / art.sc * k;
  return { x, y, w, h: w * (STICKERS[st.type].ratio || 1) };
}
function handlePos(st) { const b = stkBox(st), c = Math.cos(st.r), s = Math.sin(st.r), lx = b.w / 2 + 6 * DPR, ly = b.h / 2 + 6 * DPR; return { x: b.x + lx * c - ly * s, y: b.y + lx * s + ly * c }; }
function drawSelection() {
  const st = selStk, b = stkBox(st);
  vctx.save(); vctx.translate(b.x, b.y); vctx.rotate(st.r);
  vctx.setLineDash([6 * DPR, 5 * DPR]); vctx.lineWidth = 2 * DPR; vctx.strokeStyle = '#fff';
  vctx.strokeRect(-b.w / 2 - 6 * DPR, -b.h / 2 - 6 * DPR, b.w + 12 * DPR, b.h + 12 * DPR);
  vctx.restore();
  const hp = handlePos(st);
  vctx.beginPath(); vctx.arc(hp.x, hp.y, 13 * DPR, 0, 7); vctx.fillStyle = '#ffcd38'; vctx.fill(); vctx.lineWidth = 3 * DPR; vctx.strokeStyle = '#fff'; vctx.stroke();
  vctx.beginPath(); vctx.arc(hp.x, hp.y, 5 * DPR, -0.5, 2.6); vctx.strokeStyle = '#1d1416'; vctx.lineWidth = 2 * DPR; vctx.stroke();
}
view.addEventListener('pointerdown', (e) => {
  if (!layout || !art || !(tab === 'retouche' || tab === 'accessoires')) return;
  view.setPointerCapture(e.pointerId);
  const p = stagePt(e); pointers.set(e.pointerId, p);
  if (tab === 'retouche') {
    if (pointers.size > 1) return;
    stroke = { last: toHead(p) }; hover = p;
    if (tool !== 'push') { fieldOp(tool, stroke.last); liqRefresh(); clearInterval(pumpT); pumpT = setInterval(() => { if (stroke) { fieldOp(tool, stroke.last); liqRefresh(); } }, 50); }
    drawStage();
  } else {
    if (pointers.size === 2 && selStk) {
      const [a, b] = [...pointers.values()];
      gesture = { kind: 'pinch', d0: Math.hypot(b.x - a.x, b.y - a.y), a0: Math.atan2(b.y - a.y, b.x - a.x), s0: selStk.s, r0: selStk.r };
      return;
    }
    if (selStk && Math.hypot(p.x - handlePos(selStk).x, p.y - handlePos(selStk).y) < 26 * DPR) {
      const b = stkBox(selStk);
      gesture = { kind: 'handle', cx: b.x, cy: b.y, d0: Math.hypot(p.x - b.x, p.y - b.y), a0: Math.atan2(p.y - b.y, p.x - b.x), s0: selStk.s, r0: selStk.r };
      return;
    }
    const hit = hitSticker(p);
    selStk = hit; showStkEdit();
    if (hit) { const h = toHead(p); gesture = { kind: 'move', du: hit.u - h.u, dv: hit.v - h.v }; }
    drawStage();
  }
});
view.addEventListener('pointermove', (e) => {
  if (!layout || !art) return;
  const p = stagePt(e);
  if (tab === 'retouche') hover = p;
  if (!pointers.has(e.pointerId)) { if (tab === 'retouche' && e.pointerType === 'mouse') drawStage(); return; }
  pointers.set(e.pointerId, p);
  if (tab === 'retouche' && stroke) {
    const h = toHead(p), d = { u: h.u - stroke.last.u, v: h.v - stroke.last.v };
    if (tool === 'push') { if (Math.hypot(d.u, d.v) > 1e-4) fieldOp('push', h, d); } else fieldOp(tool, h);
    stroke.last = h; liqRefresh();
  } else if (tab === 'accessoires' && gesture && selStk) {
    if (gesture.kind === 'move' && pointers.size === 1) { const h = toHead(p); selStk.u = h.u + gesture.du; selStk.v = h.v + gesture.dv; }
    else if (gesture.kind === 'pinch' && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      selStk.s = clamp(gesture.s0 * Math.hypot(b.x - a.x, b.y - a.y) / gesture.d0, 0.03, 3); selStk.r = gesture.r0 + Math.atan2(b.y - a.y, b.x - a.x) - gesture.a0;
    } else if (gesture.kind === 'handle') {
      selStk.s = clamp(gesture.s0 * Math.hypot(p.x - gesture.cx, p.y - gesture.cy) / gesture.d0, 0.03, 3); selStk.r = gesture.r0 + Math.atan2(p.y - gesture.cy, p.x - gesture.cx) - gesture.a0;
    }
    liqRefresh(); syncStkSliders();
  }
});
const endPtr = (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.delete(e.pointerId);
  if (pointers.size) return;
  clearInterval(pumpT);
  if (stroke) { stroke = null; if (e.pointerType !== 'mouse') hover = null; drawStage(); commit(); }
  if (gesture) { gesture = null; commit(); }
};
view.addEventListener('pointerup', endPtr); view.addEventListener('pointercancel', endPtr);
view.addEventListener('pointerleave', () => { if (tab === 'retouche' && !stroke) { hover = null; drawStage(); } });

function addSticker(type) {
  const def = STICKERS[type], hf = headFrame(art.warp), M = art.warp.macro, dst = art.warp.dst, hd = S.head;
  const fwd = (x, y) => macroForward(M, x, y);
  const lm = (i) => fwd(dst[2 * i], dst[2 * i + 1]);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const toUV = (p) => ({ u: (p[0] - hf.cx) / hf.R, v: (p[1] - hf.cy) / hf.R });
  const headTop = fwd(art.warp.headTop[0], art.warp.headTop[1]);
  const headW = 2 * hd.ha * M.M, up = hd.u, side = hd.v[0] >= 0 ? hd.v : [-hd.v[0], -hd.v[1]];
  const e1 = lm(33), e2 = lm(263), eyeW = Math.hypot(e2[0] - e1[0], e2[1] - e1[1]);
  const m1 = lm(61), m2 = lm(291), mouthW = Math.hypot(m2[0] - m1[0], m2[1] - m1[1]);
  // du : vers le haut de la tête, ds : vers la droite de l'image
  const at = (p, du, ds) => [p[0] + up[0] * du + side[0] * ds, p[1] + up[1] * du + side[1] * ds];
  const cr = art.crop, sz = def.size;
  let pos, w, rot = S.an.roll;
  switch (def.anchor) {
    case 'eyes': pos = mid(e1, e2); w = eyeW * (sz || 1.55); break;
    case 'mustache': { const a = lm(2), b = lm(0); pos = [(a[0] + b[0]) / 2, a[1] * 0.45 + b[1] * 0.55]; w = mouthW * (sz || 1.3); break; }
    case 'forehead': pos = lm(151); w = eyeW * (sz || 1); break;
    case 'nose': pos = lm(4); w = eyeW * (sz || 0.35); break;
    case 'cheek': pos = lm(425); w = eyeW * (sz || 0.45); break;
    case 'mouth': {
      const r = m2[0] >= m1[0] ? [m1, m2] : [m2, m1], dir = [(r[1][0] - r[0][0]) / mouthW, (r[1][1] - r[0][1]) / mouthW];
      w = mouthW * (sz || 1.1); pos = [r[1][0] + dir[0] * w * 0.36, r[1][1] + dir[1] * w * 0.36]; rot = Math.atan2(dir[1], dir[0]) + 0.12; break;
    }
    case 'neck': pos = at(lm(152), -headW * ((def.dy || 0) + 0.1), 0); w = headW * (sz || 0.42); break;
    case 'chest': pos = at(lm(152), -headW * 0.62, headW * 0.22); w = headW * (sz || 0.4); break;
    case 'hand': pos = at(lm(152), -headW * 0.8, headW * 0.78); w = headW * (sz || 0.5); rot = def.tilt || 0; break;
    case 'ears': w = headW * (sz || 1.1); pos = at(headTop, -w * 0.27, 0); break;
    case 'veil': w = headW * (sz || 1.5); pos = at(headTop, -w * 0.58, 0); break;
    case 'side': pos = [headTop[0] + headW * 0.6, headTop[1] + hd.hb * M.M * 0.12]; w = headW * (sz || 0.7); rot = 0; break;
    case 'crop': { const f = def.at || [0.5, 0.5]; pos = [cr.x + cr.w * f[0], cr.y + cr.h * f[1]]; w = cr.w * (sz || 0.3); rot = def.tilt || 0; break; }
    default: {
      const k = def.lift ?? (type === 'halo' ? 0.08 : type === 'crown' ? 0.1 : type === 'partyhat' ? 0.25 : 0.05);
      pos = at(headTop, hd.hb * M.M * k * 2, 0); w = headW * (sz || (type === 'partyhat' ? 0.45 : type === 'halo' ? 0.75 : 0.72));
    }
  }
  const st = { id: Math.random().toString(36).slice(2), type, ...toUV(pos), s: w / hf.R, r: rot, color: null, text: def.text ? stickerText(def, doc) : undefined };
  // L'accessoire doit rester visible dans le cadrage actuel.
  const m = 0.02 * cr.w, ratio = def.ratio || 1;
  const u0 = (cr.x + m - hf.cx) / hf.R, u1 = (cr.x + cr.w - m - hf.cx) / hf.R, v0 = (cr.y + m - hf.cy) / hf.R, v1 = (cr.y + cr.h - m - hf.cy) / hf.R;
  st.s = Math.min(st.s, (u1 - u0) * 0.9, (v1 - v0) * 0.9 / ratio);
  const hw = st.s / 2, hh = st.s * ratio / 2;
  st.u = clamp(st.u, u0 + hw, Math.max(u0 + hw, u1 - hw)); st.v = clamp(st.v, v0 + hh, Math.max(v0 + hh, v1 - hh));
  doc.stickers.push(st); selStk = st; showStkEdit(); refreshArt(); commit();
}
$('#stkDel').onclick = () => { if (!selStk) return; doc.stickers = doc.stickers.filter((s) => s !== selStk); selStk = null; showStkEdit(); refreshArt(); commit(); };
$('#stkDup').onclick = () => { if (!selStk) return; const c = { ...selStk, id: Math.random().toString(36).slice(2), u: selStk.u + 0.06, v: selStk.v + 0.06 }; doc.stickers.push(c); selStk = c; showStkEdit(); refreshArt(); commit(); };
$('#btnStkClear').onclick = () => { if (!doc.stickers.length) return; doc.stickers = []; selStk = null; showStkEdit(); refreshArt(); commit(); };
$('#btnLiqReset').onclick = () => { field = new Float32Array(LN * LN * 2); refreshArt(); commit(); };

// ---------- Panneaux ----------
function slider(host, def, get, set, onLive, onDone) {
  const id = 'sl-' + def.k + '-' + host.id;
  const el = document.createElement('div'); el.className = 'sl';
  el.innerHTML = `<label for="${id}"></label><output></output><input type="range" id="${id}" min="${def.min}" max="${def.max}" step="${def.step}">`;
  el.querySelector('label').textContent = def.label;
  const inp = el.querySelector('input'), out = el.querySelector('output');
  const paint = () => { const v = +inp.value; out.textContent = def.fmt(v); inp.style.setProperty('--p', `${((v - def.min) / (def.max - def.min)) * 100}%`); };
  inp.addEventListener('input', () => { set(+inp.value); paint(); onLive(); });
  inp.addEventListener('change', () => { onDone(); });
  inp.addEventListener('dblclick', () => { inp.value = def.reset ?? (def.min < 0 ? 0 : inp.value); set(+inp.value); paint(); onDone(); });
  host.appendChild(el);
  return { sync() { inp.value = get(); paint(); } };
}
const syncers = [];
function buildPanels() {
  // Caricature
  const pres = $('#presets');
  PRESETS.forEach((p) => {
    const b = document.createElement('button'); b.className = 'chip'; b.textContent = p.label; b.dataset.k = p.k;
    b.onclick = () => {
      let np;
      if (p.p) np = { ...BASE, ...p.p };
      else { const r = (a, b2) => a + Math.random() * (b2 - a); np = { ...BASE, exag: r(1.5, 3.4), head: r(1.3, 1.95), body: r(0.5, 0.8), nose: r(-0.1, 0.8), mouth: r(-0.2, 0.4), smile: r(-0.1, 0.6), eyes: r(-0.2, 0.5), brows: r(-0.2, 0.5), chin: r(-0.2, 0.5), forehead: r(-0.1, 0.4), jaw: r(-0.3, 0.4), cheeks: r(-0.2, 0.5) }; }
      np.zoom = doc.params.zoom; np.auto = doc.params.auto;
      doc.params = np; doc.preset = p.k; syncUI(); render('full'); commit();
    };
    pres.appendChild(b);
  });
  const live = () => { doc.preset = null; markPresets(); render('draft'); };
  const done = () => { render('full'); commit(); };
  SL_PROPS.forEach((d) => syncers.push(slider($('#slProps'), d, () => doc.params[d.k], (v) => { doc.params[d.k] = v; }, live, done)));
  SL_TRAITS.forEach((d) => syncers.push(slider($('#slTraits'), d, () => doc.params[d.k], (v) => { doc.params[d.k] = v; }, live, done)));
  $('#auto').onchange = (e) => { doc.params.auto = e.target.checked; render('full'); commit(); };
  $('#btnResetCari').onclick = () => { doc.params = { ...BASE, zoom: doc.params.zoom }; doc.preset = 'classique'; syncUI(); render('full'); commit(); };
  // Style
  STYLES.forEach((s) => {
    const b = document.createElement('button'); b.className = 'card'; b.dataset.k = s.k;
    b.innerHTML = `<i style="background:${s.sw}"></i><span></span>`; b.querySelector('span').textContent = s.name;
    b.onclick = () => { doc.style = s.k; syncUI(); render('full'); commit(); };
    $('#styles').appendChild(b);
  });
  BGS.forEach((m) => {
    const b = document.createElement('button'); b.className = 'chip'; b.textContent = m.name; b.dataset.k = m.k;
    b.onclick = () => { doc.bg.mode = m.k; syncUI(); render('full'); commit(); };
    $('#bgModes').appendChild(b);
  });
  PALETTES.forEach((p, i) => {
    const b = document.createElement('button'); b.className = 'sw'; b.style.background = `radial-gradient(circle at 35% 35%,${p[0]},${p[1]})`; b.setAttribute('aria-label', 'Couleur de fond ' + (i + 1));
    b.onclick = () => { doc.bg.pal = i; if (doc.bg.mode === 'photo' || doc.bg.mode === 'blur') doc.bg.mode = 'color'; syncUI(); render('full'); commit(); };
    $('#palettes').appendChild(b);
  });
  SL_ADJ.forEach((d) => syncers.push(slider($('#slAdj'), d, () => doc.adj[d.k], (v) => { doc.adj[d.k] = v; }, () => render('full'), () => commit())));
  // Retouche
  TOOLS.forEach((t) => { const b = document.createElement('button'); b.textContent = t.name; b.dataset.k = t.k; b.onclick = () => { tool = t.k; syncTools(); }; $('#tools').appendChild(b); });
  slider($('#slBrush'), { k: 'size', label: 'Taille du pinceau', min: 0.05, max: 0.4, step: 0.01, fmt: (v) => `${Math.round(v * 100)} %` }, () => brush.size, (v) => { brush.size = v; }, () => {}, () => {}).sync();
  slider($('#slBrush'), { k: 'force', label: 'Force', min: 0.1, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)} %` }, () => brush.force, (v) => { brush.force = v; }, () => {}, () => {}).sync();
  // Accessoires
  CATS.forEach((c) => {
    const b = document.createElement('button'); b.className = 'chip'; b.textContent = c.name; b.dataset.k = c.k; b.setAttribute('role', 'tab');
    b.onclick = () => { stkCat = c.k; fillStkGrid(); }; $('#stkCats').appendChild(b);
  });
  fillStkGrid();
  stkSl.push(slider($('#slStk'), { k: 'ssize', label: 'Taille', min: 0.03, max: 2, step: 0.005, fmt: (v) => `${Math.round(v * 100)}` }, () => selStk ? selStk.s : 0.3, (v) => { if (selStk) selStk.s = v; }, liqRefresh, commit));
  stkSl.push(slider($('#slStk'), { k: 'srot', label: 'Rotation', min: -3.14, max: 3.14, step: 0.01, fmt: (v) => `${Math.round(v * 180 / Math.PI)}°` }, () => selStk ? selStk.r : 0, (v) => { if (selStk) selStk.r = v; }, liqRefresh, commit));
  STK_COLORS.forEach((c) => {
    const b = document.createElement('button'); b.className = 'sw'; b.style.background = c; b.setAttribute('aria-label', 'Couleur');
    b.onclick = () => { if (selStk) { selStk.color = c; refreshArt(); commit(); } }; $('#stkColors').appendChild(b);
  });
  $('#stkText').addEventListener('input', (e) => { if (selStk) { selStk.text = e.target.value; liqRefresh(); } });
  $('#stkText').addEventListener('change', commit);
  // Cadre
  Object.entries(FRAMES).forEach(([k, f]) => {
    const b = document.createElement('button'); b.className = 'card'; b.dataset.k = k;
    const cv = document.createElement('canvas'); cv.width = 240; cv.height = 180; frameThumbs.push([cv, k]);
    const sp = document.createElement('span'); sp.textContent = f.name; b.append(cv, sp);
    b.onclick = () => { doc.frame = k; syncUI(); render('full'); commit(); };
    $('#frames').appendChild(b);
  });
  const txt = (id, key) => {
    const el = $(id);
    el.addEventListener('input', () => { doc.texts[key] = key === 'lines' ? el.value.split('\n').filter(Boolean).slice(0, 4) : el.value; doc.edited[key] = true; drawStage(); });
    el.addEventListener('change', commit);
  };
  txt('#tTitle', 'title'); txt('#tSubtitle', 'subtitle'); txt('#tReason', 'reason'); txt('#tReward', 'reward'); txt('#tMag', 'mag'); txt('#tLines', 'lines');
  $('#tName').addEventListener('input', (e) => {
    const old = doc.name, nw = e.target.value.trim() || 'Cousin';
    for (const k of ['title', 'subtitle', 'reason']) if (old && doc.texts[k]) doc.texts[k] = doc.texts[k].split(old).join(nw);
    doc.texts.lines = (doc.texts.lines || []).map((l) => (old ? l.split(old).join(nw) : l));
    doc.name = nw; syncTexts(); drawStage();
  });
  $('#tName').addEventListener('change', commit);
  $('#tTrait').addEventListener('change', (e) => { doc.trait = e.target.value.trim(); regen(); commit(); });
  $$('#tGender button').forEach((b) => { b.onclick = () => { doc.gender = b.dataset.g; regen(); syncUI(); commit(); }; });
  $$('[data-dice]').forEach((b) => { b.onclick = () => { const k = b.dataset.dice; doc.texts[k] = makeText(k, doc, Math.floor(Math.random() * 997)); doc.edited[k] = false; syncTexts(); drawStage(); commit(); }; });
}
const stkSl = [], frameThumbs = [];
let stkCat = 'fete';
function fillStkGrid() {
  $$('#stkCats .chip').forEach((b) => { b.classList.toggle('on', b.dataset.k === stkCat); b.setAttribute('aria-selected', b.dataset.k === stkCat); });
  const grid = $('#stkGrid');
  grid.replaceChildren();
  for (const [k, def] of Object.entries(STICKERS)) {
    if (def.cat !== stkCat) continue;
    const b = document.createElement('button'); b.setAttribute('aria-label', def.name); b.title = def.name;
    b.appendChild(stickerIcon(k, 40)); b.onclick = () => addSticker(k); grid.appendChild(b);
  }
}
function drawFrameThumbs() {
  phArt = phArt || placeholderArt();
  const texts = { title: 'Cousin', subtitle: 'Huile sur toile', reason: 'Fou rire', reward: '1 000 bisous', mag: 'COUSINS', lines: ['Exclusif', 'Il dit tout'] };
  for (const [cv, k] of frameThumbs) {
    const g = cv.getContext('2d'), f = FRAMES[k], ph = 164, pw = ph / f.H;
    g.clearRect(0, 0, 240, 180); g.fillStyle = '#7a1730'; g.fillRect(0, 0, 240, 180);
    g.save(); g.translate((240 - pw) / 2, 8);
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.fillStyle = '#000'; g.fillRect(0, 0, pw, ph); g.shadowColor = 'transparent';
    const a = document.createElement('canvas'), aw = Math.round(f.art.w * pw * 2), ah = Math.round(f.art.h * pw * 2); a.width = aw; a.height = ah;
    const ag = a.getContext('2d'), k2 = Math.max(aw / phArt.width, ah / phArt.height); ag.drawImage(phArt, (aw - phArt.width * k2) / 2, (ah - phArt.height * k2) / 2, phArt.width * k2, phArt.height * k2);
    drawPoster(g, pw, ph, a, { frame: k, texts, gender: 'm' }, null);
    g.restore();
  }
}
function regen() { const t = autoTexts(doc); for (const k of ['title', 'subtitle', 'reason', 'lines']) if (!doc.edited[k]) doc.texts[k] = t[k]; syncTexts(); drawStage(); }
function markPresets() { $$('#presets .chip').forEach((b) => b.classList.toggle('on', b.dataset.k === doc.preset)); }
function syncTools() { $$('#tools button').forEach((b) => b.classList.toggle('on', b.dataset.k === tool)); }
function syncStkSliders() { stkSl.forEach((s) => s.sync()); }
function showStkEdit() {
  const on = !!selStk && tab === 'accessoires';
  $('#stkEdit').hidden = !on; $('#stkTools').hidden = !on;
  if (!on) return;
  syncStkSliders();
  const def = STICKERS[selStk.type];
  $('#stkTextField').hidden = !def.text;
  if (def.text) { $('#stkText').value = selStk.text || ''; $('#stkTextLabel').textContent = def.textLabel || 'Texte'; }
}
function syncTexts() {
  const t = doc.texts;
  $('#tName').value = doc.name || ''; $('#tTrait').value = doc.trait || '';
  $('#tTitle').value = t.title || ''; $('#tSubtitle').value = t.subtitle || ''; $('#tReason').value = t.reason || ''; $('#tReward').value = t.reward || '';
  $('#tMag').value = t.mag || ''; $('#tLines').value = (t.lines || []).join('\n');
}
function syncUI() {
  if (!doc) return;
  syncers.forEach((s) => s.sync());
  markPresets();
  $('#auto').checked = doc.params.auto !== false;
  $$('#styles .card').forEach((b) => b.classList.toggle('on', b.dataset.k === doc.style));
  $$('#bgModes .chip').forEach((b) => b.classList.toggle('on', b.dataset.k === doc.bg.mode));
  $$('#palettes .sw').forEach((b, i) => b.classList.toggle('on', i === doc.bg.pal && (doc.bg.mode === 'color' || doc.bg.mode === 'rays')));
  $('#palettes').style.display = S && !S.mask ? 'none' : '';
  $$('#frames .card').forEach((b) => b.classList.toggle('on', b.dataset.k === doc.frame));
  $$('#tGender button').forEach((b) => b.classList.toggle('on', b.dataset.g === doc.gender));
  $$('.only').forEach((el) => el.classList.toggle('on', el.dataset.only === doc.frame));
  syncTexts(); syncTools(); showStkEdit(); renderDiag();
}
function renderDiag() {
  const host = $('#diag'); host.innerHTML = '';
  if (!S) return;
  const h = document.createElement('h3'); h.textContent = 'Ce que le caricaturiste a repéré'; host.appendChild(h);
  S.an.traits.slice(0, 4).forEach((t) => {
    const row = document.createElement('div'); row.className = 'row';
    row.innerHTML = '<span class="t"></span><span class="pc"></span><div class="gauge"><i></i></div>';
    row.querySelector('.t').textContent = t.label; row.querySelector('.pc').textContent = pct(t.ratio - 1);
    row.querySelector('i').style.width = `${clamp(t.score / 0.45, 0.08, 1) * 100}%`;
    host.appendChild(row);
  });
}

// ---------- Onglets ----------
function setTab(t) {
  tab = t;
  $$('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
  $$('.panel').forEach((p) => { p.hidden = p.dataset.panel !== t; });
  $('#sheet').scrollTop = 0;
  if (t !== 'accessoires') selStk = null;
  hover = null; showStkEdit(); drawStage();
}
$$('#tabs button').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });

// ---------- Export et partage ----------
async function posterCanvas(longSide) {
  const f = FRAMES[doc.frame], H = Math.round(longSide), W = Math.round(H / f.H);
  const aw = Math.round(f.art.w * W), ah = Math.round(f.art.h * W);
  const { msg, crop, sc, warp } = renderMsg('export', ah);
  msg.outW = aw; msg.outH = ah;
  const res = await wcall(msg);
  const img = new ImageData(new Uint8ClampedArray(res.rgba), res.w, res.h);
  const mk = new Uint8ClampedArray(res.mask), mi = new ImageData(res.w, res.h);
  for (let i = 0; i < mk.length; i++) mi.data[4 * i + 3] = mk[i];
  const mc = document.createElement('canvas'); mc.width = res.w; mc.height = res.h; mc.getContext('2d').putImageData(mi, 0, 0);
  const ac = document.createElement('canvas');
  const scX = crop.w / res.w;
  composeArt(img, crop, scX, warp, ac, new ImageData(res.w, res.h));
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  await fontsReady;
  drawPoster(out.getContext('2d'), W, H, ac, doc, mc);
  free(ac); free(mc);
  return out;
}
async function posterBlob(width, type = 'image/jpeg', q = 0.92) {
  if (!finalCanvas.width) return null;
  const f = FRAMES[doc.frame], W = width, H = Math.round(W * f.H);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  drawPoster(c.getContext('2d'), W, H, finalCanvas, doc, maskCanvas);
  return new Promise((r) => c.toBlob((b) => { free(c); r(b); }, type, q));
}
// Safari garde la mémoire des canvas tant qu'ils ont une taille : on la rend tout de suite.
function free(c) { if (c) { c.width = 0; c.height = 0; } }
const slug = (s) => (s || 'cousin').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
let shareFiles = {};
async function openShare() {
  if (!doc || !art) return;
  const d = $('#dlgShare'); d.showModal();
  shareFiles = {};
  $('#btnShareHD').disabled = $('#btnShareSM').disabled = true;
  $('#shareInfo').textContent = 'Préparation de la version haute définition…';
  const prev = await posterBlob(720, 'image/jpeg', 0.85);
  $('#shareImg').src = URL.createObjectURL(prev);
  try {
    const hdLong = COARSE ? 2600 : 3200;
    const sm = await posterCanvas(1080 * FRAMES[doc.frame].H);
    shareFiles.sm = await new Promise((r) => sm.toBlob(r, 'image/jpeg', 0.9)); free(sm);
    $('#btnShareSM').disabled = false;
    const hd = await posterCanvas(hdLong);
    shareFiles.hd = await new Promise((r) => hd.toBlob(r, 'image/jpeg', 0.93));
    $('#btnShareHD').disabled = false;
    $('#shareInfo').textContent = `Haute définition : ${hd.width} × ${hd.height} px, prête à imprimer.`; free(hd);
  } catch (e) { console.error(e); $('#shareInfo').textContent = 'La version haute définition a échoué : ' + e.message; }
}
async function shareBlob(blob, suffix) {
  const name = `caricature-${slug(doc.name)}${suffix}.jpg`, file = new File([blob], name, { type: 'image/jpeg' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: doc.texts.title || 'Caricature' }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  toast('Image enregistrée dans tes téléchargements.');
}
$('#btnShare').onclick = openShare;
$('#btnShareHD').onclick = () => shareFiles.hd && shareBlob(shareFiles.hd, '-hd');
$('#btnShareSM').onclick = () => shareFiles.sm && shareBlob(shareFiles.sm, '');
$$('dialog [data-close]').forEach((b) => { b.onclick = () => b.closest('dialog').close(); });

// ---------- Galerie ----------
async function listDocs() { try { return (await dbDo('readonly', (st) => st.getAll())) || []; } catch (e) { return []; } }
async function fillGallery(host, limit) {
  const all = (await listDocs()).sort((a, b) => b.updated - a.updated).slice(0, limit || 999);
  host.innerHTML = '';
  if (limit && all.length) { const h = document.createElement('h3'); h.textContent = 'Reprendre'; host.appendChild(h); }
  const grid = document.createElement('div'); grid.className = 'gal'; host === $('#gal') ? (grid.className = '', grid.style.display = 'contents') : 0;
  host.appendChild(grid);
  for (const r of all) {
    const it = document.createElement('div'); it.className = 'it';
    it.innerHTML = '<button class="open"><img alt=""><div class="nm"></div><div class="dt"></div></button><button class="ico del" aria-label="Supprimer"><svg><use href="#i-trash"/></svg></button>';
    if (r.thumb) it.querySelector('img').src = URL.createObjectURL(r.thumb);
    it.querySelector('.nm').textContent = r.name || 'Sans nom';
    it.querySelector('.dt').textContent = new Date(r.updated).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
    it.querySelector('.open').onclick = () => { $('#dlgGallery').close(); openDoc(r); };
    it.querySelector('.del').onclick = async () => {
      if (it.dataset.confirm !== '1') { it.dataset.confirm = '1'; toast('Touche encore la corbeille pour supprimer.'); return; }
      await dbDo('readwrite', (st) => st.delete(r.id)); it.remove();
    };
    grid.appendChild(it);
  }
  return all.length;
}
$('#btnGallery').onclick = async () => { const n = await fillGallery($('#gal')); $('#dlgGallery').showModal(); if (!n) toast('Pas encore de caricature enregistrée.'); };

// ---------- Démarrage ----------
buildPanels();
setTab('welcome');
fontsReady.then(() => { drawStage(); drawFrameThumbs(); fillStkGrid(); });
drawFrameThumbs();
fillGallery($('#recent'), 6);
setTimeout(() => { loadModels().catch(() => {}); }, 700);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
try { if (ios && !navigator.standalone && !localStorage.getItem('gt-install')) $('#install').hidden = false; } catch (e) { /* stockage indisponible */ }
$('#installClose').onclick = () => { $('#install').hidden = true; try { localStorage.setItem('gt-install', '1'); } catch (e) { /* rien */ } };
window.__gt = { get doc() { return doc; }, get S() { return S; }, render, setTab, openPhoto };
