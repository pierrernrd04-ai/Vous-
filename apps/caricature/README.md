# Grosse Tête : l'atelier de caricature

Application web installable (PWA) qui transforme la photo d'une personne seule en caricature : grosse tête, petit corps, traits du visage exagérés là où la personne s'écarte le plus d'un visage moyen, puis style peint et cadre à accrocher.

Tout se passe sur l'appareil : la photo n'est jamais envoyée sur un serveur.

## Fonctionnement

1. **Détection** (`vendor/`, `models/`) : MediaPipe Face Landmarker (478 points du visage) et Selfie Segmenter (détourage de la personne), en WebAssembly.
2. **Analyse et déformation** (`geometry.js`) : alignement 3D des points sur le visage moyen de MediaPipe (`canonical.js`), exagération de l'écart (avec accent automatique sur le trait le plus marquant), limiteur anti-repli, spline à plaques minces pour la déformation fine, puis grosse tête et petit corps autour du cou.
3. **Rendu** (`render-worker.js`, dans un Web Worker) : fond (couleur, rayons, flou, photo), styles (Studio, Huile, Aquarelle, Fusain, BD, Rétro) et réglages, avec un cache par étape.
4. **Interface** (`app.js`) : réglages prédéfinis, curseurs par trait, retouche au doigt (pousser, gonfler, rétrécir, restaurer), accessoires (`stickers.js`), cadres et textes rigolos (`frames.js`), annuler et rétablir, galerie locale (IndexedDB), export haute définition et partage.

## Déployer

Site statique, sans compilation. Avant chaque déploiement, mettre à jour la version du cache hors ligne :

```sh
cd apps/caricature
node tools/build-sw.mjs
netlify deploy --prod --dir .
```

## Licences

MediaPipe (`vendor/`, `models/`, `canonical.js`) : Apache 2.0. Polices (`fonts/`) : SIL Open Font License.
