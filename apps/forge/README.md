# FORGE · Coach poids du corps

Application web installable (PWA), sans dépendance ni compilation : pompes, dos en V, abdos dessinés, pas et nutrition, avec un défi de 21 jours en 20 séries de 3 minutes.

## Lancer

```sh
cd apps/forge && python3 -m http.server 8777
# puis http://localhost:8777
```

Sur iPhone : ouvrir le lien dans Safari, **Partager**, puis **Sur l'écran d'accueil**. L'app s'ouvre en plein écran et fonctionne hors ligne. Les données restent sur le téléphone (bouton Exporter dans le profil pour les sauvegarder).

## Contenu

- **80 exercices animés** (28 variantes de pompes) : pectoraux, épaules, dos en V, bras, abdos bas, obliques, abdos haut, gainage, brûle-graisse, échauffement. Chaque fiche : mannequin animé dont les muscles qui travaillent s'allument, exécution pas à pas, respiration, erreurs à éviter, conseil du coach, variantes plus faciles et plus dures, carte musculaire face/dos, ralenti et recherche de démos vidéo.
- **Calories pour 3 minutes à intensité modérée** : MET (Compendium of Physical Activities) × poids × 3 min.
- **Défi 21 jours V-Taper & abdos** : 3 phases (fondation, intensification, sculpture), alternance pousser / dos / brûle-graisse, 2 jours de récupération active, test de pompes au jour 1 et au jour 21. Séance perso composable.
- **Lecteur de séance** : chrono par intervalles, repos entre séries réglable, coach vocal en français, bips 3-2-1, encouragements, écran maintenu allumé, reprise d'une séance interrompue, bilan avec carte des muscles travaillés.
- **Pas heure par heure** à 6,5 km/h : distance (foulée selon la taille), temps de marche, calories, muscles sollicités, historique 7 jours.
- **Nutrition** : 41 aliments (skyr, belVita chocolat noisette, jambon U à la tranche de 30-40 g, œufs, carottes, roquette, aubergine, brocoli, sauce soja salée…), portions, aliments personnalisés, macros, sel, 19 micronutriments en % des repères ANSES, hydratation, bilan énergétique.
- **Progrès** : pesées, masse grasse (méthode US Navy), indice d'Adonis (épaules ÷ taille), badges.

## Fichiers

```
index.html, manifest.webmanifest, sw.js, netlify.toml
css/app.css
js/exercises.js   base des exercices (textes, muscles, MET)
js/foods.js       aliments pour 100 g et repères ANSES
js/program.js     formats de séries, programme 21 jours, conseils, encouragements
js/anim.js        moteur d'animation du mannequin (SVG, cinématique inverse)
js/bodymap.js     carte musculaire face/dos
js/app.js         état, calculs, pages, lecteur de séance
icons/
```

Les chiffres sont des estimations (Mifflin-St Jeor, MET, valeurs CIQUAL/USDA) et ne remplacent pas un avis médical.
