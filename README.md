# Tarente — le site

Le site du studio tient sur une seule page : un mur la nuit, des lampes (les projets) et des tarentes (nous).
Tout le contenu vient de petits fichiers texte rangés dans `src/content/`. On ne touche jamais au code pour le mettre à jour.

**Chaque modification enregistrée sur la branche `main` met le site en ligne toute seule, en 1 à 2 minutes.**
Pour suivre une mise en ligne, ouvre l'onglet **Actions** du dépôt.
- Pastille verte : c'est en ligne.
- Pastille rouge : clique dessus. Le message d'erreur dit quel fichier et quel champ corriger (par exemple « maturite : doit valoir l'une de ces valeurs : oeuf, eclosion… »). Le site en ligne n'a pas bougé entre-temps.

---

## Recette 1 — Ajouter un projet (depuis GitHub, dans le navigateur)

1. Sur la page du dépôt, ouvre le dossier `src/content/projets/`.
2. Ouvre `_modele.md` et copie tout son contenu (icône « Copy raw file » en haut à droite).
3. Reviens dans le dossier, puis clique **Add file → Create new file**.
4. Nomme le fichier avec le nom du projet, en minuscules, avec des tirets et sans accent : `mon-projet.md`.
5. Colle le modèle et remplis les champs entre guillemets. Les lignes qui commencent par `#` sont des notes, tu peux les laisser.
   - `numero` : le numéro de catalogue, unique, au format `T40-012`.
   - `equipe` : les noms des fichiers des personnes, sans `.md`, par exemple `["camille", "theo"]`.
   - `ambiance` : la couleur de la lampe, `lime`, `corail` ou `lagon`.
6. Clique **Commit changes…**, puis encore **Commit changes**.

C'est tout. La lampe apparaît d'elle-même sur le mur, à une place calculée à partir de son numéro, et la carte apparaît dans la liste.

**Ajouter une image** : dans le même dossier, **Add file → Upload files**, puis dépose l'image. Dans le fichier du projet, retire le `#` devant `image:` et `image_alt:`. Écris le nom de l'image (`"./mon-image.jpg"`) et une phrase qui décrit ce qu'on y voit, pour les personnes qui ne la voient pas.

## Recette 2 — Changer la maturité d'un projet

1. Ouvre le fichier du projet dans `src/content/projets/`, puis clique sur le crayon (**Edit this file**).
2. Change la ligne `maturite:` avec l'une de ces valeurs :

   | Valeur | Nom | Ça veut dire | Sur le mur |
   | --- | --- | --- | --- |
   | `oeuf` | Œuf | Idée, rien de montrable encore | Veilleuse faible |
   | `eclosion` | Éclosion | Prototype, maquette ou démo | Lumière douce |
   | `jeune` | Jeune | En développement actif | Lumière franche |
   | `adulte` | Adulte | Sorti, publié, utilisable | Pleine lumière, plusieurs papillons |
   | `mue` | Mue | Sorti, en refonte | Lumière qui scintille |
   | `sommeil` | Sommeil | En pause ou archivé | Lampe éteinte |

3. Mets aussi à jour `mise_a_jour:` avec la date du jour (`2027-03-14`), pour que le projet remonte dans la liste.
4. **Commit changes**.

## Recette 3 — Ajouter une personne

1. Ouvre le dossier `src/content/equipe/` et copie le contenu de `_modele.md`.
2. **Add file → Create new file**, et nomme le fichier avec le prénom en minuscules, sans accent ni espace : `zoe.md`. Ce nom sert d'identifiant dans les projets.
3. Colle le modèle, puis remplis :
   - le prénom ;
   - ce que tu aimes faire ;
   - une phrase à toi ;
   - ta couleur : `lime`, `corail` ou `lagon` ;
   - tes liens.
4. **Commit changes**.

Ta tarente se cache toute seule quelque part sur le mur. Son motif de taches est tiré de ton prénom : personne d'autre n'a le même. Pour la relier à tes projets, ajoute ton identifiant dans la ligne `equipe:` de chacun d'eux (recette 2, même geste).

## Recette 4 — Brancher un nom de domaine

À faire une seule fois, quand le nom de domaine est acheté (chez OVH, Gandi, etc.).

1. **Chez le vendeur du nom de domaine**, dans la zone DNS, ajoute :
   - pour `tarente.fr` (sans www), quatre enregistrements **A** :
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153` et `185.199.111.153` ;
   - pour `www.tarente.fr`, un enregistrement **CNAME** vers `aizo-groove.github.io.`
2. **Sur GitHub**, dans **Settings → Pages → Custom domain**, écris `tarente.fr` puis clique **Save**. GitHub vérifie le DNS, ce qui peut prendre de quelques minutes à quelques heures.
3. Quand la vérification est verte, coche **Enforce HTTPS**.
4. Relance une mise en ligne : onglet **Actions → Mise en ligne → Run workflow**. Le site lit sa nouvelle adresse tout seul, il n'y a aucun fichier à modifier. Avec ce mode de déploiement, GitHub n'a pas besoin de fichier `CNAME`.

---

## Les autres réglages

- **Adresse courriel, numéro RNA, liens des réseaux** : dans `src/config.ts`, entre les guillemets. Ce sont encore des valeurs d'exemple : à compléter avant d'annoncer le site.
- **Accroche du site** (« Tarente, studio de création », juste sous le mur) : `src/content/textes/intro.md`.
- **Ce que le studio propose** (« Travailler avec nous ») : `src/content/textes/studio.md`. Une offre = un titre + un texte ; ajoute, retire ou réécris librement. Le texte sous les offres et le libellé du bouton de contact sont dans le même fichier.
- **Image de partage** (l'aperçu sur les réseaux) : `public/partage.jpg`, 1200 × 630 pixels. C'est une capture du mur : refais-la quand les vrais projets seront en place, puis remplace le fichier.
- **Le comportement de la tarente et du jeu** (vitesses, nombre de papillons, délais) : `src/mur/reglages.ts`. Chaque réglage est expliqué en une ligne.
- **Les projets d'exemple** (numéros T40-9xx) et les trois personnes d'exemple sont fictifs : supprime-les quand les vrais arrivent (sur GitHub : le fichier → **⋯ → Delete file**).

## Voir le site sur ton ordinateur (facultatif)

```sh
nvm use          # passe sur la bonne version de Node (une fois par terminal)
npm install      # la première fois seulement
npm run dev      # puis ouvre http://localhost:4321
```

## Comment c'est fait (en bref)

- [Astro](https://astro.build) fabrique une page HTML statique à partir des fichiers de `src/content/`. Il n'y a ni serveur ni base de données.
- La page contient tout le contenu en liste : sans JavaScript ou avec un lecteur d'écran, on a tout.
- Le mur est une couche par-dessus, codée en TypeScript dans `src/mur/`. Il pèse environ 11 Ko compressés.
- Polices hébergées avec le site, aucun cookie, aucun traceur.
- Hébergement gratuit sur GitHub Pages (fichier `.github/workflows/deploy.yml`).
