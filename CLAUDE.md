# Tarente — site web du studio

Ce projet est le **site web de Tarente** : une seule page, qui doit être **une expérience originale**, pas une vitrine de plus. Une tarente animée guide le visiteur sur un mur de nuit, lui fait découvrir les projets et les personnes du studio, avec une petite couche de jeu.

Trois contraintes passent avant tout le reste :

1. **Le contenu reste trivial à mettre à jour** : un fichier texte par projet et par personne, pas de code ni de mise en page à toucher. Ajouter un projet le fait apparaître tout seul dans l'expérience.
2. **Rien n'est caché derrière le jeu** : tout le contenu est accessible en un clic, au clavier, au lecteur d'écran, sans JavaScript, et bien référencé.
3. **Zéro entretien technique** : site statique, pas de serveur, pas de base de données, hébergement gratuit.

Réponds en français. Les mainteneurs sont deux associés, pas des développeurs web à plein temps : privilégie la solution la plus simple qui tient l'ambition, et explique tes choix en une phrase.

## La marque

Tout est dans `brand/` :

| Fichier | Contenu |
| --- | --- |
| `brand/charte.md` | La charte complète : positionnement, cinq principes, ton, logo, couleurs, typo, motif. **À lire avant de coder.** |
| `brand/tokens.css` | Les variables CSS de la charte (couleurs des deux thèmes, polices, espacements, rayons). À utiliser telles quelles, ne pas inventer d'autres couleurs. |
| `brand/tokens.json` | La source des tokens, pour référence. |
| `brand/logo/*.svg` | Logo (symbole, mot, lockup) et une empreinte, en `currentColor`. `tarente-mark.svg` est la base du personnage. |

En résumé : studio de création en association loi 1901 (musique, clips, logiciels, jeux vidéo), centré sur le ressenti. Thème **Nuit** par défaut, accent `--lime`. Titres en Unbounded, texte en DM Sans. Ton direct, chaleureux, joueur, tutoiement. **Pas de catégories de projets** : tous les projets vivent sur le même mur.

## Le concept : « Le Mur »

L'écran est **une façade de pierre la nuit**, éclairée par quelques lampes. C'est là que vivent les tarentes : elles attendent près des lumières pour attraper les papillons de nuit qui s'y cognent.

- **Chaque projet est une lampe** accrochée au mur. Sa lumière prend la couleur d'ambiance du projet (`lime`, `corail` ou `lagon`), et son intensité dit sa maturité : une veilleuse pour un Œuf, une lampe franche pour un projet Adulte, une lampe éteinte pour un projet en Sommeil.
- **La tarente du studio** (le personnage, dérivé du logo) se déplace sur le mur. Le visiteur la guide :
  - **clic ou tap** sur le mur → elle y va ;
  - **flèches du clavier** → elle grimpe dans la direction voulue ;
  - **Tab** → elle saute de lampe en lampe (navigation clavier native, voir Accessibilité).
- Quand elle arrive sous une lampe, **elle attrape le papillon** qui tourne autour, et la **fiche du projet s'ouvre** à côté de la lampe : numéro T40, titre, résumé, maturité, technos, équipe, liens, et le texte des coulisses.
- **Visite guidée** : toucher l'enseigne (un bouton « Laisse-toi guider », invisible, posé dessus) fait parcourir les projets par la tarente, un par un, comme un diaporama vivant. Un bouton « Passer », toujours visible, arrête tout.
- **Le mouvement doit être celui d'une vraie tarente** : petits sprints vifs, arrêts nets, immobilité totale entre deux déplacements, la tête qui pivote vers la prochaine lumière. Les pattes bougent en diagonale (patte avant gauche avec patte arrière droite). Pas de glissement mou.

- **L'enseigne** : en haut du mur, une enseigne néon porte le lockup en `--lime` et la signature. Elle s'allume en grésillant au chargement (une seule fois, et pas en mouvement réduit).

Le mur se **génère tout seul** à partir des fichiers de projets : les lampes sont placées par un algorithme déterministe (fonction du numéro T40), qui évite les chevauchements et s'adapte à la taille d'écran. Ajouter un projet ne demande jamais de placer quoi que ce soit à la main.

## La colonie : les personnes du studio

