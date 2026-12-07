# Hadja Wrapped

Une surprise d’anniversaire en format stories, préparée pour Hadja. Site statique React + Vite, pensé pour le mobile.

## Lancer le site

```bash
npm install
npm run dev
```

Pour produire les fichiers statiques :

```bash
npm run build
npm run preview
```

## Personnaliser le contenu

Tous les textes, statistiques, vœux, questions, compliments, lettre et options de la carte à gratter sont dans `src/data.js`. `heroIndex` choisit l’image de titre par ordre alphabétique (index `0` par défaut) ; `captions` permet d’ajouter une légende selon l’index et peut rester vide.

Dépose les photos dans `src/assets/photos/` sans les renommer. Elles sont chargées automatiquement, triées par nom de fichier et réparties entre la photo de titre, la galerie et le jeu. Avec moins de six images réservées au jeu, les photos de la galerie complètent automatiquement les paires. Les photos présentes actuellement dans `photos/` ont déjà été copiées dans `src/assets/photos/` en conservant leurs noms.

La musique est facultative : dépose un fichier légalement obtenu nommé `music.mp3` dans `public/`. La lecture ne démarre qu’après le bouton d’ouverture et le site fonctionne sans ce fichier.

## Déploiement GitHub Pages

Le workflow `.github/workflows/deploy.yml` compile le site et le publie sur GitHub Pages à chaque push sur `main`. Pour l’activer :

1. Crée un dépôt GitHub public, puis pousse ce projet sur sa branche `main`.
2. Dans **Settings → Pages**, choisis **GitHub Actions** comme source de déploiement.
3. Attends le workflow **Déployer le site** dans l’onglet **Actions**. L’URL s’affiche dans l’environnement `github-pages` et dans **Settings → Pages**.

Chaque dépôt possède un chemin de base configuré automatiquement par le workflow, afin que les images et ressources soient chargées correctement sous GitHub Pages.
