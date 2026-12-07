# Plateau Givré

Le plateau de fromages du réveillon, en bouchées : 5 fromages de caractère, 6 recettes pour chacun (30 recettes : un menu proposé de 15 bouchées et 15 variantes), et dans chaque bouchée c'est le fromage qui domine (environ 200 g de fromage par invité avec le menu proposé). Avec la liste de courses pour le Super U de Saint-Georges-sur-Loire, des recettes animées pas à pas et une vidéo par recette.

Application web installable (PWA), sans dépendance ni build.

## Lancer

```sh
cd apps/plateau-givre && python3 -m http.server 8790
# puis http://localhost:8790
```

En ligne : https://pierrernrd04-ai.github.io/Vous-/plateau-givre/ (branche `gh-pages`, dossier `plateau-givre/`). Sur iPhone : ouvrir ce lien dans Safari, Partager, puis « Sur l'écran d'accueil ». Une fois ouverte, l'appli marche hors ligne (pratique au fond du magasin), sauf les vidéos.

## Les fromages et les bouchées

Dans l'ordre de dégustation, du plus doux au plus puissant. Le chiffre entre parenthèses est le fromage par bouchée.

| Fromage | Bouchées |
|---|---|
| Brie de Meaux truffé (Duo Royal) | Pointes de brie truffé sur poire rôtie (13 g) · Aumônières croustillantes au cœur de brie truffé (13 g) · Nuages de brie truffé fouetté sur chips (11 g) |
| Comté AOP 18 mois | Rosettes de comté, miel et noisettes (10 g) · Cuillères de fondue au comté et vin du Jura (12 g) · Crèmes brûlées au comté, croûte de comté gratiné (9 g) |
| Mont d'Or AOP | Mont d'Or rôti au centre du plateau, mouillettes (45 g) · Cuillères de Mont d'Or cru, airelles (15 g) · Croquettes coulantes de Mont d'Or (15 g) |
| Mimolette extra-vieille | Éclats de mimolette, pâte de coing et noix de pécan (10 g) · Sucettes croustillantes 100 % mimolette (9 g) · Grenailles en robe de mimolette fondue (10 g) |
| Roquefort AOP | Dés de Roquefort, gelée de Coteaux du Layon (10 g) · Barquettes d'endive, crème de Roquefort (9 g) · Tartines de seigle au Roquefort fondu et figue (11 g) |

Les variantes (trois par fromage), à ajouter au menu ou à échanger avec une bouchée du menu proposé :

| Fromage | Variantes |
|---|---|
| Brie truffé | Mini croque-monsieur au brie truffé, beurre noisette (14 g) · Papillotes feuilletées au brie truffé (12 g) · Fausses truffes au brie truffé, noisette et cacao (12 g) |
| Comté | Gougères au comté, cœur de comté fondu (10 g) · Étoiles sablées au comté, copeau de comté cru (9 g) · Coupelles croustillantes de comté, crème de comté et poire (13 g) |
| Mont d'Or | Pain d'épices grillé, Mont d'Or fondu et poire rôtie (15 g) · Mini-tartiflettes de grenaille au Mont d'Or (15 g) · Champignons rôtis farcis au Mont d'Or et noisettes (15 g) |
| Mimolette | Mini-cakes à la mimolette et noisettes (11 g) · Torsades feuilletées à la mimolette et au cumin (9 g) · Mini-welsh à la mimolette et à la bière ambrée (13 g) |
| Roquefort | Mini-tatins de poire, Roquefort fondu et noix (10 g) · Cheesecakes au Roquefort, spéculoos et figue (11 g) · Dattes Medjool farcies au Roquefort, noix au miel (10 g) |

**Allergies** : aucune recette n'utilise de lait de chèvre (la mimolette, au lait de vache, remplace le chèvre ; le fromage frais des cheesecakes doit être au lait de vache, l'appli le rappelle). Le Roquefort est au lait de brebis : l'option « sans brebis » le remplace partout (courses, ingrédients) par la Fourme d'Ambert AOP, au lait de vache.