**La colonie** vit cachée sur le mur : chaque membre du studio y est une petite tarente, tapie dans l'ombre entre les lampes (placement déterministe, comme les lampes). On la découvre en y menant la tarente du studio : elle sort alors de l'ombre et son prénom apparaît. Au clavier et au lecteur d'écran, rien n'est caché : chaque personne reste un bouton focusable.

- Chaque personne a **sa tarente** : la même silhouette que le logo, dans la couleur qu'elle a choisie, avec un **motif de taches unique** (tubercules) généré à partir de son prénom. Rien à dessiner pour ajouter quelqu'un.
- Au clic ou au tap, la tarente du studio va la voir ; au focus (ou au survol une fois découverte) : sa tarente lève la tête, et une carte s'ouvre avec prénom, ce qu'elle aime faire (texte libre, pas de « poste »), une phrase à elle, ses liens, et **les lampes des projets auxquels elle a participé s'allument plus fort** sur le mur (principe 1 : on nomme les gens et on montre ce qu'ils ont fait ensemble).
- Une place libre (silhouette en pointillés) est toujours visible sur le mur, marquée « Et toi ? », qui mène à la section pour adhérer à l'association.

## La couche de jeu

Elle reste légère : elle donne envie d'explorer, mais ne bloque jamais l'accès au contenu.

