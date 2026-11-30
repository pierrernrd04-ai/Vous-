/* FORGE · Rendu 3D des exercices (three.js)
   Mannequin anatomique : squelette piloté par le moteur de poses (anim.js), muscles en volume
   (pectoraux, abdos, obliques, dorsaux, trapèzes, deltoïdes, biceps, triceps, fessiers, quadriceps, mollets)
   qui s'allument quand ils travaillent. Lumières studio, ombres, caméra orientable au doigt. */
import * as THREE from '../lib/three.module.min.js';

const F = 200;
const ZA = 15, ZL = 8.5;               // écartement des épaules / hanches en vue de profil
const COL = {
  body: 0x2b3442, bodyHi: 0x3a4658, joint: 0x232a35,
  hot: 0xff4d2e, hotE: 0xff3a14, warm: 0xffa45c, warmE: 0xff7a2a,
  floor: 0xeef1f7, prop: 0xd9dfea, propDark: 0xb8c1d1, towel: 0x16b3d6,
};
const MUSCLE_DETAIL = {
  pecs: ['pecs', 'pecsSup'], absHi: ['abdosHaut'], absLo: ['abdosBas', 'transverse'], obl: ['obliques'], lats: ['dorsaux'],
  traps: ['trapezes', 'rhomboides'], glutes: ['fessiers'], delts: ['deltAnt', 'deltLat', 'deltPost'], biceps: ['biceps'], triceps: ['triceps'],
  quads: ['quadriceps', 'psoas'], hams: ['ischios'], calves: ['mollets', 'tibial'], forearm: ['avantBras'], lowback: ['lombaires'], serratus: ['dentele'],
};

let shared = null;
function sharedGeo() {
  if (shared) return shared;
  shared = {
    sphere: new THREE.SphereGeometry(1, 28, 20),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 22, 1, true),
    box: new THREE.BoxGeometry(1, 1, 1),
  };
  return shared;
}

const v3 = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const tmpM = new THREE.Matrix4(), UP = v3(0, 1, 0);

