/* FORGE · Programme 21 jours, formats de séries, conseils et encouragements. */
(() => {
  'use strict';
  // Formats d'un bloc de 3 minutes (180 s) : suite d'intervalles effort / récupération.
  const rep = (n, arr) => Array.from({ length: n }, () => arr).flat();
  const FORMATS = {
    '40/20': { n: '3 × 40 s effort / 20 s récup', seg: rep(3, [['w', 40], ['r', 20]]) },
    '45/15': { n: '3 × 45 s effort / 15 s récup', seg: rep(3, [['w', 45], ['r', 15]]) },
    '50/10': { n: '3 × 50 s effort / 10 s récup', seg: rep(3, [['w', 50], ['r', 10]]) },
    '30/15': { n: '4 × 30 s effort / 15 s récup', seg: rep(4, [['w', 30], ['r', 15]]) },
    '20/10': { n: 'Tabata : 6 × 20 s / 10 s', seg: rep(6, [['w', 20], ['r', 10]]) },
    cote: { n: '6 × 25 s en alternant les côtés', seg: rep(3, [['wg', 25], ['r', 5], ['wd', 25], ['r', 5]]) },
    test: { n: 'Max de pompes en 3 min', seg: [['w', 180]] },
  };

  const DAY_TYPES = {
    A: { n: 'Pecs · Épaules · Abdos bas', c: 'push', d: "Volume de pompes sur la poitrine et les épaules, puis le bas du ventre." },
    B: { n: 'Dos en V · Obliques', c: 'pull', d: "Dos large et épais, taille dessinée : tirages, pompes scapulaires et rotations." },
    C: { n: 'Brûle-graisse · Abdos · Gainage', c: 'burn', d: "Intervalles cardio entre les blocs d'abdos : le jour où tu brûles le plus." },
    R: { n: 'Récupération active', c: 'rest', d: "Même rituel des 20 séries, en intensité douce : mobilité, posture, gainage." },
    T: { n: 'Test final & célébration', c: 'test', d: "Mesure tes progrès : max de pompes en 3 min, comparé au jour 1." },
  };
  const SCHEDULE = 'ABCABCRABCABCRABCABCT'.split('');
  // J1 commence par un test pour mesurer le point de départ.
  const TEMPLATES = {
    A: ['warm', 'pecs', 'pecs', 'epaules', 'abdosBas', 'pecs', 'epaules', 'gainage', 'pecs', 'cardio', 'epaules', 'bras', 'abdosBas', 'pecs', 'obliques', 'epaules', 'pecs', 'abdosBas', 'gainage', 'fin'],
    B: ['warm', 'dos', 'dos', 'pecs', 'obliques', 'dos', 'epaules', 'obliques', 'dos', 'cardio', 'dos', 'bras', 'obliques', 'pecs', 'dos', 'gainage', 'epaules', 'obliques', 'dos', 'vacuum'],
    C: ['warm', 'cardio', 'abdosBas', 'pecs', 'cardio', 'obliques', 'gainage', 'cardio', 'abdosBas', 'pecs', 'cardio', 'obliques', 'gainage', 'epaules', 'cardio', 'abdosBas', 'pompe', 'obliques', 'gainage', 'fin'],
    R: ['warm', 'mobilite', 'gainage', 'dos', 'pecs', 'abdosBas', 'mobilite', 'obliques', 'dos', 'gainage', 'pecs', 'abdosBas', 'mobilite', 'dos', 'obliques', 'gainage', 'pecs', 'dos', 'mobilite', 'vacuum'],
    T: ['warm', 'test', 'pecs', 'epaules', 'dos', 'abdosBas', 'obliques', 'cardio', 'pecs', 'gainage', 'dos', 'epaules', 'abdosBas', 'obliques', 'cardio', 'pecs', 'gainage', 'bras', 'pecs', 'fin'],
  };
  const SLOT_LABEL = {
    warm: 'Échauffement', pecs: 'Pectoraux', epaules: 'Épaules', dos: 'Dos en V', bras: 'Bras', abdosBas: 'Abdos bas',
    obliques: 'Obliques', gainage: 'Gainage', cardio: 'Brûle-graisse', pompe: 'Pompes', fin: 'Finisher', vacuum: 'Taille fine', mobilite: 'Mobilité', test: 'Test',
  };
  const PHASES = [
    { n: 'Fondation', days: [1, 7], fmt: '40/20', cardio: '30/15', cap: 2, d: "Technique parfaite et habitudes : on installe le rythme des 20 séries." },
    { n: 'Intensification', days: [8, 14], fmt: '45/15', cardio: '30/15', cap: 2, d: "Plus de temps d'effort, variantes plus dures, pas en hausse." },
    { n: 'Sculpture', days: [15, 21], fmt: '50/10', cardio: '20/10', cap: 3, d: "Variantes avancées et Tabata : on dessine le V et les abdos." },
  ];
  const STEPS_GOAL = [8000, 10000, 12000];

  function poolFor(slot, cap, isRest) {
    const EX = window.FORGE_EX;
    const lv = (e) => e.lvl <= (isRest ? 1 : cap);
    switch (slot) {
      case 'warm': return ['cercles_bras', 'inchworm', 'pompe_hindu', 'plank_dog', 'jumping_jacks', 'anges_mur'];
      case 'fin': return cap >= 3 ? ['burpee_pompe', 'pompe_claquee', 'mc_croises', 'burpee'] : ['burpee', 'mountain_climbers', 'pompe_classique', 'mc_croises'];
      case 'vacuum': return ['vacuum'];
      case 'test': return ['pompe_classique'];
      case 'pompe': return EX.filter((e) => e.pompe && lv(e) && e.cat !== 'cardio').map((e) => e.id);
      case 'mobilite': return ['chat_vache', 'anges_mur', 'cercles_bras', 'plank_dog', 'bird_dog'];
      default: return EX.filter((e) => e.cat === slot && lv(e) && e.id !== 'traction_barre').map((e) => e.id);
    }
  }

  function day(n) { // n = 1..21
    const type = SCHEDULE[n - 1];
    const ph = PHASES[n <= 7 ? 0 : n <= 14 ? 1 : 2];
    const tpl = TEMPLATES[type].slice();
    if (n === 1) tpl[1] = 'test';
    const used = new Set();
    const series = tpl.map((slot, i) => {
      const pool = poolFor(slot, ph.cap, type === 'R');
      let pick = pool[(n * 7 + i * 3) % pool.length];
      for (let k = 0; k < pool.length && used.has(pick); k++) pick = pool[(n * 7 + i * 3 + k + 1) % pool.length];
      used.add(pick);
      const ex = window.FORGE_EX.find((e) => e.id === pick);
      let fmt = ex.fmt === 'cote' ? 'cote' : slot === 'test' ? 'test' : ex.cat === 'cardio' || slot === 'fin' ? ph.cardio : ph.fmt;
      if (type === 'R') fmt = ex.fmt === 'cote' ? 'cote' : '40/20';
      if (slot === 'warm') fmt = '40/20';
      if (ex.id === 'planche_rkc') fmt = '20/10';
      return { ex: pick, fmt, slot: SLOT_LABEL[slot] };
    });
    return { n, type, t: DAY_TYPES[type], phase: ph, series, steps: type === 'R' ? 8000 : STEPS_GOAL[PHASES.indexOf(ph)] };
  }

  const TIPS = [
    "Le gras ne fond pas localement : les abdos se révèlent quand le taux de graisse global baisse. Ta séance sculpte, ton assiette dévoile.",
    "Vise 1,8 à 2,2 g de protéines par kg de poids : en déficit calorique, c'est ce qui protège tes muscles.",
    "10 000 pas à 6,5 km/h brûlent souvent autant que ta séance : la marche est ton arme secrète contre le gras.",
    "Pour un dos en V, le grand dorsal est la clé : tire autant que tu pousses. Un rowing sous table vaut de l'or.",
    "Vacuum abdominal : 5 × 20 s chaque matin à jeun pour renforcer le transverse et affiner la taille.",
    "Une nuit de moins de 6 h augmente la faim (ghréline) et freine la perte de gras. Le sommeil fait partie du programme.",
    "500 ml d'eau au réveil et un grand verre avant chaque repas : moins de grignotage, meilleure performance.",
    "La sauce soja salée apporte environ 870 mg de sodium par cuillère à soupe : dose-la à la cuillère à café ou prends la version réduite en sel.",
    "Le jambon est salé (1,8 g de sel pour 100 g) : alterne avec poulet, thon et œufs pour limiter la rétention d'eau.",
    "Poignets douloureux ? Fais tes pompes sur les poings : le poignet reste droit.",
    "Tempo lent = plus de temps sous tension = plus de muscle, même sans charge.",
    "Expire sur l'effort, inspire au retour. Bloquer l'air fait grimper la tension pour rien.",
    "Mesure ton tour de taille chaque semaine, le matin à jeun : la balance ment (eau, glycogène), le mètre ruban non.",
    "L'indice d'Adonis (épaules ÷ taille) idéal est d'environ 1,6. Suis-le dans l'onglet Progrès.",
    "10 minutes de marche après chaque repas stabilisent la glycémie et réduisent le stockage.",
    "Un café noir 30 min avant la séance améliore la performance, pour 1 kcal.",
    "Remplis la moitié de l'assiette de légumes (brocoli, roquette, carottes) : du volume pour très peu de calories.",
    "L'œuf entier est une bombe de micronutriments : B12, sélénium, vitamine D, choline. Garde le jaune.",
    "Le skyr apporte 11 g de protéines pour 100 g, pour à peine 63 kcal : parfait au petit-déjeuner.",
    "2 belVita = environ 115 kcal et 6 g de sucres. Avec ton skyr, le petit-déjeuner est équilibré : ne dépasse pas 2.",
    "Dîne 2 à 3 h avant de dormir : meilleur sommeil, meilleure récupération.",
    "Les obliques se dessinent avec des rotations ET de l'anti-rotation (planche latérale).",
    "Le bas des abdos travaille vraiment quand le bassin s'enroule, pas quand les jambes bougent seules.",
    "Plus de pompes classiques propres en fin de séance ? Passe aux genoux : garde la qualité.",
    "J7 et J14 sont des jours de récupération active : c'est là que les muscles se reconstruisent.",
    "Contrôle chaque descente en 2 secondes. L'élan, c'est du travail en moins pour le muscle.",
    "Une perte saine, c'est 0,5 à 1 % du poids par semaine. Au-delà, tu perds aussi du muscle.",
    "Ne descends pas sous 1 500 kcal (homme) ou 1 200 kcal (femme) par jour sans suivi médical.",
    "Moins de 5 g de sel par jour (2 g de sodium) : moins de rétention d'eau, des abdos plus visibles.",
    "Le magnésium (amandes, chocolat noir, épinards) aide la récupération et le sommeil.",
    "Le potassium (banane, épinards, avocat) contrebalance le sodium et dégonfle.",
    "Mâche lentement : la satiété met environ 20 minutes à arriver.",
    "Pompes : serre les fessiers ! C'est ce qui empêche le dos de se creuser.",
    "Épaules larges : deltoïdes latéraux (pike, hindoue) + grand dorsal. Le V vient des deux.",
    "Pas motivé ? Engage-toi juste sur la série 1. Le plus dur, c'est de commencer.",
    "30 s de planche RKC parfaite valent mieux que 2 min de planche molle.",
    "Vise 30 g de fibres par jour : elles calent et nourrissent ton microbiote.",
    "Sodas et jus de fruits : des calories liquides sans satiété. Les abdos détestent ça.",
    "L'alcool met la combustion des graisses en pause pendant plusieurs heures. Pendant 21 jours, on l'évite.",
    "Note ton maximum de pompes en 3 min le J1 : le J21, tu vas halluciner.",
    "Pompe archer : le bras tendu travaille aussi. C'est la passerelle vers la pompe à un bras.",
    "Une barre de traction de porte (environ 20 €) est le meilleur investissement pour un dos en V.",
  ];

  const CHEERS = [
    "Chaque répétition compte. Continue !", "Tu es plus fort que tes excuses.", "Encore une série, ton futur toi te remercie.",
    "La discipline bat la motivation.", "Respire, gaine, pousse. Tu gères.", "Ton dos en V se construit maintenant.",
    "Les abdos se gagnent ici, et dans l'assiette.", "Pas de raccourci, juste du travail. Et tu le fais.",
    "C'est inconfortable ? C'est là que ça change.", "Une série de plus que le toi d'hier.", "Fier de toi : tu es là, tu fais le job.",
    "Contrôle la descente, explose à la montée !", "Ça brûle ? C'est le signe que ça travaille.", "Tu n'as pas besoin d'être parfait, juste constant.",
    "Serre les fessiers, gaine, et c'est reparti.", "Aujourd'hui, tu forges ton corps.", "Les résultats aiment la régularité.",
    "Visualise tes obliques dessinés.", "Une rep à la fois. Reste dans le moment.", "Tu as choisi l'effort : c'est déjà une victoire.",
    "Garde la forme parfaite, même fatigué.", "Le mental lâche avant le muscle. Tiens bon.", "Rien ne change si tu ne changes rien. Là, tu changes tout.",
    "Respire. Tu es exactement là où tu dois être.", "Chaque goutte de sueur est un investissement.", "Les champions sont faits de séries comme celle-ci.",
    "Plus que quelques secondes, donne tout !", "Ta régularité va payer. Fais-moi confiance.", "Ce que tu fais aujourd'hui, tu le verras dans le miroir.",
    "Tu es en train de devenir la meilleure version de toi.",
  ];
  const START_CHEERS = ["C'est parti, on y va fort !", "Première série, on lance la machine.", "Concentration, gainage, respiration. Go !"];
  const HALF_CHEERS = ["Mi-séance ! Tu as fait le plus dur.", "10 séries derrière toi. Les 10 prochaines sculptent.", "La moitié est faite, ne lâche rien."];
  const END_CHEERS = ["Séance terminée. Respect.", "20 séries. Tu es une machine.", "Mission accomplie : ton corps te dit merci."];

  window.ForgeProgram = { FORMATS, DAY_TYPES, PHASES, SCHEDULE, day, TIPS, CHEERS, START_CHEERS, HALF_CHEERS, END_CHEERS };
})();
