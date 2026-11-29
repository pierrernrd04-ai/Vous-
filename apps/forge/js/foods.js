/* FORGE · Aliments (valeurs pour 100 g, moyennes CIQUAL / USDA / étiquettes).
   kc kcal · p protéines · g glucides · su sucres · l lipides · ag acides gras saturés · fi fibres · sl sel (g)
   va vit. A (µg) · vc vit. C (mg) · vd vit. D (µg) · ve vit. E (mg) · vk vit. K (µg) · b1 b2 b3 b6 (mg) · b9 (µg) · b12 (µg)
   ca calcium · fe fer · mg magnésium · ph phosphore · po potassium · zn zinc (mg) · sn sélénium (µg) · io iode (µg).
   Le sodium est calculé : 1 g de sel = 400 mg de sodium. */
window.FORGE_FOODCATS = [
  { id: 'hab', n: 'Mes habitudes' }, { id: 'leg', n: 'Légumes' }, { id: 'pro', n: 'Protéines' },
  { id: 'fec', n: 'Féculents' }, { id: 'fru', n: 'Fruits' }, { id: 'lai', n: 'Laitiers' },
  { id: 'gra', n: 'Gras & oléagineux' }, { id: 'sau', n: 'Sauces & boissons' },
];

window.FORGE_FOODS = [
  { id: 'skyr', n: 'Skyr nature 0 %', cat: 'hab', ic: '🥣', u: [{ l: 'Ma portion', g: 130 }, { l: 'Pot', g: 150 }, { l: 'Cuillère à soupe', g: 30 }],
    v: { kc: 63, p: 11, g: 4, su: 4, l: 0.2, ag: 0.1, fi: 0, sl: 0.1, va: 2, b1: 0.03, b2: 0.22, b3: 0.1, b6: 0.05, b9: 10, b12: 0.5, ca: 120, fe: 0.05, mg: 11, ph: 150, po: 150, zn: 0.5, sn: 3, io: 25 } },
  { id: 'belvita', n: 'Biscuit belVita chocolat noisette', cat: 'hab', ic: '🍪', note: 'Sachet de 4 biscuits = 50 g. Vérifie ton paquet, les recettes changent.',
    u: [{ l: '2 biscuits', g: 25 }, { l: '1 biscuit', g: 12.5 }, { l: 'Sachet (4)', g: 50 }],
    v: { kc: 465, p: 8, g: 66, su: 23, l: 18, ag: 3.5, fi: 6.5, sl: 0.55, ve: 2, b1: 0.25, b2: 0.1, b3: 1.8, b6: 0.1, b9: 20, ca: 60, fe: 2.2, mg: 70, ph: 190, po: 260, zn: 1.2, sn: 5, io: 2 } },
  { id: 'jambon', n: 'Jambon blanc U (classique)', cat: 'hab', ic: '🥓', note: 'Une tranche pèse 30 à 40 g : ajuste au gramme près.',
    u: [{ l: '1 tranche', g: 35 }, { l: '2 tranches', g: 70 }, { l: '3 tranches', g: 105 }, { l: 'Petite tranche', g: 30 }, { l: 'Grande tranche', g: 40 }],
    v: { kc: 112, p: 21, g: 0.8, su: 0.6, l: 2.8, ag: 1.0, fi: 0, sl: 1.8, vd: 0.5, ve: 0.1, b1: 0.55, b2: 0.2, b3: 5.5, b6: 0.35, b9: 3, b12: 0.6, ca: 8, fe: 0.7, mg: 22, ph: 250, po: 330, zn: 2.0, sn: 15, io: 4 } },
  { id: 'oeuf', n: 'Œuf entier (dur, poché, au plat sans gras)', cat: 'hab', ic: '🥚', u: [{ l: '1 œuf moyen', g: 50 }, { l: '2 œufs', g: 100 }, { l: '3 œufs', g: 150 }, { l: '1 gros œuf', g: 60 }],
    v: { kc: 143, p: 12.6, g: 0.7, su: 0.4, l: 9.5, ag: 3.1, fi: 0, sl: 0.36, va: 160, vd: 2.0, ve: 1.05, vk: 0.3, b1: 0.04, b2: 0.46, b3: 0.08, b6: 0.17, b9: 47, b12: 0.9, ca: 56, fe: 1.75, mg: 12, ph: 198, po: 138, zn: 1.3, sn: 31, io: 50 } },
  { id: 'blanc_oeuf', n: "Blanc d'œuf", cat: 'pro', ic: '🥚', u: [{ l: '1 blanc', g: 33 }, { l: '3 blancs', g: 100 }],
    v: { kc: 52, p: 10.9, g: 0.7, su: 0.7, l: 0.2, ag: 0, fi: 0, sl: 0.42, b2: 0.44, b12: 0.09, ca: 7, mg: 11, ph: 15, po: 163, zn: 0.03, sn: 20, io: 3 } },
  { id: 'soja', n: 'Sauce soja salée', cat: 'sau', ic: '🥢', note: '1 cuillère à soupe = environ 2,2 g de sel, soit 44 % du maximum quotidien.',
    u: [{ l: 'Cuillère à café', g: 5 }, { l: 'Cuillère à soupe', g: 15 }, { l: '2 c. à soupe', g: 30 }],
    v: { kc: 60, p: 8.1, g: 5.6, su: 0.4, l: 0.6, ag: 0.1, fi: 0.8, sl: 14.5, b2: 0.17, b3: 4.0, b6: 0.2, b9: 18, ca: 33, fe: 1.45, mg: 43, ph: 125, po: 435, zn: 0.4, sn: 0.5 } },
  { id: 'soja_light', n: 'Sauce soja réduite en sel', cat: 'sau', ic: '🥢', u: [{ l: 'Cuillère à café', g: 5 }, { l: 'Cuillère à soupe', g: 15 }],
    v: { kc: 55, p: 7.5, g: 5.5, su: 0.5, l: 0.3, ag: 0.05, fi: 0.5, sl: 8.5, b3: 3.5, b6: 0.15, b9: 15, ca: 30, fe: 1.3, mg: 40, ph: 110, po: 300, zn: 0.4, sn: 0.5 } },

  // Légumes
  { id: 'carotte', n: 'Carotte crue', cat: 'leg', ic: '🥕', u: [{ l: '1 carotte', g: 80 }, { l: 'Bol râpé', g: 100 }, { l: 'Petite portion', g: 50 }],
    v: { kc: 41, p: 0.9, g: 7.6, su: 4.7, l: 0.24, ag: 0.04, fi: 2.8, sl: 0.17, va: 835, vc: 5.9, ve: 0.66, vk: 13.2, b1: 0.07, b2: 0.06, b3: 0.98, b6: 0.14, b9: 19, ca: 33, fe: 0.3, mg: 12, ph: 35, po: 320, zn: 0.24, sn: 0.1, io: 2 } },
  { id: 'roquette', n: 'Roquette', cat: 'leg', ic: '🥬', u: [{ l: 'Poignée', g: 20 }, { l: 'Assiette', g: 50 }, { l: 'Sachet', g: 125 }],
    v: { kc: 25, p: 2.6, g: 2.1, su: 2.0, l: 0.66, ag: 0.09, fi: 1.6, sl: 0.07, va: 119, vc: 15, ve: 0.43, vk: 109, b1: 0.04, b2: 0.09, b3: 0.3, b6: 0.07, b9: 97, ca: 160, fe: 1.46, mg: 47, ph: 52, po: 369, zn: 0.47, sn: 0.3, io: 1 } },
  { id: 'aubergine', n: 'Aubergine cuite (sans huile)', cat: 'leg', ic: '🍆', note: "L'aubergine boit l'huile comme une éponge : rôtis-la au four ou à la vapeur.",
    u: [{ l: 'Demi-aubergine', g: 150 }, { l: 'Portion', g: 200 }],
    v: { kc: 35, p: 0.8, g: 6.2, su: 3.2, l: 0.2, ag: 0.04, fi: 2.5, sl: 0.01, vc: 1.3, ve: 0.4, vk: 2.9, b1: 0.08, b2: 0.02, b3: 0.6, b6: 0.09, b9: 14, ca: 6, fe: 0.25, mg: 11, ph: 15, po: 123, zn: 0.12, sn: 0.1, io: 1 } },
  { id: 'brocoli', n: 'Brocoli vapeur', cat: 'leg', ic: '🥦', u: [{ l: 'Portion', g: 150 }, { l: 'Grosse portion', g: 250 }, { l: '1 bouquet', g: 15 }],
    v: { kc: 35, p: 2.4, g: 4.4, su: 1.4, l: 0.4, ag: 0.08, fi: 3.3, sl: 0.1, va: 77, vc: 65, ve: 1.45, vk: 141, b1: 0.06, b2: 0.12, b3: 0.55, b6: 0.2, b9: 108, ca: 40, fe: 0.67, mg: 21, ph: 67, po: 293, zn: 0.45, sn: 1.6, io: 2 } },
  { id: 'epinards', n: 'Épinards cuits', cat: 'leg', ic: '🥬', u: [{ l: 'Portion', g: 150 }],
    v: { kc: 23, p: 3, g: 1.1, su: 0.4, l: 0.3, ag: 0.05, fi: 2.4, sl: 0.18, va: 524, vc: 9.8, ve: 2.1, vk: 494, b2: 0.24, b6: 0.24, b9: 146, ca: 136, fe: 3.6, mg: 87, ph: 56, po: 466, zn: 0.76, sn: 1.5 } },
  { id: 'courgette', n: 'Courgette cuite', cat: 'leg', ic: '🥒', u: [{ l: 'Portion', g: 200 }],
    v: { kc: 17, p: 1.2, g: 2.1, su: 1.7, l: 0.3, ag: 0.06, fi: 1, vc: 17.9, vk: 4.3, b6: 0.16, b9: 24, ca: 16, fe: 0.37, mg: 18, ph: 38, po: 261, zn: 0.32 } },
  { id: 'haricots', n: 'Haricots verts', cat: 'leg', ic: '🫛', u: [{ l: 'Portion', g: 150 }],
    v: { kc: 30, p: 1.9, g: 4.3, su: 1.5, l: 0.2, ag: 0.04, fi: 3.2, sl: 0.01, vc: 10, vk: 18, b9: 33, ca: 44, fe: 0.65, mg: 18, ph: 29, po: 146, zn: 0.25 } },
  { id: 'tomate', n: 'Tomate', cat: 'leg', ic: '🍅', u: [{ l: '1 tomate', g: 120 }, { l: 'Tomates cerises (10)', g: 100 }],
    v: { kc: 19, p: 0.9, g: 2.7, su: 2.6, l: 0.2, ag: 0.03, fi: 1.2, sl: 0.01, va: 42, vc: 14, ve: 0.54, vk: 7.9, b9: 15, ca: 10, mg: 11, ph: 24, po: 237 } },
  { id: 'concombre', n: 'Concombre', cat: 'leg', ic: '🥒', u: [{ l: 'Demi-concombre', g: 150 }],
    v: { kc: 15, p: 0.65, g: 2.2, su: 1.7, l: 0.1, fi: 0.5, vc: 2.8, vk: 16, ca: 16, mg: 13, po: 147 } },
  { id: 'champignons', n: 'Champignons de Paris', cat: 'leg', ic: '🍄', u: [{ l: 'Portion', g: 100 }],
    v: { kc: 22, p: 3.1, g: 2.3, su: 2, l: 0.3, fi: 1, vd: 0.2, b2: 0.4, b3: 3.6, b9: 17, fe: 0.5, ph: 86, po: 318, zn: 0.5, sn: 9.3 } },

  // Protéines
  { id: 'poulet', n: 'Blanc de poulet cuit', cat: 'pro', ic: '🍗', u: [{ l: '1 filet', g: 120 }, { l: '100 g', g: 100 }],
    v: { kc: 150, p: 29, g: 0, su: 0, l: 3.2, ag: 0.9, fi: 0, sl: 0.15, va: 6, vd: 0.1, ve: 0.3, b1: 0.07, b2: 0.11, b3: 13.7, b6: 0.6, b9: 4, b12: 0.3, ca: 15, fe: 0.5, mg: 29, ph: 228, po: 343, zn: 1.0, sn: 27, io: 3 } },
  { id: 'thon', n: 'Thon au naturel (égoutté)', cat: 'pro', ic: '🐟', u: [{ l: 'Boîte égouttée', g: 112 }, { l: 'Demi-boîte', g: 56 }],
    v: { kc: 116, p: 26, g: 0, su: 0, l: 1, ag: 0.3, fi: 0, sl: 0.9, va: 17, vd: 1.7, ve: 0.3, b3: 13, b6: 0.35, b9: 4, b12: 2.9, ca: 11, fe: 1.5, mg: 27, ph: 217, po: 237, zn: 0.8, sn: 80, io: 15 } },
  { id: 'saumon', n: 'Saumon cuit', cat: 'pro', ic: '🐟', u: [{ l: '1 pavé', g: 125 }],
    v: { kc: 206, p: 22, g: 0, su: 0, l: 13, ag: 3.1, fi: 0, sl: 0.15, va: 15, vd: 11, ve: 3.5, b1: 0.34, b2: 0.14, b3: 8, b6: 0.6, b9: 34, b12: 2.8, ca: 15, fe: 0.34, mg: 30, ph: 252, po: 384, zn: 0.43, sn: 41, io: 20 } },
  { id: 'sardines', n: "Sardines à l'huile (égouttées)", cat: 'pro', ic: '🐟', u: [{ l: '1 boîte', g: 85 }],
    v: { kc: 210, p: 25, g: 0, su: 0, l: 12, ag: 2.5, fi: 0, sl: 0.8, va: 32, vd: 4.8, ve: 2, b2: 0.23, b3: 5.2, b6: 0.17, b9: 10, b12: 8.9, ca: 380, fe: 2.9, mg: 39, ph: 490, po: 397, zn: 1.3, sn: 52, io: 30 } },
  { id: 'steak', n: 'Steak haché 5 % cuit', cat: 'pro', ic: '🥩', u: [{ l: '1 steak', g: 100 }],
    v: { kc: 150, p: 26, g: 0, su: 0, l: 5, ag: 2.2, fi: 0, sl: 0.2, b1: 0.05, b2: 0.2, b3: 5.5, b6: 0.4, b9: 7, b12: 2.5, ca: 10, fe: 2.6, mg: 22, ph: 200, po: 350, zn: 5.5, sn: 18, io: 2 } },
  { id: 'lentilles', n: 'Lentilles cuites', cat: 'pro', ic: '🫘', u: [{ l: 'Portion', g: 150 }],
    v: { kc: 116, p: 9, g: 12.2, su: 1.8, l: 0.4, ag: 0.05, fi: 7.9, sl: 0.01, b1: 0.17, b2: 0.07, b3: 1.06, b6: 0.18, b9: 181, ca: 19, fe: 3.3, mg: 36, ph: 180, po: 369, zn: 1.27, sn: 2.8 } },
  { id: 'whey', n: 'Protéine whey (poudre)', cat: 'pro', ic: '🥤', u: [{ l: '1 dose', g: 30 }],
    v: { kc: 380, p: 78, g: 7, su: 5, l: 5, ag: 3, fi: 0, sl: 0.5, b2: 1, b12: 1, ca: 450, mg: 80, ph: 300, po: 500, zn: 2 } },

  // Féculents
  { id: 'riz', n: 'Riz basmati cuit', cat: 'fec', ic: '🍚', u: [{ l: 'Portion', g: 150 }, { l: 'Grosse portion', g: 200 }],
    v: { kc: 130, p: 2.7, g: 28, su: 0.1, l: 0.3, ag: 0.1, fi: 0.4, sl: 0.01, b1: 0.02, b3: 0.4, b6: 0.09, b9: 3, ca: 10, fe: 0.2, mg: 12, ph: 43, po: 35, zn: 0.5, sn: 7.5 } },
  { id: 'pates', n: 'Pâtes complètes cuites', cat: 'fec', ic: '🍝', u: [{ l: 'Assiette', g: 200 }, { l: 'Petite assiette', g: 150 }],
    v: { kc: 149, p: 6, g: 26, su: 0.8, l: 1.3, ag: 0.2, fi: 4, sl: 0.01, b1: 0.15, b3: 2, b6: 0.1, b9: 7, ca: 15, fe: 1.3, mg: 30, ph: 90, po: 60, zn: 1, sn: 26 } },
  { id: 'avoine', n: "Flocons d'avoine", cat: 'fec', ic: '🌾', u: [{ l: 'Portion', g: 40 }, { l: 'Grosse portion', g: 60 }],
    v: { kc: 372, p: 13.5, g: 58.7, su: 1, l: 7, ag: 1.2, fi: 10, sl: 0.01, ve: 0.4, b1: 0.46, b2: 0.15, b3: 1.1, b6: 0.1, b9: 32, ca: 52, fe: 4.3, mg: 140, ph: 410, po: 360, zn: 3.6, sn: 28 } },
  { id: 'pain_complet', n: 'Pain complet', cat: 'fec', ic: '🍞', u: [{ l: '1 tranche', g: 30 }, { l: '2 tranches', g: 60 }],
    v: { kc: 240, p: 9, g: 41, su: 3.5, l: 3, ag: 0.6, fi: 7, sl: 1.1, ve: 0.6, b1: 0.3, b2: 0.1, b3: 4, b6: 0.2, b9: 40, ca: 50, fe: 2.5, mg: 75, ph: 200, po: 250, zn: 1.8, sn: 25 } },
  { id: 'baguette', n: 'Baguette', cat: 'fec', ic: '🥖', u: [{ l: '1/4 de baguette', g: 60 }, { l: 'Morceau', g: 30 }],
    v: { kc: 270, p: 9, g: 55, su: 2, l: 1.5, ag: 0.3, fi: 2.7, sl: 1.4, b1: 0.2, b3: 2, b9: 50, ca: 25, fe: 1.5, mg: 25, ph: 100, po: 130, zn: 0.8, sn: 10 } },
  { id: 'patate_douce', n: 'Patate douce cuite', cat: 'fec', ic: '🍠', u: [{ l: 'Portion', g: 200 }],
    v: { kc: 86, p: 2, g: 17.6, su: 6.5, l: 0.15, ag: 0.03, fi: 3.3, sl: 0.09, va: 961, vc: 19.6, ve: 0.7, vk: 2.3, b6: 0.29, b9: 6, ca: 38, fe: 0.69, mg: 27, ph: 54, po: 475, zn: 0.32 } },

  // Fruits
  { id: 'banane', n: 'Banane', cat: 'fru', ic: '🍌', u: [{ l: '1 banane', g: 120 }],
    v: { kc: 90, p: 1.1, g: 20, su: 15, l: 0.3, ag: 0.1, fi: 2, sl: 0, va: 3, vc: 8.7, b6: 0.37, b9: 20, ca: 5, fe: 0.26, mg: 27, ph: 22, po: 360, zn: 0.15, sn: 1 } },
  { id: 'pomme', n: 'Pomme', cat: 'fru', ic: '🍎', u: [{ l: '1 pomme', g: 150 }],
    v: { kc: 52, p: 0.3, g: 11.5, su: 10.4, l: 0.2, fi: 2.4, va: 3, vc: 4.6, vk: 2.2, b6: 0.04, ca: 6, fe: 0.12, mg: 5, ph: 11, po: 107 } },
  { id: 'kiwi', n: 'Kiwi', cat: 'fru', ic: '🥝', u: [{ l: '1 kiwi', g: 75 }, { l: '2 kiwis', g: 150 }],
    v: { kc: 61, p: 1.1, g: 10, su: 9, l: 0.5, fi: 3, vc: 93, ve: 1.5, vk: 40, b9: 25, ca: 34, fe: 0.31, mg: 17, ph: 34, po: 312, zn: 0.14 } },

  // Laitiers
  { id: 'fromage_blanc', n: 'Fromage blanc 0 %', cat: 'lai', ic: '🥣', u: [{ l: 'Portion', g: 100 }, { l: 'Grand bol', g: 200 }],
    v: { kc: 46, p: 7.5, g: 3.8, su: 3.8, l: 0.1, ag: 0.05, fi: 0, sl: 0.1, b2: 0.2, b12: 0.4, ca: 120, mg: 10, ph: 120, po: 150, zn: 0.4, io: 20 } },
  { id: 'lait', n: 'Lait demi-écrémé', cat: 'lai', ic: '🥛', u: [{ l: '1 verre', g: 200 }, { l: '1 bol', g: 250 }],
    v: { kc: 46, p: 3.3, g: 4.8, su: 4.8, l: 1.6, ag: 1, fi: 0, sl: 0.1, va: 20, vd: 0.03, b2: 0.18, b12: 0.4, ca: 120, mg: 11, ph: 95, po: 150, zn: 0.4, io: 20 } },
  { id: 'emmental', n: 'Emmental', cat: 'lai', ic: '🧀', u: [{ l: 'Portion', g: 30 }, { l: 'Râpé (1 c. à soupe)', g: 8 }],
    v: { kc: 380, p: 28, g: 0, su: 0, l: 29, ag: 19, fi: 0, sl: 0.7, va: 270, vd: 0.2, b2: 0.3, b12: 2.2, ca: 1000, mg: 35, ph: 600, po: 100, zn: 4.5, sn: 10, io: 15 } },

  // Gras & oléagineux
  { id: 'huile_olive', n: "Huile d'olive", cat: 'gra', ic: '🫒', u: [{ l: 'Cuillère à café', g: 4 }, { l: 'Cuillère à soupe', g: 10 }],
    v: { kc: 900, p: 0, g: 0, su: 0, l: 100, ag: 14, fi: 0, ve: 14.4, vk: 60 } },
  { id: 'amandes', n: 'Amandes', cat: 'gra', ic: '🌰', u: [{ l: 'Poignée (20)', g: 25 }, { l: '10 amandes', g: 12 }],
    v: { kc: 610, p: 21, g: 9, su: 4.4, l: 50, ag: 3.8, fi: 12.5, sl: 0.01, ve: 25.6, b1: 0.2, b2: 1.1, b3: 3.6, b6: 0.14, b9: 44, ca: 269, fe: 3.7, mg: 270, ph: 481, po: 733, zn: 3.1, sn: 4 } },
  { id: 'avocat', n: 'Avocat', cat: 'gra', ic: '🥑', u: [{ l: 'Demi-avocat', g: 75 }, { l: '1 avocat', g: 150 }],
    v: { kc: 160, p: 2, g: 1.8, su: 0.7, l: 14.7, ag: 2.1, fi: 6.7, va: 7, vc: 10, ve: 2.1, vk: 21, b2: 0.13, b3: 1.7, b6: 0.26, b9: 81, ca: 12, fe: 0.55, mg: 29, ph: 52, po: 485, zn: 0.64, sn: 0.4 } },
  { id: 'choco_noir', n: 'Chocolat noir 85 %', cat: 'gra', ic: '🍫', u: [{ l: '1 carré', g: 10 }, { l: '2 carrés', g: 20 }],
    v: { kc: 600, p: 10, g: 19, su: 13, l: 50, ag: 30, fi: 12, sl: 0.02, ca: 73, fe: 11, mg: 230, ph: 308, po: 715, zn: 3.3 } },

  // Boissons
  { id: 'cafe', n: 'Café noir', cat: 'sau', ic: '☕', u: [{ l: '1 tasse', g: 150 }],
    v: { kc: 1, p: 0.1, g: 0, su: 0, l: 0, fi: 0, b3: 0.2, mg: 3, po: 49 } },
];

