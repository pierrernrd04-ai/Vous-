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
- **Montre connectée (REDMI Watch 6)**, onglet Montre :
  - *Notifications* : l'iPhone affiche les notifications de FORGE et Mi Fitness les relaie à la montre (test en un geste, annonce de chaque série pendant la séance, bilan de fin).
  - *Rappels* : 11 rappels réglables (séance du jour avec le programme du jour du défi, vacuum, repas, eau, marche, bilan, coucher, pesée, cadran du jour). Deux modes : push à l'heure pile même app fermée (serveur ci-dessous) ou fichier calendrier `.ics` de 21 jours avec alertes, sans serveur.
  - *Studio de cadrans* : 10 widgets (jour du défi, anneaux, séance, calendrier 21 j, nutrition, pas, mannequin, progrès, rappels, motivation), 6 modèles, 5 couleurs, 3 fonds, zone de l'heure en haut ou en bas. Image exportée en 432 × 514 px (définition exacte de l'écran) pour le cadran « Personnalisé » de Mi Fitness.

## Pourquoi pas une app installée sur la montre

La REDMI Watch 6 tourne sous HyperOS 3 (Xiaomi Vela). D'après la documentation Xiaomi Vela, l'installation d'un `.rpk` tiers passe par un menu de Mi Fitness fourni aux partenaires, le débogage sur appareil n'est ouvert qu'à certains partenaires, et la communication montre ↔ téléphone exige une app téléphone signée avec le même certificat (outillage Android). FORGE utilise donc les deux canaux ouverts à tous : les notifications relayées par Mi Fitness et le cadran photo personnalisé.

## Service de rappels (Netlify Functions)

```
server/functions/api.mjs     /api/vapid, /api/status, /api/subscribe, /api/unsubscribe, /api/test, /api/ics
server/functions/remind.mjs  planifiée chaque minute : envoie les rappels dus (fenêtre depuis le dernier passage, 30 min max)
server/lib/store.mjs         Netlify Blobs + Web Push (clés VAPID générées et gardées côté serveur)
js/reminders.js              règles partagées app/serveur : créneaux, fuseau horaire et heure d'été, validation, .ics
```

```sh
cd apps/forge && npm ci && npm test   # 14 tests (règles, fuseau, .ics, API, envoi planifié, abonnements expirés)
```

Déploiement : site Netlify avec `apps/forge` comme répertoire de base (`netlify.toml` fourni : build `npm run build` vers `dist/`, fonctions dans `server/functions`). L'app appelle `https://forge-coach-21j.netlify.app/api` ; sans serveur, elle bascule sur le calendrier.

## Fichiers

```
index.html, manifest.webmanifest, sw.js, netlify.toml
css/app.css
js/exercises.js   base des exercices (textes, muscles, MET)
js/foods.js       aliments pour 100 g et repères ANSES
js/program.js     formats de séries, programme 21 jours, conseils, encouragements
js/anim.js        moteur d'animation du mannequin (SVG, cinématique inverse)
js/bodymap.js     carte musculaire face/dos
js/reminders.js   rappels (partagé avec le serveur)
js/watch.js       montre : studio de cadrans 432 × 514, notifications
js/app.js         état, calculs, pages, lecteur de séance
server/           service de rappels push (Netlify Functions)
icons/
```

Les chiffres sont des estimations (Mifflin-St Jeor, MET, valeurs CIQUAL/USDA) et ne remplacent pas un avis médical.
