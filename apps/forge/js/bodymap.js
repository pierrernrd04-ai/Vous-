/* FORGE · Carte musculaire (face + dos). Chaque zone porte l'identifiant du muscle.
   Les formes sont dessinées pour la moitié gauche puis copiées en miroir. */
(() => {
  'use strict';
  const FRONT = {
    trapezes: ['M91 57 C88 64 81 70 71 73 L85 74 C89 70 92 66 94 62 Z'],
    deltLat: ['M68 73 C57 73 48 81 46 94 C45 102 47 109 50 113 C52 104 54 95 59 87 C62 81 65 77 68 73 Z'],
    deltAnt: ['M71 74 C65 79 61 87 58 97 C57 102 57 107 58 111 C63 104 68 98 73 92 C75 86 75 80 73 76 Z'],
    pecsSup: ['M98 78 L98 93 C89 92 80 94 72 99 C71 91 73 84 77 79 C84 77 91 77 98 78 Z'],
    pecs: ['M98 95 L98 119 C90 123 80 123 74 117 C70 113 69 107 71 102 C79 97 88 95 98 95 Z'],
    biceps: ['M55 115 C50 123 48 134 49 146 C50 152 53 156 57 157 C61 150 63 140 62 128 C61 121 59 117 55 115 Z'],
    avantBras: ['M48 161 C43 171 40 185 40 200 C40 206 42 210 45 212 L52 212 C55 200 58 186 59 172 C59 166 57 162 54 160 Z'],
    dentele: ['M71 119 L78 124 L77 129 L70 125 Z', 'M70 129 L78 134 L77 139 L69 134 Z', 'M70 139 L77 143 L76 148 L70 144 Z'],
    obliques: ['M81 127 C77 138 75 153 76 170 C77 186 81 198 87 206 L90 209 L90 170 C89 153 87 139 85 129 Z'],
    abdosHaut: ['M90.5 122 L98 122 L98 139 L90.5 139 Z', 'M90.5 142 L98 142 L98 159 L90.5 159 Z'],
    abdosBas: ['M90.5 162 L98 162 L98 181 L90.5 180 Z', 'M90.5 183 L98 184 L98 210 C95 208 92.5 204 90.5 199 Z'],
    psoas: ['M89 211 C91 219 95 227 98 234 L98 224 C96 219 93 214 89 209 Z'],
    quadriceps: ['M78 214 C70 230 68 256 70 282 C71 296 74 306 78 312 C84 312 90 306 92 296 C94 276 94 252 90 232 C88 224 84 218 78 214 Z'],
    adducteurs: ['M93 237 C96 252 97 268 97 284 C96 291 95 296 93 299 C93 283 93 262 91 241 Z'],
    tibial: ['M75 329 C72 345 72 364 75 384 L81 386 C82 366 82 346 80 330 Z'],
    mollets: ['M84 331 C88 344 89 360 87 376 L83 384 C84 366 84 347 82 333 Z'],
  };
  const FRONT_NEUTRAL = [
    'M41 214 C38 222 38 232 42 238 C46 240 50 238 51 232 L52 214 Z',
    'M76 316 C78 312 86 312 88 316 C89 321 87 326 82 327 C78 327 75 322 76 316 Z',
    'M73 389 L84 389 C86 397 86 403 82 406 L70 406 C67 402 69 395 73 389 Z',
  ];
  const BACK = {
    trapezes: ['M100 54 L100 132 C96 120 92 106 86 96 C80 88 74 82 67 77 C77 72 86 66 92 56 Z'],
    deltPost: ['M66 77 C56 77 48 85 47 97 C47 105 49 110 52 114 C55 104 59 95 66 89 C70 85 71 81 66 77 Z'],
    rhomboides: ['M98 86 L98 114 C92 110 87 102 85 93 C89 89 93 87 98 86 Z'],
    dorsaux: ['M81 101 C73 109 69 121 70 135 C71 151 77 168 86 184 C90 190 95 196 98 200 L98 152 C94 141 90 129 88 117 C86 109 84 103 81 101 Z'],
    triceps: ['M54 113 C49 121 47 133 48 147 C49 153 52 157 56 159 C60 153 62 143 61 131 C61 123 59 117 54 113 Z'],
    avantBras: ['M48 162 C43 172 40 186 40 200 C40 206 42 210 45 212 L52 212 C55 200 58 186 59 172 C59 166 57 163 54 161 Z'],
    obliques: ['M74 152 C73 168 76 187 84 201 L86 189 C82 177 78 164 74 152 Z'],
    lombaires: ['M92 167 L98 167 L98 214 L92 210 C90 196 90 181 92 167 Z'],
    fessiers: ['M98 217 C88 215 78 221 75 233 C72 247 76 261 86 265 C92 267 96 265 98 263 Z'],
    ischios: ['M78 269 C72 283 72 301 76 315 C80 319 88 319 92 313 C95 299 95 283 92 271 C88 267 82 267 78 269 Z'],
    mollets: ['M78 327 C72 337 71 353 74 367 C76 373 80 375 84 373 C88 363 89 349 87 337 C85 329 82 325 78 327 Z'],
  };
  const BACK_NEUTRAL = [
    'M41 214 C38 222 38 232 42 238 C46 240 50 238 51 232 L52 214 Z',
    'M76 378 C77 384 79 388 80 390 L84 390 C85 386 85 381 84 377 Z',
    'M73 391 L84 391 C86 398 86 403 82 406 L70 406 C67 402 69 396 73 391 Z',
  ];

  function side(map, neutral, mus, label) {
    const P = new Set(mus.p || []), S = new Set(mus.s || []);
    const cls = (id) => (P.has(id) ? ' m1' : S.has(id) ? ' m2' : '');
    let half = '';
    for (const id in map) {
      if (id === 'rhomboides' && !cls(id)) continue; // sous les trapèzes : affiché seulement s'il travaille
      for (const d of map[id]) half += `<path d="${d}" class="mu${cls(id)}" data-m="${id}"/>`;
    }
    for (const d of neutral) half += `<path d="${d}" class="mn"/>`;
    const head = '<ellipse cx="100" cy="32" rx="15.5" ry="19.5" class="mn"/><path d="M91 49 L109 49 L111 63 L89 63 Z" class="mn"/>';
    const tr = P.has('transverse') || S.has('transverse');
    const transverse = label === 'face' && tr ? `<ellipse cx="100" cy="186" rx="15" ry="21" class="tv${P.has('transverse') ? ' m1' : ''}"/>` : '';
    return `<g>${head}${half}<g transform="translate(200 0) scale(-1 1)">${half}</g>${transverse}</g>`;
  }

  window.ForgeBody = {
    svg(mus, opt = {}) {
      const w = opt.single ? 200 : 420;
      const front = side(FRONT, FRONT_NEUTRAL, mus, 'face');
      const back = side(BACK, BACK_NEUTRAL, mus, 'dos');
      const labels = opt.labels === false ? '' : '<text x="100" y="424" class="bl">FACE</text><text x="320" y="424" class="bl">DOS</text>';
      if (opt.single === 'front') return `<svg viewBox="30 0 140 412" class="body ${opt.cls || ''}" aria-hidden="true">${front}</svg>`;
      return `<svg viewBox="0 0 ${w} 430" class="body ${opt.cls || ''}" role="img" aria-label="Carte des muscles travaillés">${front}<g transform="translate(220 0)">${back}</g>${labels}</svg>`;
    },
    ids: () => [...new Set([...Object.keys(FRONT), ...Object.keys(BACK), 'transverse'])],
  };
})();