- **Mémoire des visites** (pas de compteur affiché, pour l'immersion) : chaque projet ouvert compte. La progression est mémorisée dans le navigateur (`localStorage`), se voit à l'empreinte laissée au pied des lampes visitées, et un bouton discret du pied de page la remet à zéro.
- **Insectes guides (nudges)** : des insectes (papillons de nuit, moucherons) viennent voleter près de la tarente puis filent vers une zone encore inexplorée (lampe pas encore visitée, colonie, « Rejoins la colonie »). Ils donnent envie d'y aller sans jamais y forcer : la tarente ne les suit que si le visiteur la guide. Ils se raréfient quand tout a été vu, et disparaissent en mouvement réduit.
- **Trace** : la tarente laisse des empreintes (le motif de la charte) qui s'estompent derrière elle. Les lampes déjà visitées gardent une petite empreinte à leur pied.
- **Tout attrapé** : une petite récompense quand tous les projets ont été vus. La tarente fait une sortie, puis un message au ton de la marque invite à rejoindre la colonie.
- **Œuf de Pâques « T40 »** : taper « 40 » au clavier, ou toucher quatre fois de suite une lampe éteinte, déclenche une surprise courte autour du jeu de mots quarante / tarente. À toi de proposer quelque chose de drôle et de sobre.
- **Interdits** : pas de score compétitif, pas de chronomètre, pas de son automatique (un bouton son facultatif, coupé par défaut), pas de tutoriel bloquant, pas de texte d'aide sur le mur : on découvre en cliquant (l'aide reste lisible par les lecteurs d'écran, dans le libellé du mur).

## Accessibilité et repli (non négociable)

- **Le HTML de la page contient tout le contenu** sous forme de liste sémantique (projets et personnes), générée au build. Le mur est une couche visuelle par-dessus : sans JS, ou avec un lecteur d'écran, on obtient une page complète et lisible.
- **Immersion d'abord** : sur le mur, aucun bouton en haut. Le contenu reste à un clic : lien d'évitement « Aller aux projets » (premier élément au clavier), lien « Ou va droit aux projets » en bas du mur, et la liste complète (cartes, filtres par maturité et par techno, légende) juste en dessous. La vue liste seule (mur masqué) garde un en-tête avec « Voir le mur », et ce choix est mémorisé.
- **Navigation clavier** : chaque lampe est un vrai élément focusable (`<button>` ou lien) dans un ordre logique. Le focus déplace la tarente, et Entrée ouvre la fiche. Le focus reste visible avec `--focus-ring`.
- **`prefers-reduced-motion`** : la tarente se téléporte au lieu de courir, sans traces animées, et la vue liste est proposée par défaut.
- **Mobile** : le mur fonctionne au doigt (tap pour se déplacer, fiches en panneau du bas). Sur un très petit écran ou un appareil lent, la vue liste s'affiche d'office, avec un bouton « Voir le mur ».
- **Contrastes** de la charte respectés dans les fiches et les textes, y compris sur le mur.

## Stack retenue

- **[Astro](https://astro.build)** (dernière version stable), site 100 % statique, avec des *content collections* pour les projets, les personnes et les textes.
- **L'expérience du mur** : un seul module isolé (`src/mur/`), en **TypeScript natif + SVG**, animé avec `requestAnimationFrame`. Pas de moteur de jeu ni de framework lourd : la scène est petite, et chaque dépendance est une chose de plus à maintenir. Si tu estimes qu'une bibliothèque légère (par exemple pour le canvas) apporte un vrai gain, dis-le avant, avec son poids et ce qu'elle évite d'écrire.
- **La tarente** est construite à partir de `tarente-mark.svg`, découpée en parties (tête, corps et queue, quatre pattes), animée par code (cycle de marche procédural). Elle n'utilise pas de vidéo ni de sprite dessiné à la main.
- **Hébergement : GitHub Pages**, déployé par une GitHub Action à chaque `push` sur `main`. Le nom de domaine sera branché plus tard (`CNAME`) : prévoir la procédure dans le README.
- **Polices auto-hébergées** (par exemple via Fontsource), **aucun cookie, aucun traceur**.
- **Budget performance** : le JS du mur pèse moins de 60 Ko compressés, la page reste interactive en moins de 2 s sur un mobile moyen, Lighthouse ≥ 90 en performance et 100 en accessibilité.

## Un projet = un fichier

Chemin : `src/content/projets/<slug>.md`. Schéma validé avec Zod (erreur claire au build si un champ manque ou est mal écrit).

```markdown
---
titre: "Nuits blanches"
numero: "T40-001"            # numéro de catalogue Tarente, unique, format T40-XXX
maturite: "jeune"            # voir l'échelle ci-dessous
debut: 2026-03-01
mise_a_jour: 2026-11-15
resume: "Un EP de quatre titres composé entre minuit et quatre heures du matin. Ça s'entend."
technos: ["Ableton Live", "Blender", "Godot"]
equipe: ["camille", "theo"]       # identifiants des fichiers de src/content/equipe/
liens:
  - { label: "Écouter", url: "https://…" }
  - { label: "Code source", url: "https://…" }
image: "./nuits-blanches.jpg"     # facultatif, affichée dans la fiche
ambiance: "lagon"                 # facultatif : lime (défaut), corail ou lagon — couleur de la lampe
---

Texte libre facultatif : coulisses, intentions, crédits détaillés.
```

## Une personne = un fichier

Chemin : `src/content/equipe/<identifiant>.md`.

```markdown
---
prenom: "Camille"
aime: "Les synthés analogiques et les jeux où l'on se perd"   # ce qu'elle aime faire, texte libre
phrase: "Si ça ne me donne pas des frissons, je recommence."
couleur: "corail"                 # lime, corail ou lagon : la couleur de sa tarente
liens:
  - { label: "Instagram", url: "https://…" }
---
```

Fournis un modèle pour chaque type (`_modele.md`, ignoré au build), **cinq projets et trois personnes d'exemple clairement fictifs**, et un fichier `src/content/textes/intro.md` pour l'accroche du site.

## L'échelle de maturité

Six états nommés d'après la vie de la tarente. On affiche toujours le nom **et** sa signification en clair.

| Valeur | Nom | Signification | Sur le mur | En vue liste |
| --- | --- | --- | --- | --- |
| `oeuf` | Œuf | Idée, rien de montrable encore | Veilleuse faible | 1 empreinte sur 4 |
| `eclosion` | Éclosion | Prototype, maquette ou démo | Lumière douce | 2 sur 4 |
| `jeune` | Jeune | En développement actif, version partielle | Lumière franche | 3 sur 4 |
| `adulte` | Adulte | Sorti, publié, utilisable | Pleine lumière, plusieurs papillons | 4 sur 4 |
| `mue` | Mue | Sorti, en refonte ou nouvelle version | Lumière qui scintille doucement | 4 sur 4 + « Mue » |
| `sommeil` | Sommeil | En pause ou archivé | Lampe éteinte | Estompé |

Une légende de l'échelle est accessible depuis la liste ; sur le mur, chaque fiche affiche le nom de la maturité et sa signification.

## Le reste de la page

- **Le studio se vend** : Tarente est un studio de création et de design auquel on peut confier un projet (concevoir, développer, donner une voix et une image, promouvoir, accompagner). Ça se voit à trois endroits : « Studio de création » sur l'enseigne, un **interphone** sur le mur (« Studio Tarente — Un projet ? Sonne. ») qui mène à la section « Travailler avec nous », et cette section sous l'accroche, éditable dans `src/content/textes/studio.md`.

- **Pas de menu sur le mur** : tout passe par le décor. L'enseigne porte seulement le lockup, « Studio de création » et la signature ; la toucher lance la visite guidée. La lune bascule le thème Nuit/Jour (en Jour, elle devient soleil, le mur est une façade au soleil et la tarente fait la sieste). « Passer la visite » n'apparaît que pendant la visite.
- **Rejoins la colonie** : appel à créer avec nous ou à adhérer, avec un lien courriel (pas de formulaire à héberger).
- **Pied de page** : « Tarente — association loi 1901 », numéro RNA (constante à compléter), liens réseaux, « Site sans cookie ».
- Métadonnées de partage (Open Graph) avec une image du mur, et favicon tiré de `tarente-mark.svg`.

## Pour plus tard : quand le mur sera plein

Ce n'est pas à faire tout de suite : on le lance quand les projets ne tiennent plus confortablement sur un écran (vers 12 à 15 lampes).

- **Un mur plus grand que l'écran, avec une caméra** : le mur s'étend (en largeur et en hauteur) et la vue suit la tarente. C'est le mur qui défile, la tarente reste à peu près au centre. La caméra suit avec un léger retard et s'arrête net en même temps qu'elle. En mouvement réduit, elle saute d'un coup.
- **Des panneaux de direction** façon plaques de rue, posés aux carrefours du mur (« ↑ Rue des Jeux », « Impasse des Clips → »). Ils renvoient vers des **quartiers** et, au clic, la tarente y court.
- **Ce que ça change dans la charte** : aujourd'hui la règle est « pas de catégories de projets ». Les quartiers en seraient une forme douce, à valider avec la charte (`brand/charte.md`, section positionnement). Il faudrait alors :
  - un champ facultatif `quartier` dans les fichiers de projet, avec une liste de quartiers éditable dans un fichier texte ;
  - un placement des lampes qui regroupe chaque quartier, toujours déterministe ;
  - un filtre par quartier dans la vue liste.
- **Ce qui ne bouge pas** : la vue liste reste complète et la navigation au clavier saute de lampe en lampe. La caméra suit simplement le focus.

## Façon de travailler

Procède par étapes. **Montre-moi chaque étape en local (`npm run dev`) avant de passer à la suivante.**

1. **Socle** : lire la charte, initialiser Astro, collections et schémas, données d'exemple, **vue liste complète et accessible**. Cette étape suffit à elle seule pour mettre le site en ligne.
2. **Déploiement** : GitHub Action vers GitHub Pages, et les instructions pas à pas pour moi.
3. **La tarente seule** : le personnage animé sur un fond uni, qui suit le clic avec la démarche « sprint et arrêt net ». C'est l'étape la plus importante : on itère sur le mouvement jusqu'à ce qu'il soit juste.
4. **Le mur** : façade, lampes générées depuis les projets, fiches, navigation clavier, visite guidée.
5. **La colonie** : tarentes des personnes, cartes, lien avec les projets.
6. **Le jeu** : papillons, carnet, traces, récompense finale, œuf de Pâques T40.
7. **Finitions** : mobile, mouvement réduit, performances, thème Jour, `README.md`.

Le `README.md`, court et en français pour un non-développeur, contient quatre recettes :

- ajouter un projet depuis GitHub dans le navigateur ;
- changer la maturité d'un projet ;
- ajouter une personne ;
- brancher un nom de domaine.

Ne jamais ajouter de dépendance sans dire pourquoi. Garder le code du mur commenté et découpé en petits fichiers (`tarente.ts`, `mur.ts`, `lampes.ts`, `colonie.ts`, `jeu.ts`), avec les réglages de mouvement et de jeu (vitesses, délais, nombre de papillons) regroupés en constantes en haut d'un fichier `reglages.ts`.
