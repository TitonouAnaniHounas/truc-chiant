# Édition privée — Hadja

Site statique « magazine privé », déployé automatiquement sur GitHub Pages à chaque `git push`.

## 1. Ajouter tes photos et ta musique
- **Photos** (déjà dans le dossier : 19) : pour en ajouter, copie-les dans le dossier `photos/` **sans les renommer**.
  Elles sont triées par ordre alphabétique (les numéros sont dans l'ordre naturel : IMG_2 avant IMG_10).
  - la **1re** = photo de couverture (affichée en noir et blanc). Pour en choisir une autre : `cover.index` dans `content.js` (0 = la 1re, 1 = la 2e…).
  - les autres = section « Fragments ».
  - Les fichiers HEIC (iPhone) ne sont pas lus : exporte-les en JPG.
- **Musique** (optionnel) : ajoute uniquement des fichiers audio que tu as le droit de publier dans `audio/`, puis décris-les dans `playlist.tracks` de `content.js`
  (le `src` doit être le nom exact du fichier). Sans mp3, la section et les boutons de son disparaissent.

## 2. Écrire les textes
Tout est dans **`content.js`** :
- une valeur vide `""` ou entre crochets `"[...]"` n'est pas affichée ;
- `*mot*` met un mot en italique ;
- légendes des photos : `fragments.captions` (une phrase très courte par photo, dans l'ordre) ;
- section « Index » : remplace les 5 lignes entre crochets par 5 observations vraies sur Hadja, elles apparaîtront.

Couleurs : variables en haut de `css/style.css`.

## 3. Publier avec GitHub Actions
1. Crée un dépôt GitHub et envoie-y tout le contenu de ce dossier (branche `main`).
2. Sur GitHub : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
3. Chaque push sur `main` lance le workflow `.github/workflows/deploy.yml` (onglet **Actions**).
4. Le lien est affiché à la fin du déploiement : `https://TON-PSEUDO.github.io/NOM-DU-DEPOT/`.

## Tester sur ton ordinateur (optionnel)
```
npm install
npm run preview
```
Site privé : `noindex`, `robots.txt` et en-têtes sont en place (il reste accessible à qui a le lien).