## Ce que fait l'appli

Interface sobre, pensée comme une fiche technique de cuisine : fond clair, filets fins, chiffres en chasse fixe, la couleur de chaque fromage en pastille. Cinq onglets : Plateau, Fromages, Recettes, Courses, Super U.

- **Plateau** : écran d'ouverture et plateau animés, les cinq fromages en étiquettes (force, lait, grammes par invité), l'option sans brebis, le plan du plateau dans l'ordre de dégustation, les 15 bouchées, les accords vins d'Anjou, le planning du 19 au 24 décembre.
- **Fromages** : une page par fromage, avec deux onglets : **Fiche** (lait, famille, affinage, température de service, la coupe, référence Super U, vin) et **Recettes** (ses six recettes : les trois du menu proposé, puis les trois variantes).
- **Recettes** (onglet) : les trente fiches techniques classées par fromage, avec un filtre par fromage ; chaque ligne donne le fromage par pièce, sa part, le temps et le service, et une case « Au menu » : cocher ou décocher change le menu et la liste de courses. Un lien ramène au menu proposé de quinze bouchées.
- **Fiche technique** : sur chaque recette, le rendement, la quantité de fromage par bouchée et sa part dans la bouchée, la coupe propre à la bouchée, les quantités recalculées pour le nombre d'invités (le fromage en tête), le coût par pièce, la référence Super U de chaque ingrédient, les étapes à cocher avec les ingrédients utilisés, des repères visuels, des minuteurs, les erreurs à éviter, la conservation et le dressage.
- **Vidéos** : pour chaque recette, une vidéo animée (MP4, `videos/<recette>.mp4`) qui présente le fromage et sa coupe, les ingrédients puis chaque étape, et deux vidéos de cuisiniers ou de fromagers sur YouTube, vérifiées et citées (intégrées sur le site publié).
- **Mode pas à pas animé** : une scène animée par geste, avec les vraies formes de la recette, lecture automatique, balayage pour changer d'étape, voix française en option, écran maintenu allumé.
- **Courses** : les fromages en tête (quantités de chacun), puis une vue **par rayon** ou **par fromage et bouchée**. Quantités additionnées et arrondies au conditionnement, produits Super U exacts quand la fiche Courses U existe (sinon, recherche sur Courses U), cases à cocher, budget estimé, copie de la liste.
- **Super U** : téléphone, lien vers la page officielle du magasin (horaires), et la gamme de fromages habituelle d'un Super U (filtres par famille, « lait de vache seulement », « du coin », remplaçants) ; chacun peut être ajouté aux courses.

L'état (invités, recettes choisies, cases cochées, option sans brebis) est gardé dans le navigateur.

## Les vidéos animées

Elles sont rendues image par image à partir des mêmes données et dessins que l'appli (une page « studio » pilotée par Playwright, 24 images/s, puis `ffmpeg` en H.264). Pour les refaire après avoir changé une recette :

```sh
cd apps/plateau-givre && python3 -m http.server 8790 &
node tools/render.cjs comte-rosettes   # un ou plusieurs identifiants de recette
```

Le dossier `tools/` n'est pas publié sur le site.

## Limites

- Les prix sont des estimations : coursesu.com et magasins-u.com refusent les lectures automatiques, et Courses U n'affiche les prix qu'une fois le magasin choisi. Les références exactes viennent des fiches produits Courses U trouvées par recherche web. La présence de chaque produit dépend du magasin et de la saison.
- Les bouchées sont des illustrations dessinées en SVG (`illus.js`) ; les photos des fromages viennent de Wikimedia Commons (crédits dans l'onglet Plateau).

## Fichiers

`index.html`, `style.css`, `app.js` (interface), `data.js` (fromages, recettes, produits, catalogue, planning, vidéos), `illus.js` (illustrations, plateau, scènes animées), `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`, `img/` (photos des fromages), `videos/` (vidéos et affiches).
