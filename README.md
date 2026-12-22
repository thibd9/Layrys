# LAYRIS Studio

Application web d'une seule page pour préparer des cartes à collectionner (TCG) avant impression : choix de l'illustration, finitions d'impression simulées en temps réel (holo, dorure, vernis, relief), série de cartes, maquettes 3D, studio d'animation et fichiers pour l'imprimeur.

Tout tourne dans le navigateur, sans serveur. Le travail est enregistré sur l'appareil.

## Espaces de travail

Quatre espaces dans la barre latérale, sans ordre imposé. Les pages d'un espace sont des onglets en haut de la page ; l'app retient le dernier onglet ouvert.

**Carte**

- **Format** : cinq formats (TCG / Poker 63 × 88, Japonais 59 × 86, Bridge 56 × 87, Tarot 70 × 120, Carré 70 × 70), carton, laminage, tranche ; gabarit à l'échelle.
- **Illustration** : importer ou choisir l'image, la cadrer (centrage automatique sur le sujet), recto et verso côte à côte. « Image améliorée » renforce la netteté à l'écran et dans les fichiers d'impression, sans toucher au fichier d'origine.
- **Finitions** : poser une finition, choisir sa zone (masque), superposer plusieurs masques. Les reflets blancs d'une fenêtre (flous sur le laminage, nets sur les zones vernies) se coupent et se dosent dans « Lumière et reflets », sous la carte.
- **Cadre et texte** : option pour ajouter une bordure, un nom, des textes.

**Série** : la liste des cartes du jeu, à lire et modifier en place (nom, rareté, exemplaires à imprimer, état), avec en option le tirage en boosters et la planche d'imposition.

**Impression** : plans de découpe, contrôle avant impression, export.

**Présenter**

- **Maquettes** : booster, display, slab gradé (étiquette LAYRIS par défaut), cadre, classeur, en 3D.
- **Studio** : 26 mouvements de présentation (une carte, plusieurs cartes, deck, mouvement personnalisé par poses), choix des cartes sur scène, enchaînements, décors, quatre types de sol, 12 effets, export vidéo et image.

Et aussi :

- **Guide** : tutoriel complet à suivre en manipulant (7 chapitres, 29 gestes, de la carte vide aux fichiers pour l'imprimeur puis à la présentation), avec pause, reprise et accès direct à un chapitre ; repères d'une carte réussie.

## Lancer

Ouvrir `index.html` dans un navigateur récent (WebGL requis).

## Construire

Les sources sont dans `src/`. La page est assemblée par deux scripts Python, sans dépendance :

```bash
python3 tools/gen_body.py
```

```bash
python3 build.py
```

```bash
node tools/check.js
```

- `tools/gen_body.py` génère `src/body.html` (structure de la page, icônes).
- `build.py` assemble `src/head.html`, `src/body.html` et les modules JavaScript en `index.html` (autonome) et `page.html` (fragment).
- `tools/check.js` vérifie la syntaxe de l'ensemble et les identifiants utilisés.

## Tester

```bash
node tools/smoke.js
```

Ouvre `index.html` dans Chromium sans écran (Playwright requis) et vérifie les pages, les finitions, les exports, la réouverture d'une série enregistrée, et trois garde-fous sur le coût de l'ouverture : pas de gel de plus de 4 s, moins de 150 Mo de mémoire, aucun rendu quand l'app est au repos.

Le test contrôle aussi l'ergonomie sur un écran de 1290 × 800 : la carte garde la place, ses outils sont visibles sans défiler, aucun message ne recouvre un bouton. Il se lance en trois parties, `--part=card`, `--part=show` et `--part=guards` ; sans option, tout est vérifié.

Garde-fous de fluidité, mesurés en rendu logiciel (plusieurs fois plus lent qu'une carte graphique) : chaque page revient au repos puis ne dessine plus rien, aucune arrivée sur une page ne bloque plus de 1,2 s (4 s pour les maquettes), incliner la carte ne déclenche aucune tâche de plus de 150 ms, l'analyse d'une image avance par tranches de moins de 450 ms.

```bash
node tools/perf.js
```

Mesure page par page : délai avant de pouvoir agir, tâches longues, durée des images pendant le geste type, rendus par seconde au repos, mémoire. `node tools/perf.js <index.html> <nom>` mesure une autre version pour comparer ; `PERF_MODE=quality` ou `PERF_MODE=fluid` force le réglage Fluidité.

## Organisation des sources

| Fichier | Rôle |
| --- | --- |
| `shader.js`, `engine.js` | rendu WebGL de la carte (un petit programme compilé par type de calque), analyse de l'image, masques |
| `data.js`, `assets.js` | finitions, formats, illustrations d'exemple, dos officiel |
| `app.js`, `extras.js` | logique de l'application, calques, éditeur de zone, série |
| `mock3d.js`, `mock_ui.js`, `mockups.js` | scènes des maquettes, premier moteur 3D et interface |
| `mock3t.js` | moteur des maquettes, sur three.js : plastique transparent qui réfracte, métal poli, sachet métallisé, passe-partout biseauté, ombres portées, reflet dans le sol. Il dessine tous les produits ; le premier moteur (`mock3d.js`) reste le secours si three.js échoue, et un produit listé dans `MK1` (`mock_ui.js`) y retourne. Les dimensions des produits viennent des sources listées dans `SOURCES` (`data.js`) |
| `vendor/three.min.js` | three.js r149 (licence MIT, voir `vendor/THREE-LICENSE`), inclus tel quel dans la page |
| `studio.js` | scène d'animation et export vidéo |
| `create.js`, `help.js`, `stack.js`, `tour.js`, `gallery.js` | cadre et texte, aides, pile de calques, guide, bibliothèque |
| `home.js` | accueil (carte rendue en direct, les quatre espaces, cartes de la série) et barre latérale |
| `dielines.js`, `pdf.js`, `print.js` | plans de découpe et fichiers d'impression |

Les dossiers `src/v7`, `src/v10`, `src/v11` contiennent d'anciennes versions dont `gen_body.py` reprend encore des fragments.
