# Pour Hadja

Une expérience d’anniversaire en six séquences, pensée pour le téléphone. Site statique React + Vite, avec Framer Motion et canvas-confetti.

## Lancer le projet

```bash
npm install
npm run dev
```

Pour générer et prévisualiser la version de production :

```bash
npm run build
npm run preview
```

## Photos et musique

- Dépose les photos sans les renommer dans `src/assets/photos/`. Les extensions JPG, JPEG, PNG et WebP (majuscules ou minuscules) sont prises en charge. Elles sont triées par nom de fichier.
- L’index `heroIndex` dans `src/data.js` choisit la photo de couverture. Les autres images des index 1 à 12 composent la galerie. À partir de l’index 13, elles forment le diaporama final. S’il n’y en a pas, celui-ci reprend les images de la galerie.
- `captions` dans `src/data.js` accepte une légende par index ; laisse le tableau vide si tu préfères les légendes automatiques.
- La musique est facultative : place un fichier nommé `music.mp3` dans `public/`. Elle ne commence qu’après le clic sur « Ouvrir ». Si le fichier n’est pas présent, le site reste utilisable.

## Personnaliser les textes

Les textes, statistiques, vœux, date, signature, options de navigation, `heroIndex` et légendes se trouvent dans `src/data.js`.

## Déploiement GitHub Pages

Le workflow `.github/workflows/deploy.yml` construit et publie le site à chaque push sur `main`. Pour un dépôt de projet GitHub Pages, Vite reçoit automatiquement la base `/<nom-du-dépôt>/` via la variable `SITE_BASE_PATH`.

1. Envoie les fichiers sur la branche `main` de ton dépôt.
2. Dans **Settings → Pages**, sélectionne **GitHub Actions** comme source.
3. Dans l’onglet **Actions**, vérifie la fin du workflow **Déployer le site**. L’adresse publiée apparaît également dans **Settings → Pages**.

Le site peut aussi être déployé sur Netlify ou Vercel : connecte le dépôt, utilise `npm run build` comme commande de build, et `dist` comme dossier de publication. Pour GitHub Pages, conserve le workflow fourni pour obtenir automatiquement la bonne base d’URL.
