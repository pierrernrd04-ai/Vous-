# Retouche physique

Retouche automatique d'une photo (visage et/ou torse nu) :

- **visage** : contour des joues et de la mâchoire affiné
- **joues** : ombre sous les pommettes (joues creusées) et mâchoire plus nette
- **epaules** : deltoïdes un peu élargis, ce qui donne un dos plus carré et en V
- **taille** : taille et poignées d'amour resserrées
- **abdos** : relief des abdos, des pecs et du dos accentué, flancs ombrés

Tout est automatique : on détecte 478 points sur le visage, 33 points et la silhouette sur le corps.
Les déformations sont douces et l'ombre/lumière part de l'éclairage réel de la photo.

```bash
pip install opencv-python-headless mediapipe numpy   # + apt-get install libegl1 libgles2 sous Linux
python3 retouche/retouche.py photo.jpg                # -> photo_retouche.jpg + photo_avant_apres.jpg
python3 retouche/retouche.py photo.jpg --force 1.5    # plus marqué (0 = rien, 1 = naturel, 2 = fort)
python3 retouche/retouche.py photo.jpg --abdos 1.8 --taille 0.7 --debug
```

### Photo de référence (visage)

```bash
python3 retouche/retouche.py photo.jpg --reference ma_meilleure_photo.jpg --ref-personne gauche
```

Avec une référence, plus aucun affinage générique : le visage est seulement rapproché de celui de la référence
(largeurs des pommettes au menton, puis modelage ombre/lumière des joues et de la mâchoire).
La forme du visage et le modelage de la photo de référence sont mémorisés
dans `retouche/profils/` (non versionné), puis réutilisés automatiquement sur les photos suivantes
(`--sans-reference` pour s'en passer). S'il y a plusieurs personnes : `--personne gauche|droite`.

Les modèles sont téléchargés automatiquement dans `retouche/models/`. Ce dossier n'est pas versionné.
La sortie est enregistrée sans métadonnées EXIF.