/* Repères quotidiens adultes (ANSES) : [homme, femme] ou valeur unique. */
window.FORGE_RDA = {
  va: [750, 650], vc: 110, vd: 15, ve: [10.5, 9.9], vk: 79, b1: [1.5, 1.2], b2: [1.8, 1.5], b3: [17, 14], b6: [1.8, 1.5],
  b9: 330, b12: 4, ca: 950, fe: [11, 16], mg: [420, 360], ph: 700, po: 3500, zn: [11, 8.9], sn: 70, io: 150,
};
window.FORGE_MICROS = [
  { k: 'vc', n: 'Vitamine C', u: 'mg', r: "Immunité, collagène des tendons, absorption du fer.", src: 'Kiwi, brocoli, poivron' },
  { k: 'vd', n: 'Vitamine D', u: 'µg', r: "Os, muscles, humeur. 80 % des Français en manquent l'hiver.", src: 'Poissons gras, œufs, soleil' },
  { k: 'va', n: 'Vitamine A', u: 'µg', r: 'Vision, peau, immunité.', src: 'Carotte, patate douce, épinards' },
  { k: 've', n: 'Vitamine E', u: 'mg', r: 'Antioxydant, protège les cellules musculaires.', src: 'Amandes, huile d\'olive' },
  { k: 'vk', n: 'Vitamine K', u: 'µg', r: 'Coagulation et solidité des os.', src: 'Roquette, brocoli, épinards' },
  { k: 'b1', n: 'B1 · Thiamine', u: 'mg', r: 'Transforme les glucides en énergie.', src: 'Jambon, avoine, pain complet' },
  { k: 'b2', n: 'B2 · Riboflavine', u: 'mg', r: 'Production d\'énergie musculaire.', src: 'Œufs, skyr, amandes' },
  { k: 'b3', n: 'B3 · Niacine', u: 'mg', r: 'Métabolisme des graisses et des glucides.', src: 'Poulet, thon, jambon' },
  { k: 'b6', n: 'B6', u: 'mg', r: 'Métabolisme des protéines.', src: 'Poulet, banane, saumon' },
  { k: 'b9', n: 'B9 · Folates', u: 'µg', r: 'Renouvellement cellulaire.', src: 'Lentilles, épinards, roquette' },
  { k: 'b12', n: 'B12', u: 'µg', r: 'Globules rouges, nerfs, énergie.', src: 'Sardines, thon, œufs' },
  { k: 'ca', n: 'Calcium', u: 'mg', r: 'Os et contraction musculaire.', src: 'Skyr, emmental, sardines' },
  { k: 'mg', n: 'Magnésium', u: 'mg', r: 'Contraction, récupération, sommeil, anti-crampes.', src: 'Amandes, chocolat noir, épinards' },
  { k: 'fe', n: 'Fer', u: 'mg', r: 'Transport de l\'oxygène vers les muscles.', src: 'Lentilles, steak, épinards' },
  { k: 'zn', n: 'Zinc', u: 'mg', r: 'Testostérone, immunité, cicatrisation.', src: 'Steak, avoine, amandes' },
  { k: 'po', n: 'Potassium', u: 'mg', r: 'Contre la rétention d\'eau du sel, crampes.', src: 'Banane, avocat, épinards' },
  { k: 'ph', n: 'Phosphore', u: 'mg', r: 'Énergie (ATP) et os.', src: 'Poisson, skyr, œufs' },
  { k: 'sn', n: 'Sélénium', u: 'µg', r: 'Antioxydant, thyroïde.', src: 'Thon, œufs, sardines' },
  { k: 'io', n: 'Iode', u: 'µg', r: 'Thyroïde donc métabolisme.', src: 'Poisson, œufs, laitiers' },
];
