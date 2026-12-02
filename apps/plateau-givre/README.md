# Plateau Givré

Le plateau de fromages du réveillon, revisité : 5 fromages de caractère, 3 bouchées de Noël pour chacun (15 recettes), une liste de courses pour le Super U de Saint-Georges-sur-Loire et des recettes animées pas à pas.

Application web installable (PWA), sans dépendance ni build.

## Lancer

```sh
cd apps/plateau-givre && python3 -m http.server 8790
# puis http://localhost:8790
```

En ligne : https://pierrernrd04-ai.github.io/Vous-/plateau-givre/ (branche `gh-pages`, dossier `plateau-givre/`). Sur iPhone : ouvrir ce lien dans Safari, Partager, puis « Sur l'écran d'accueil ». Une fois ouverte, l'appli marche hors ligne (pratique au fond du magasin), sauf les vidéos.

## Les fromages et les bouchées

| Fromage | Bouchées |
|---|---|
| Comté AOP 18 mois | Étoiles sablées comté-noisettes · Couronne de gougères, cœur coulant · Coupelles croustillantes, chantilly de comté et poire au vin chaud |
| Brie de Meaux truffé | Papillotes feuilletées brie truffé et noix · Truffes en trompe-l'œil · Cappuccino de champignons, écume de brie truffé |
| Mont d'Or AOP | Mont d'Or rôti au centre du plateau, mouillettes et grenailles · Croustillants de brick pomme-noix · Bouchées pain d'épices et airelles |
| Roquefort AOP | Tatins de poire · Étoile d'endives, noix caramélisées et grenade · Mini-cheesecakes figue sur spéculoos |
| Sainte-Maure de Touraine AOP | Bonshommes de neige · Médaillons en croûte de noisettes, miel et thym · Verrines betterave, mousse de chèvre, pomme verte |

## Ce que fait l'appli

- **Plateau** : écran d'ouverture et plateau animés, les 5 fromages (photo, profil, où le trouver au Super U), plan du plateau dans l'ordre de dégustation, accords vins d'Anjou, planning du 19 au 24 décembre.
- **Recettes** : 15 fiches avec illustration animée, quantités recalculées pour le nombre d'invités, coût par pièce, référence Super U de chaque ingrédient, étapes à cocher avec les ingrédients utilisés, repères visuels (« c'est prêt quand… »), minuteurs, erreurs à éviter, conservation, dressage.
- **Vidéos** : pour chaque recette, une vidéo animée (MP4, `videos/<recette>.mp4`, 1 à 1,5 min) qui montre les ingrédients et chaque étape, et deux vidéos de cuisiniers sur YouTube, vérifiées et citées (intégrées sur le site publié).
- **Mode pas à pas animé** : une scène animée par geste, avec les vraies formes de la recette, lecture automatique, balayage pour changer d'étape, voix française en option, écran maintenu allumé.
- **Courses** : vue **par rayon** (dans l'ordre du magasin, le frais et le fromage en dernier) ou **par bouchée** (ce qu'il faut pour chaque recette et son coût). Quantités additionnées et arrondies au conditionnement, produits Super U exacts quand la fiche Courses U existe (sinon, recherche sur Courses U), cases à cocher, budget estimé, copie de la liste.
- **Super U** : téléphone, lien vers la page officielle du magasin (horaires), et la gamme de fromages habituelle d'un Super U (66 fromages, filtres par famille, « du coin », remplaçants) ; chacun peut être ajouté aux courses.

L'état (invités, recettes choisies, cases cochées) est gardé dans le navigateur.

## Les vidéos animées

Elles sont rendues image par image à partir des mêmes données et dessins que l'appli (une page « studio » pilotée par Playwright, 24 images/s, puis `ffmpeg` en H.264). Pour les refaire après avoir changé une recette :

```sh
cd apps/plateau-givre && python3 -m http.server 8790 &
node tools/render.cjs comte-gougeres   # un ou plusieurs identifiants de recette
```

Le dossier `tools/` n'est pas publié sur le site.

## Limites

- Les prix sont des estimations : coursesu.com et magasins-u.com refusent les lectures automatiques, et Courses U n'affiche les prix qu'une fois le magasin choisi. Les références exactes viennent des fiches produits Courses U trouvées par recherche web. La présence de chaque produit dépend du magasin et de la saison.
- Les bouchées sont des illustrations dessinées en SVG (`illus.js`) ; les photos des fromages viennent de Wikimedia Commons (crédits dans l'onglet Plateau).

## Fichiers

`index.html`, `style.css`, `app.js` (interface), `data.js` (fromages, recettes, produits, catalogue, planning, vidéos), `illus.js` (illustrations, plateau, scènes animées), `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`, `img/` (photos des fromages), `videos/` (vidéos et affiches).