class Fig3D {
  constructor(host, id, mus = {}, opt = {}) {
    this.host = host; this.id = id; this.opt = opt;
    this.info = window.ForgeAnim.info(id);
    this.speed = opt.speed || 1; this.playing = opt.autoplay !== false; this.t = (opt.phase || 0) * this.info.total;
    this.onRep = opt.onRep || null; this.rep = 0; this.visible = true; this.disposed = false;
    this.P1 = new Set(mus.p || []); this.P2 = new Set(mus.s || []);
    const G = sharedGeo();
    // rendu
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, opt.mini ? 1.5 : 2));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
    r.domElement.className = 'f3d';
    host.appendChild(r.domElement);
    r.domElement.__inst = this;
    const sc = (this.scene = new THREE.Scene());
    this.cam = new THREE.PerspectiveCamera(32, 1.45, 1, 4000);
    // matériaux
    this.mat = {
      body: new THREE.MeshStandardMaterial({ color: COL.body, roughness: 0.42, metalness: 0.18 }),
      bodyHi: new THREE.MeshStandardMaterial({ color: COL.bodyHi, roughness: 0.38, metalness: 0.15 }),
      joint: new THREE.MeshStandardMaterial({ color: COL.joint, roughness: 0.5, metalness: 0.2 }),
      hot: new THREE.MeshStandardMaterial({ color: COL.hot, emissive: COL.hotE, emissiveIntensity: 0.4, roughness: 0.32, metalness: 0.05 }),
      warm: new THREE.MeshStandardMaterial({ color: COL.warm, emissive: COL.warmE, emissiveIntensity: 0.18, roughness: 0.36, metalness: 0.05 }),
      prop: new THREE.MeshStandardMaterial({ color: COL.prop, roughness: 0.7, metalness: 0.05 }),
      propDark: new THREE.MeshStandardMaterial({ color: COL.propDark, roughness: 0.6, metalness: 0.3 }),
      towel: new THREE.MeshStandardMaterial({ color: COL.towel, roughness: 0.8 }),
      visor: new THREE.MeshStandardMaterial({ color: 0x0d1117, roughness: 0.15, metalness: 0.6 }),
    };
    // lumières studio
    sc.add(new THREE.HemisphereLight(0xffffff, 0xd6dde9, 1.15));
    const key = (this.key = new THREE.DirectionalLight(0xffffff, 2.1));
    key.castShadow = true; key.shadow.mapSize.set(opt.mini ? 512 : 1024, opt.mini ? 512 : 1024); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.6;
    sc.add(key, key.target);
    const rim = new THREE.DirectionalLight(0xff9a6b, 1.1); rim.position.set(-260, 180, -320); sc.add(rim);
    const fill = new THREE.DirectionalLight(0x9db8ff, 0.55); fill.position.set(300, 80, -100); sc.add(fill);
    // sol : disque dégradé qui se fond dans le décor + ombres portées
    const disc = new THREE.Mesh(new THREE.CircleGeometry(opt.mini ? 170 : 260, 64), new THREE.MeshBasicMaterial({ map: floorTex(), transparent: true, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.05; sc.add(disc);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.ShadowMaterial({ opacity: opt.mini ? 0.22 : 0.18 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.1; shadow.receiveShadow = true; sc.add(shadow);
    this.disc = disc;
    this.buildProps();
    // corps
    this.parts = [];
    const seg = (zone, rA, rB, a, b, tone = 'body') => this.addSeg(zone, rA, rB, a, b, tone);
    const ell = (name, key, muscles) => this.addEll(name, key, muscles);
    this.segs = {
      uaN: seg('ua', 5.6, 4.6, 'shN', 'elN'), faN: seg('fa', 4.4, 3.4, 'elN', 'wrN'), uaF: seg('ua', 5.6, 4.6, 'shF', 'elF'), faF: seg('fa', 4.4, 3.4, 'elF', 'wrF'),
      thN: seg('th', 7.6, 5.6, 'hipN', 'knN'), snN: seg('sn', 5.4, 3.8, 'knN', 'anN'), thF: seg('th', 7.6, 5.6, 'hipF', 'knF'), snF: seg('sn', 5.4, 3.8, 'knF', 'anF'),
      ftN: seg('sn', 3.6, 3.2, 'anN', 'toN', 'joint'), ftF: seg('sn', 3.6, 3.2, 'anF', 'toF', 'joint'), neck: seg(null, 4.6, 4.2, 'sh', 'neck'),
      shBar: seg('tu', 6.2, 6.2, 'shN', 'shF'),
    };
    this.joints = {};
    for (const k of ['elN', 'elF', 'knN', 'knF', 'anN', 'anF']) this.joints[k] = this.addBall(k[0] === 'e' ? 4.4 : k[0] === 'k' ? 5.4 : 3.7, k, 'joint');
    this.hands = { wrN: this.addBall(4, 'wrN', 'body'), wrF: this.addBall(4, 'wrF', 'body') };
    this.head = this.addBall(10.5, 'head', 'bodyHi'); this.head.scale.set(9.6, 11, 9.8);
    this.visor = new THREE.Mesh(G.sphere, this.mat.visor); this.visor.castShadow = false; sc.add(this.visor);
    // tronc en volumes
    this.torso = {
      chest: ell('chest', 'tu', null), abdo: ell('abdo', 'tl', null), pelvis: ell('pelvis', null, ['fessiers']),
    };
    // muscles en relief
    this.mus = {};
    const M = (k, n = 1) => { this.mus[k] = []; for (let i = 0; i < n; i++) this.mus[k].push(ell(k + i, null, MUSCLE_DETAIL[k.replace(/[NF]$/, '')] || MUSCLE_DETAIL[k])); };
    M('pecs', 2); M('absHi', 4); M('absLo', 4); M('obl', 2); M('lats', 2); M('traps', 1); M('glutes', 2); M('lowback', 2); M('serratus', 2);
    M('deltsN'); M('deltsF'); M('bicepsN'); M('bicepsF'); M('tricepsN'); M('tricepsF'); M('forearmN'); M('forearmF');
    M('quadsN'); M('quadsF'); M('hamsN'); M('hamsF'); M('calvesN'); M('calvesF');
    if (this.info.towel) { this.towel = this.addSeg(null, 1.4, 1.4, 'wrN', 'wrF', 'towel'); }
    // caméra : cadrage automatique sur l'ensemble du mouvement
    this.fit();
    this.disc.position.x = this.center.x; this.disc.position.z = this.center.z;
    this.view = opt.view || (this.info.top ? 'top' : this.info.view === 'front' && !this.info.frontPush ? 'front34' : '34');
    this.az = 0; this.el = 0; this.zoom = 1; this.setView(this.view, true);
    this.bindPointer();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host);
    this.resize();
    this.update(0, true);
    LIVE.add(this); io.observe(host); host.__f3d = this;
    if (!raf) raf = requestAnimationFrame(loop);
  }

  matFor(zoneOrMuscles, tone) {
    const ms = Array.isArray(zoneOrMuscles) ? zoneOrMuscles : (zoneOrMuscles ? window.ForgeAnim.zones[zoneOrMuscles] || [] : []);
    if (ms.some((m) => this.P1.has(m))) return this.mat.hot;
    if (ms.some((m) => this.P2.has(m))) return this.mat.warm;
    return this.mat[tone] || this.mat.body;
  }
  addSeg(zone, rA, rB, a, b, tone) {
    const G = sharedGeo();
    const geo = rA === rB ? G.cyl : new THREE.CylinderGeometry(rB, rA, 1, 22, 1, true);
    const m = new THREE.Mesh(geo, this.matFor(zone, tone));
    m.castShadow = true; m.userData = { a, b, r: rA === rB ? rA : 1 };
    this.scene.add(m); this.parts.push(m);
    return m;
  }
  addBall(r, key, tone) {
    const m = new THREE.Mesh(sharedGeo().sphere, this.mat[tone]);
    m.scale.setScalar(r); m.castShadow = true; m.userData.key = key;
    this.scene.add(m); this.parts.push(m);
    return m;
  }
  addEll(name, zone, muscles) {
    const m = new THREE.Mesh(sharedGeo().sphere, muscles ? this.matFor(muscles, 'bodyHi') : this.matFor(zone, 'body'));
    m.castShadow = true; m.userData.name = name;
    this.scene.add(m); this.parts.push(m);
    return m;
  }
  buildProps() {
    const G = sharedGeo(), sc = this.scene;
    const box = (x, y, z, w, h, d, mat = this.mat.prop) => { const m = new THREE.Mesh(G.box, mat); m.position.set(x, y, z); m.scale.set(w, h, d); m.castShadow = true; m.receiveShadow = true; sc.add(m); return m; };
    for (const p of this.info.props || []) {
      if (p.t === 'box') box(p.x + p.w / 2, p.h / 2, 0, p.w, p.h, 58);
      else if (p.t === 'chair') {
        const top = p.h; box(p.x + p.w / 2, top, 0, p.w, 5, 50);
        for (const dx of [4, p.w - 4]) for (const dz of [-21, 21]) box(p.x + dx, top / 2, dz, 3.5, top, 3.5, this.mat.propDark);
        box(p.x + 3, top + 24, 0, 3.5, 46, 46, this.mat.propDark);
      } else if (p.t === 'table') {
        const y = F - p.y; box((p.x1 + p.x2) / 2, y, 0, p.x2 - p.x1, 6, 90);
        for (const x of [p.x1 + 12, p.x2 - 8]) for (const dz of [-40, 40]) box(x, y / 2, dz, 4, y, 4, this.mat.propDark);
      } else if (p.t === 'bar') {
        const y = F - p.y, bar = new THREE.Mesh(G.cyl, this.mat.propDark); bar.scale.set(2.6, 120, 2.6); bar.rotation.x = Math.PI / 2; bar.position.set((p.x1 + p.x2) / 2, y, 0); bar.castShadow = true; sc.add(bar);
        for (const dz of [-60, 60]) box((p.x1 + p.x2) / 2, y / 2 + 4, dz, 6, y + 8, 6, this.mat.prop);
      } else if (p.t === 'door') { box(p.x + 8, (F - 18) / 2, 0, 14, F - 18, 90); const k = new THREE.Mesh(G.sphere, this.mat.propDark); k.scale.setScalar(3.6); k.position.set(p.hx - 3, F - p.hy, 18); sc.add(k); }
      else if (p.t === 'wall') box(p.x + p.w / 2, 170, 0, p.w, 340, 200);
      else if (p.t === 'mat') { const m = box(0, 0.6, 0, 130, 1.2, 190); m.material = new THREE.MeshStandardMaterial({ color: 0xc9f0ff, roughness: 0.9 }); }
      else if (p.t === 'wallBack') box(160, 105, -30, 150, 210, 6);
    }
  }

  // Squelette 3D à partir de la pose 2D
  skeleton(J) {
    const info = this.info, S = {};
    const V = (p, z = 0) => v3(p.x, F - p.y, z);
    if (info.top) {
      const T = (p, h) => v3(p.x - 160, h, p.y - 110);
      Object.assign(S, { sh: T(mid(J.shL, J.shR), 10), hip: T(mid(J.hipL, J.hipR), 10), mid: T(mid(J.waL, J.waR), 10), neck: T(J.neck, 9), head: T(J.head, 10),
        shN: T(J.shR, 9), shF: T(J.shL, 9), elN: T(J.elR, 7), wrN: T(J.wrR, 6), elF: T(J.elL, 7), wrF: T(J.wrL, 6),
        hipN: T(J.hipR, 9), hipF: T(J.hipL, 9), knN: T(J.knR, info.id === 'touches_talons' ? 30 : 8), anN: T(J.anR, 6), knF: T(J.knL, info.id === 'touches_talons' ? 30 : 8), anF: T(J.anL, 6) });
      if (J.toR) S.toN = T(J.toR, 5); if (J.toL) S.toF = T(J.toL, 5);
      S.sideRef = S.shF.clone().sub(S.shN);
    } else if (info.frontPush) {
      const ys = F - (J.shL.y + J.shR.y) / 2;
      const len = 142, run = Math.sqrt(Math.max(1, len * len - (ys - 12) * (ys - 12)));
      const hx = (J.hipL.x + J.hipR.x) / 2, k = 56 / len;
      Object.assign(S, { shN: V(J.shR), shF: V(J.shL), elN: V(J.elR), wrN: V(J.wrR), elF: V(J.elL), wrF: V(J.wrL), head: v3(J.head.x, ys + 4, 16) });
      S.sh = S.shN.clone().add(S.shF).multiplyScalar(0.5);
      S.hip = v3(hx, ys - (ys - 12) * k, -run * k);
      S.mid = S.sh.clone().lerp(S.hip, 0.5);
      S.neck = S.sh.clone().add(v3(0, 4, 8));
      const anY = 12, anZ = -run;
      for (const [n, sx] of [['N', 9], ['F', -9]]) {
        S['hip' + n] = S.hip.clone().add(v3(sx, 0, 0));
        S['an' + n] = v3(hx + sx * 0.8, anY, anZ);
        S['kn' + n] = S['hip' + n].clone().lerp(S['an' + n], 0.5).add(v3(0, 0.5, 0));
        S['to' + n] = S['an' + n].clone().add(v3(0, -10, 6));
      }
      S.sideRef = S.shF.clone().sub(S.shN);
    } else if (info.lying === 'feet') {
      const hx = (J.hipL.x + J.hipR.x) / 2, base = F - (J.hipL.y + J.hipR.y) / 2;
      const L = (p) => v3(p.x, F - p.y - base + 9, 0);
      Object.assign(S, { hip: v3(hx, 9, 0), mid: v3((hx + J.sm.x) / 2, 9, -28), sh: v3(J.sm.x, 9, -56), neck: v3(J.sm.x, 9, -64), head: v3(J.sm.x, 10, -76),
        shN: v3(J.shR.x, 8, -56), shF: v3(J.shL.x, 8, -56), elN: v3((J.shR.x + J.wrR.x) / 2, 6, -56), wrN: v3(J.wrR.x, 5, -56), elF: v3((J.shL.x + J.wrL.x) / 2, 6, -56), wrF: v3(J.wrL.x, 5, -56),
        hipN: L(J.hipR), hipF: L(J.hipL), knN: L(J.knR), anN: L(J.anR), knF: L(J.knL), anF: L(J.anL) });
      if (J.toR) S.toN = L(J.toR); if (J.toL) S.toF = L(J.toL);
      S.sideRef = S.shF.clone().sub(S.shN);
    } else if (info.view === 'front') {
      Object.assign(S, { shN: V(J.shR), shF: V(J.shL), elN: V(J.elR), wrN: V(J.wrR), elF: V(J.elL), wrF: V(J.wrL), hipN: V(J.hipR), hipF: V(J.hipL),
        knN: V(J.knR), anN: V(J.anR), knF: V(J.knL), anF: V(J.anL), neck: V(J.neck), head: V(J.head) });
      if (J.toR) S.toN = V(J.toR, 6); if (J.toL) S.toF = V(J.toL, 6);
      S.sh = S.shN.clone().add(S.shF).multiplyScalar(0.5); S.hip = S.hipN.clone().add(S.hipF).multiplyScalar(0.5); S.mid = V(mid(J.waL, J.waR));
      S.sideRef = S.shF.clone().sub(S.shN);
    } else {
      Object.assign(S, { sh: V(J.sh), hip: V(J.hip), mid: V(J.mid), neck: V(J.neck), head: V(J.head),
        shN: V(J.sh, ZA), shF: V(J.sh, -ZA), elN: V(J.elN, ZA), wrN: V(J.wrN, ZA), elF: V(J.elF, -ZA), wrF: V(J.wrF, -ZA),
        hipN: V(J.hip, ZL), hipF: V(J.hip, -ZL), knN: V(J.knN, ZL), anN: V(J.anN, ZL), knF: V(J.knF, -ZL), anF: V(J.anF, -ZL) });
      if (J.toN) S.toN = V(J.toN, ZL); if (J.toF) S.toF = V(J.toF, -ZL);
      S.sideRef = v3(0, 0, 1);
    }
    // repère du tronc : haut, côté, avant (poitrine)
    S.up = S.sh.clone().sub(S.hip).normalize();
    S.side = S.sideRef.clone().sub(S.up.clone().multiplyScalar(S.sideRef.dot(S.up))).normalize();
    S.fwd = new THREE.Vector3().crossVectors(S.up, S.side).normalize();
    if (info.flip || info.flipTop) S.fwd.negate();
    return S;
  }

  placeSeg(m, A, B) {
    if (!A || !B) { m.visible = false; return; }
    m.visible = true;
    const d = B.clone().sub(A), len = d.length();
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(UP, d.normalize());
    const r = m.userData.r;
    m.scale.set(r, Math.max(0.01, len), r);
  }
  placeEll(m, c, rx, ry, rz, S) { // rx avant, ry haut, rz côté
    tmpM.makeBasis(S.side, S.up, S.fwd);
    m.quaternion.setFromRotationMatrix(tmpM);
    m.position.copy(c); m.scale.set(rz, ry, rx); m.visible = true;
  }
  limbEll(m, A, B, at, off, rAlong, rAcross, dirRef) {
    if (!A || !B) { m.visible = false; return; }
    const d = B.clone().sub(A), len = d.length(); d.normalize();
    let o = dirRef.clone().sub(d.clone().multiplyScalar(dirRef.dot(d)));
    if (o.lengthSq() < 1e-4) o = v3(0, 1, 0); o.normalize();
    m.position.copy(A).addScaledVector(d, len * at).addScaledVector(o, off);
    m.quaternion.setFromUnitVectors(UP, d);
    m.scale.set(rAcross, Math.max(1, len * rAlong), rAcross * 0.9); m.visible = true;
  }

  update(dt, force) {
    if (!force) {
      this.t += dt * this.speed;
      const r = Math.floor(this.t / this.info.total) * (this.info.rpl || 1);
      if (r !== this.rep) { this.rep = r; if (this.onRep) this.onRep(r); }
    }
    const J = window.ForgeAnim.pose(this.id, this.t), S = this.skeleton(J);
    for (const k in this.segs) { const m = this.segs[k]; this.placeSeg(m, S[m.userData.a], S[m.userData.b]); }
    for (const k in this.joints) { const m = this.joints[k], p = S[k]; m.visible = !!p; if (p) m.position.copy(p); }
    for (const k in this.hands) { const p = S[k]; this.hands[k].visible = !!p; if (p) this.hands[k].position.copy(p); }
    if (this.towel) this.placeSeg(this.towel, S.wrN, this.info.towel === 'hands' ? S.wrF : v3(this.info.towel.x, F - this.info.towel.y, 18));
    this.head.position.copy(S.head);
    tmpM.makeBasis(S.side, S.up.clone().lerp(S.head.clone().sub(S.neck).normalize(), 0.6).normalize(), S.fwd); this.head.quaternion.setFromRotationMatrix(tmpM);
    this.visor.position.copy(S.head).addScaledVector(S.fwd, 6.2).addScaledVector(S.up, 1.5); this.visor.quaternion.copy(this.head.quaternion); this.visor.scale.set(6.4, 3.2, 4.2);
    // tronc
    const chestC = S.mid.clone().lerp(S.sh, 0.55), abdoC = S.hip.clone().lerp(S.mid, 0.55);
    const lenU = S.sh.distanceTo(S.mid), lenL = S.mid.distanceTo(S.hip);
    this.placeEll(this.torso.chest, chestC, 10.5, lenU * 0.62 + 5, 17, S);
    this.placeEll(this.torso.abdo, abdoC, 9, lenL * 0.62 + 4, 13.5, S);
    this.placeEll(this.torso.pelvis, S.hip.clone().addScaledVector(S.up, -2), 9.5, 9, 14, S);
    const at = (base, f, u, s) => base.clone().addScaledVector(S.fwd, f).addScaledVector(S.up, u).addScaledVector(S.side, s);
    // pectoraux
    this.mus.pecs.forEach((m, i) => this.placeEll(m, at(S.sh, 7.4, -9, i ? -7.6 : 7.6), 3.6, 6.4, 7.6, S));
    // abdos : 2 colonnes × 4 rangées
    const abTop = S.mid.clone().lerp(S.sh, 0.12), abBot = S.hip.clone().lerp(S.mid, 0.18);
    for (let row = 0; row < 4; row++) {
      const c = abTop.clone().lerp(abBot, row / 3), arr = row < 2 ? this.mus.absHi : this.mus.absLo;
      for (let col = 0; col < 2; col++) this.placeEll(arr[(row % 2) * 2 + col], at(c, 7.6 - row * 0.4, 0, col ? -3.6 : 3.6), 2.2, 3.1, 3.1, S);
    }
    this.mus.obl.forEach((m, i) => this.placeEll(m, at(abdoC, 3.5, 2, i ? -11.5 : 11.5), 3.2, 9, 3, S));
    this.mus.serratus.forEach((m, i) => this.placeEll(m, at(chestC, 3, -4, i ? -15 : 15), 3, 5, 2.4, S));
    this.mus.lats.forEach((m, i) => this.placeEll(m, at(chestC, -5, -3, i ? -12.5 : 12.5), 4.2, 12, 5.6, S));
    this.mus.traps.forEach((m) => this.placeEll(m, at(S.sh, -5.5, 0.5, 0), 3.6, 7, 12, S));
    this.mus.lowback.forEach((m, i) => this.placeEll(m, at(abdoC, -7, 0, i ? -4 : 4), 2.6, 9, 3.4, S));
    this.mus.glutes.forEach((m, i) => this.placeEll(m, at(S.hip, -7.5, -3, i ? -6.2 : 6.2), 5.4, 6.8, 6.2, S));
    // membres
    for (const n of ['N', 'F']) {
      const sh = S['sh' + n], el = S['el' + n], wr = S['wr' + n], hp = S['hip' + n], kn = S['kn' + n], an = S['an' + n];
      const dl = this.mus['delts' + n][0];
      if (sh) { dl.visible = true; dl.position.copy(sh).addScaledVector(S.up, 0.5); dl.quaternion.identity(); dl.scale.set(7.2, 7.2, 7.2); } else dl.visible = false;
      this.limbEll(this.mus['biceps' + n][0], sh, el, 0.52, 3.2, 0.36, 3.6, S.fwd);
      this.limbEll(this.mus['triceps' + n][0], sh, el, 0.45, 3.4, 0.4, 3.7, S.fwd.clone().negate());
      this.limbEll(this.mus['forearm' + n][0], el, wr, 0.3, 1.2, 0.34, 3.6, S.fwd);
      this.limbEll(this.mus['quads' + n][0], hp, kn, 0.48, 3.6, 0.42, 6.4, S.fwd);
      this.limbEll(this.mus['hams' + n][0], hp, kn, 0.5, 3.4, 0.4, 5.6, S.fwd.clone().negate());
      this.limbEll(this.mus['calves' + n][0], kn, an, 0.32, 2.6, 0.32, 4.6, S.fwd.clone().negate());
    }
    // pulsation des muscles principaux
    const pulse = 0.32 + 0.28 * Math.sin(performance.now() / 260);
    this.mat.hot.emissiveIntensity = pulse;
  }

  setView(v, instant) {
    this.view = v;
    const front = this.info.view === 'front' && !this.info.frontPush;
    const T = {
      '34': [front ? 28 : 38, 16], profil: [front ? 90 : 0, 8], face: [front ? 0 : 90, 8], top: [0, 72], front34: [24, 12], back: [front ? 180 : -140, 14], cinema: [this.az * 180 / Math.PI, 14],
    }[v] || [38, 16];
    this.targetAz = (T[0] * Math.PI) / 180; this.targetEl = (T[1] * Math.PI) / 180;
    if (instant) { this.az = this.targetAz; this.el = this.targetEl; }
    this.cinema = v === 'cinema';
  }
  fit() {
    const box = new THREE.Box3(), keys = ['head', 'sh', 'hip', 'mid', 'wrN', 'wrF', 'elN', 'elF', 'anN', 'anF', 'knN', 'knF', 'toN', 'toF', 'shN', 'shF'];
    for (let i = 0; i < 24; i++) { const S = this.skeleton(window.ForgeAnim.pose(this.id, (this.info.total * i) / 24)); for (const k of keys) if (S[k]) box.expandByPoint(S[k]); }
    box.expandByScalar(14);
    this.center = box.getCenter(new THREE.Vector3());
    const sz = box.getSize(new THREE.Vector3());
    this.radius = Math.max(60, Math.sqrt(sz.x * sz.x + sz.y * sz.y + sz.z * sz.z) / 2) * 0.86;
  }
  frame() {
    const B = this.info.box, c = this.center;
    const vf = (this.cam.fov * Math.PI) / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * this.cam.aspect);
    const dist = this.radius / Math.tan(Math.min(vf, hf) / 2) / this.zoom;
    const ce = Math.cos(this.el);
    this.cam.position.set(c.x + dist * Math.sin(this.az) * ce, c.y + dist * Math.sin(this.el), c.z + dist * Math.cos(this.az) * ce);
    this.cam.lookAt(c);
    this.key.position.set(c.x + 140, c.y + 300, c.z + 220); this.key.target.position.copy(c);
    const sc = this.key.shadow.camera, ext = Math.max(B.w, B.h) * 0.9 + 80;
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 10; sc.far = 900; sc.updateProjectionMatrix();
  }
  bindPointer() {
    const el = this.renderer.domElement;
    let x0 = null, y0 = null, a0 = 0, e0 = 0, lastTap = 0;
    el.style.touchAction = 'pan-y';
    el.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; a0 = this.az; e0 = this.el; this.dragging = true; this.cinema = false; });
    window.addEventListener('pointermove', this._mv = (e) => {
      if (x0 == null) return;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      this.az = this.targetAz = a0 - dx * 0.012;
      this.el = this.targetEl = Math.max(0.03, Math.min(1.35, e0 + dy * 0.008));
    });
    window.addEventListener('pointercancel', this._cc = () => { x0 = null; this.dragging = false; });
    window.addEventListener('pointerup', this._up = () => {
      if (x0 == null) return; x0 = null; this.dragging = false;
      const now = Date.now(); if (now - lastTap < 300) { this.setView(this.view === 'cinema' ? '34' : this.view); } lastTap = now;
    });
  }
  resize() {
    const w = this.host.clientWidth || 300, h = this.host.clientHeight || 200;
    this.renderer.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  }
  tick(dt) {
    if (this.playing) this.update(dt); else this.update(0, true);
    if (this.cinema && !this.dragging) this.targetAz += dt * 0.00035;
    this.az += (this.targetAz - this.az) * 0.12; this.el += (this.targetEl - this.el) * 0.12;
    this.frame();
    this.renderer.render(this.scene, this.cam);
  }
  play() { this.playing = true; } pause() { this.playing = false; } toggle() { this.playing = !this.playing; return this.playing; }
  setSpeed(s) { this.speed = s; }
  setZoom(z) { this.zoom = Math.max(0.6, Math.min(2.2, z)); }
  destroy() {
    if (this.disposed) return; this.disposed = true;
    LIVE.delete(this); io.unobserve(this.host); this.ro.disconnect();
    window.removeEventListener('pointermove', this._mv); window.removeEventListener('pointerup', this._up); window.removeEventListener('pointercancel', this._cc);
    this.scene.traverse((o) => { if (o.geometry && !Object.values(sharedGeo()).includes(o.geometry)) o.geometry.dispose(); });
    Object.values(this.mat).forEach((m) => m.dispose());
    this.renderer.dispose(); this.renderer.forceContextLoss && this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
let _floorTex = null;
function floorTex() {
  if (_floorTex) return _floorTex;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(214,221,233,0.95)'); gr.addColorStop(0.55, 'rgba(226,231,240,0.6)'); gr.addColorStop(1, 'rgba(240,243,248,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(160,172,192,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(128, 128, 70, 0, Math.PI * 2); g.stroke();
  _floorTex = new THREE.CanvasTexture(c); _floorTex.colorSpace = THREE.SRGBColorSpace;
  return _floorTex;
}

const LIVE = new Set();
let raf = 0, last = 0;
const io = new IntersectionObserver((es) => es.forEach((e) => { const f = e.target.__f3d; if (f) f.visible = e.isIntersecting; }), { rootMargin: '40px' });
function loop(ts) {
  const dt = Math.min(50, ts - (last || ts)); last = ts;
  for (const f of LIVE) {
    if (!f.host.isConnected) { if (f.opt.persist) continue; f.gone = (f.gone || 0) + dt; if (f.gone > 2500) f.destroy(); continue; }
    f.gone = 0;
    if (f.visible && !document.hidden) f.tick(dt);
  }
  raf = LIVE.size ? requestAnimationFrame(loop) : 0;
}

function supported() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
}

window.Forge3D = {
  supported,
  mount(host, id, mus, opt) { if (!supported()) return null; try { return new Fig3D(host, id, mus, opt); } catch (e) { console.warn('3D indisponible', e); return null; } },
  count: () => LIVE.size,
};
window.dispatchEvent(new Event('forge3d-ready'));
