# LAYRIS Studio

Application web d'une seule page pour préparer des cartes à collectionner (TCG) avant impression : choix de l'illustration, finitions d'impression simulées en temps réel (holo, dorure, vernis, relief), série de cartes, maquettes 3D, studio d'animation et fichiers pour l'imprimeur.

Tout tourne dans le navigateur, sans serveur. Le travail est enregistré sur l'appareil.

## Espaces de travail

La barre latérale montre toutes les pages, rangées par groupe (Carte, Jeu, Présentation), sans ordre imposé : on voit où l'on est et tout est à un clic. Elle porte le nom LAYRIS à toutes les tailles, avec le nom de chaque page à partir de 1060 px de large. Sur téléphone, les quatre espaces sont en bas de l'écran et leurs pages en onglets.

**Carte**

- **Format** : cinq formats (TCG / Poker 63 × 88, Japonais 59 × 86, Bridge 56 × 87, Tarot 70 × 120, Carré 70 × 70), carton, laminage, tranche ; gabarit à l'échelle.
- **Illustration** : importer ou choisir l'image, la cadrer (centrage automatique sur le sujet), recto et verso côte à côte. « Image améliorée » renforce la netteté à l'écran et dans les fichiers d'impression, sans toucher au fichier d'origine.
- **Finitions** : poser une finition, choisir sa zone (masque), superposer plusieurs masques. Le panneau montre une chose à la fois : Finition, Zone, Réglages, Calques, Fiche. Les reflets blancs d'une carte brillante sont absents au départ ; une case sous la carte les affiche ou les enlève (touche G). « Lumière et reflets » en règle la forme (bandes, fenêtre, néon, softbox, store, anneau), l'endroit (toute la carte, derrière le personnage, sur la finition seulement), l'intensité, la largeur, la netteté, l'inclinaison, la position et le mouvement. Ils sont enregistrés avec le projet et repris dans la vidéo, jamais dans les fichiers d'impression. Partout, un clic sur le chiffre d'un curseur permet de taper la valeur, un double-clic sur son nom rend la valeur d'origine.
- **Cadre et texte** : option pour ajouter une bordure, un nom, des textes.

**Série** : la liste des cartes du jeu, à lire et modifier en place (nom, rareté, exemplaires à imprimer, état), avec en option le tirage en boosters et la planche d'imposition.

**Impression** : plans de découpe, contrôle avant impression, export.

**Présenter**

