# Tarente — le site

Le site du studio : une seule page, construite à partir des fichiers de `src/content/`.
Chaque modification envoyée sur la branche `main` met le site en ligne toute seule, en 1 à 2 minutes.

> Les recettes (ajouter un projet, changer sa maturité, ajouter une personne, brancher un nom de domaine) seront détaillées ici à la fin du chantier.

## Voir le site sur ton ordinateur

```sh
nvm use          # passe sur la bonne version de Node (une fois par terminal)
npm install      # la première fois seulement
npm run dev      # puis ouvre http://localhost:4321
```

## Mise en ligne

Elle est faite par GitHub (fichier `.github/workflows/deploy.yml`). Pour suivre une mise en ligne : onglet **Actions** du dépôt. Pastille verte, c'est en ligne. Pastille rouge : clique dessus, le message d'erreur dit quel fichier corriger.

Réglage à faire une seule fois : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
