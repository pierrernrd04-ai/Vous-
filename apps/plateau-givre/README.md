# Plateau Givré

Le plateau de fromages du réveillon, revisité : 5 fromages de caractère, 3 bouchées de Noël pour chacun (15 recettes), une liste de courses pour le Super U de Saint-Georges-sur-Loire et des recettes animées pas à pas.

Application web installable (PWA), sans dépendance ni build.

## Lancer

```sh
cd apps/plateau-givre && python3 -m http.server 8790
# puis http://localhost:8790
```

Sur iPhone : ouvrir dans Safari, Partager, puis « Sur l'écran d'accueil ». Une fois ouverte, l'appli marche hors ligne (pratique au fond du magasin).

## Les fromages et les bouchées

| Fromage | Bouchées |
|---|---|
| Comté AOP 18 mois | Étoiles sablées comté-noisettes · Couronne de gougères, cœur coulant · Coupelles croustillantes, chantilly de comté et poire au vin chaud |
| Brie de Meaux truffé | Papillotes feuilletées brie truffé et noix · Truffes en trompe-l'œil · Cappuccino de champignons, écume de brie truffé |
| Mont d'Or AOP | Mont d'Or rôti au centre du plateau, mouillettes et grenailles · Croustillants de brick pomme-noix · Bouchées pain d'épices et airelles |
| Roquefort AOP | Tatins de poire · Étoile d'endives, noix caramélisées et grenade · Mini-cheesecakes figue sur spéculoos |
| Sainte-Maure de Touraine AOP | Bonshommes de neige · Médaillons en croûte de noisettes, miel et thym · Verrines betterave, mousse de chèvre, pomme verte |

## Ce que fait l'appli

- **Plateau** : les 5 fromages (photo, profil, où le trouver), plan du plateau dans l'ordre de dégustation, accords vins d'Anjou, planning du 19 au 24 décembre.
- **Recettes** : 15 fiches avec illustration animée, quantités recalculées pour le nombre d'invités, étapes à cocher, minuteurs, conseil du fromager, et un **mode pas à pas animé** (une animation par geste, lecture automatique, voix française en option, écran maintenu allumé). Le bouton « Vidéos de la technique » ouvre une recherche YouTube sur le geste.
- **Courses** : tous les ingrédients des recettes choisies, additionnés et arrondis au conditionnement du magasin, rangés dans l'ordre des rayons (le frais et le fromage en dernier), avec cases à cocher, budget estimé et copie de la liste.
- **Super U** : adresse et téléphone du magasin, et la gamme de fromages habituelle d'un Super U (63 fromages, filtres par famille, « du coin », remplaçants) ; chacun peut être ajouté aux courses.

L'état (invités, recettes choisies, cases cochées) est gardé dans le navigateur.

## Limites

- Les prix sont des estimations : coursesu.com n'affiche les prix qu'une fois le magasin choisi, et ne se laisse pas lire par un robot. La présence de chaque fromage dépend du magasin et de la saison.
- Les bouchées sont des illustrations dessinées en SVG (`illus.js`) ; les photos des fromages viennent de Wikimedia Commons (crédits dans l'onglet Plateau).

## Fichiers

`index.html`, `style.css`, `app.js` (interface), `data.js` (fromages, recettes, produits, catalogue, planning), `illus.js` (illustrations et animations), `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`, `img/` (photos des fromages).