- **Maquettes** : booster, display de 12, 24 ou 36 boosters, slab gradé, toploader, boîtiers à aimant ou à vis, blocs et vitrines en plexiglas, cadre, classeur, en 3D et aux cotes réelles (celles des displays, posés à plat avec leurs boosters couchés en piles, sont estimées à partir de la taille des boosters). Neuf matières au choix (comme en vrai, plexiglas, verre, plastique injecté, givré, fumé, teinté, fluo, irisé), vue éclatée, neuf ambiances de lumière, flou d'arrière-plan, photo haute définition. L'étiquette de gradation LAYRIS porte un vrai code-barres et un vrai QR code, et s'exporte en PDF à la taille réelle pour l'imprimer.
- **Studio** : 110 mouvements de présentation (une carte, chocs et rebonds, trois cartes, plusieurs cartes, deck) et un mouvement personnalisé par poses, dans la même scène 3D que les maquettes. Chacun se règle : rythme, sens, cadence, répétitions, pause, ampleur, tours en plus, hauteur, orientation, balancement, écart et décalage entre les cartes, ouverture des éventails, précision des piles, souplesse, courbure. Choix des cartes sur scène, enchaînements, focale et mouvement de caméra, composition, 19 fonds, huit sols, lumière réglable (direction, hauteur, chaleur, deux lumières de couleur), 31 effets dont un titre libre, presque tous avec leurs propres réglages (quantité, taille, vitesse, couleurs, moment) et tous calés sur le mouvement (poussière, onde, étincelles et secousse partent au moment exact d'un choc), teintes d'image, fondus de début et de fin, ambiances toutes faites ou enregistrées, image PNG et vidéo calculée image par image à 24, 30 ou 60 images par seconde (MP4 si le navigateur sait l'encoder, WebM sinon).

Et aussi :

- **Tutoriel** : tutoriel complet à suivre en manipulant (7 chapitres, 29 gestes, de la carte vide aux fichiers pour l'imprimeur puis à la présentation), avec pause, reprise et accès direct à un chapitre ; repères d'une carte réussie.
- **Annuler et rétablir** sur toutes les pages : carte, série, impression, maquettes et Studio, chacune avec son propre historique.
- Un booster contient toujours 12 cartes.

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
- `build.py` assemble `src/head.html`, `src/body.html` et les modules JavaScript sous deux formes :
  - `index.html` : un seul fichier, images comprises, à ouvrir d'un double-clic ;
  - `site/` : la même application en plusieurs fichiers (page, style, moteur, interface, images), à mettre en ligne. Elle a besoin d'un serveur : `python3 -m http.server -d site 8000`, puis `http://localhost:8000`.
- `tools/scope.js` vérifie que les modules du moteur, séparés dans `site/`, ne dépendent que d'eux-mêmes et des fonctions déclarées dans `build.py`.
- `tools/check.js` vérifie la syntaxe de l'ensemble et les identifiants utilisés.

## Tester

```bash
node tools/smoke.js
```

Ouvre `index.html` dans Chromium sans écran (Playwright requis) et vérifie les pages, les finitions, les exports, la réouverture d'une série enregistrée, et trois garde-fous sur le coût de l'ouverture : pas de gel de plus de 4 s, moins de 150 Mo de mémoire, aucun rendu quand l'app est au repos.

Le test contrôle aussi l'ergonomie sur un écran de 1290 × 800 : la carte garde la place, ses outils sont visibles sans défiler, aucun message ne recouvre un bouton. Il se lance en trois parties, `--part=card`, `--part=show` et `--part=guards` ; sans option, tout est vérifié.

Garde-fous de fluidité, mesurés en rendu logiciel (plusieurs fois plus lent qu'une carte graphique) : chaque page revient au repos puis ne dessine plus rien, aucune arrivée sur une page ne bloque plus de 1,2 s (2 s pour les maquettes), incliner la carte ne déclenche aucune tâche de plus de 150 ms, l'analyse d'une image avance par tranches de moins de 450 ms.

```bash
node tools/collide.js
```

Contrôle des collisions : chaque mouvement du Studio et chaque ouverture (booster, coffret, deck box, display, boîte métal, classeur) est parcouru image par image, et aucune carte ne doit en traverser une autre, ni le sol, ni son emballage. Il signale aussi une image en miroir et un saut brusque d'une carte. Le contrôle commence par vérifier qu'il sait lui-même reconnaître une collision. `--card=59x86` change le format, `--mess=100` pousse l'imprécision des piles, `--gap=160` écarte les cartes, `--open=130` déploie les éventails, `--lag=160` décale les départs, `--packs=12 --cols=1` change le nombre de boosters du display et ses piles.

`--part=0/3` ne contrôle que le premier tiers des cas (puis `1/3` et `2/3`), pour en lancer plusieurs en même temps.

```bash
node tools/hits.js
```

Liste, pour chaque mouvement du Studio, ce à quoi les effets vont répondre : chocs (instant, force, carte ou table), cartes dévoilées, moments calmes et moment fort.

```bash
node tools/film.js
```

Contrôle du sachet pendant l'ouverture d'un booster : le film ne touche jamais les cartes, ses deux feuilles ne se croisent pas, et la bande déchirée ne le traverse pas.

```bash
node tools/perf.js
```

Mesure page par page : délai avant de pouvoir agir, tâches longues, durée des images pendant le geste type, rendus par seconde au repos, mémoire. `node tools/perf.js <index.html> <nom>` mesure une autre version pour comparer ; `PERF_MODE=quality` ou `PERF_MODE=fluid` force le réglage Fluidité. `PERF_ONLY=Maquettes,Studio` ne mesure que ces pages.

Un seul régulateur règle la netteté de tout ce qui bouge (`perfFeed`, `paceScale` dans `app.js`) : cinq paliers, choisis d'après la durée des dernières images. À l'arrêt, tout est redessiné à pleine résolution, puis les maquettes s'affinent en une pose longue (contours, ombres douces, flou). Affichage > Diagnostic de fluidité donne la carte graphique utilisée et la vitesse de chaque page, à copier pour signaler une lenteur.

Sans carte graphique (accélération coupée dans le navigateur), l'app s'en aperçoit, s'allège seule et le dit sur l'accueil. `?soft=0` dans l'adresse ignore cette détection, pour les tests.

## Organisation des sources

| Fichier | Rôle |
| --- | --- |
| `shader.js`, `engine.js` | rendu WebGL de la carte (un petit programme compilé par type de calque), analyse de l'image, masques |
| `pics.js` | images : décodage, réduction et analyse à côté de la page (worker), petites vignettes |
| `data.js`, `assets.js` | finitions, formats, illustrations d'exemple, dos officiel |
| `app.js`, `extras.js` | logique de l'application, calques, éditeur de zone, série |
| `glare.js` | réglages des reflets blancs (calculés dans `shader.js`, fonction `glareAt`), valeurs au clavier des curseurs |
| `mock3d.js`, `mock_ui.js`, `mockups.js` | scènes des maquettes, premier moteur 3D et interface |
| `clear3.js` | matières transparentes : chaque plaque est suivie par un rayon qui se réfracte, rebondit sur les chants et s'atténue selon l'épaisseur (plexiglas, verre, polystyrène, PVC), éclairée par des lampes rectangulaires |
| `shapes.js` | formes des emballages et des protections, modelées et exportées par Blender (`tools/blender/`) |
| `film.js` | film souple des boosters, tiré d'une simulation faite dans Blender : ouverture, déchirure, sortie des cartes |
| `stagefx.js` | effets du Studio, déclenchés par les chocs et la vitesse des cartes |
| `undo.js` | annuler et rétablir hors de la carte : série, impression, maquettes, Studio |
| `label.js` | étiquette de gradation : mise en page, code 128, QR code, PDF |
| `mock3t.js` | moteur des maquettes, sur three.js : métal poli, sachet métallisé, passe-partout biseauté, ombres portées, reflet dans le sol. Il dessine tous les produits ; le premier moteur (`mock3d.js`) reste le secours si three.js échoue, et un produit listé dans `MK1` (`mock_ui.js`) y retourne. Les dimensions des produits viennent des sources listées dans `SOURCES` (`data.js`) |
| `vendor/three.min.js` | three.js r149 (licence MIT, voir `vendor/THREE-LICENSE`), inclus tel quel dans la page |
| `moves.js`, `studio.js`, `video.js` | mouvements des cartes, scène d'animation, fichiers vidéo (MP4 et WebM) |
| `thumbs.js` | vignettes des maquettes, refaites par `tools/gen_thumbs.js` avec le moteur 3D de l'app |
| `create.js`, `help.js`, `stack.js`, `tour.js`, `gallery.js` | cadre et texte, aides, pile de calques, guide, bibliothèque |
| `home.js` | accueil (carte rendue en direct, les quatre espaces, cartes de la série) et barre latérale |
| `dielines.js`, `pdf.js`, `print.js` | plans de découpe (le display : une pièce, dessus prédécoupé en fronton) et fichiers d'impression |

Les dossiers `src/v7`, `src/v10`, `src/v11` contiennent d'anciennes versions dont `gen_body.py` reprend encore des fragments.
