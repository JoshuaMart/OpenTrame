# Design et tracé

**Décidé** (D26, D32) : direction « L’histoire », style « Grand décor ». La <a href="/maquette/histoire.html" target="_blank" rel="noreferrer">maquette</a> ne montre que l’idée de départ : le code fait foi. Les traits de la maquette D (D10) restent pour la progression, les temps et les coups.

## Scènes

Code : `people.tsx` (personnages), `places.tsx` (lieux) et `story.tsx` (la scène) dans `packages/ui/src`. Les textes sont dans `apps/mobile/src/stories.ts`. `staging.ts` relie les deux aux cours.

| Élément | Règle |
|---|---|
| Lieu (`Place`) | Un fond, un décor derrière, un décor devant. Aucun fichier d’image. Plus c’est loin, plus c’est pâle : le visage reste ce que l’on voit en premier |
| Personnage (`Look`) | Assemblé : peau, cheveux, haut, lunettes, barbe. La lumière vient d’en haut à gauche : chaque forme a une couleur et une ombre à droite. La couleur du haut choisit le vêtement, et le blanc est un uniforme. `lookOf(nom)` en donne un, toujours le même, à un cours sans histoire |
| Humeur (`Mood`) | `talk` : il parle. `grin` : juste. `huh` : faux. `smile` : il attend |
| Bulle | Du vrai texte, jamais dans le dessin. Elle pousse le personnage vers le bas |

**Badge « IA »** : en haut de la leçon, à côté de « 1 sur 4 », avec une zone tactile de 48 px. Il ouvre une fenêtre qui dit si une personne a relu la leçon, et permet de signaler une erreur. Aucune mention dans le cours lui-même. Une leçon écrite sans IA montre « i ».

**Réactions aux erreurs** (`reactions`) : une phrase par mauvaise réponse, quand l’erreur peut vraiment être mal comprise ou reprise avec douceur. Jamais de moquerie envers l’apprenant. Sinon, une phrase neutre (`puzzled`). L’explication de la leçon s’affiche toujours en dessous.

`stories.test.ts` échoue si une leçon change et que l’histoire ne correspond plus : épisode, scène ou réponse introuvable. Corriger alors `stories.ts`.

## Référence des traits

Maquette D : <a href="/maquette/d-trace.html" target="_blank" rel="noreferrer">maquette D</a>. Règles et sources : [recherche UI/UX](./recherche-ui-ux).

## Sens des traits

| Trait | Sens |
|---|---|
| Plein | Acquis, ou coup joué |
| Tireté | Fragile, un tiret par notion, ou par leçon dans un chapitre |
| Fin, avec anneaux | À voir, un anneau par notion ou par leçon. Sans anneau au-delà de 15 : ils se touchent |
| Creux | Réponse adverse aux échecs |

Ne pas réutiliser un trait pour un autre sens. Le tireté veut déjà dire « fragile », donc pas « prévu » ou « facultatif ». « Progression » explique les trois états.

## Fonctions de la maquette

Le script intégré à la maquette contient un objet `Trace`. S’en servir comme référence de géométrie pour `packages/trace`, avec des entrées typées et des tests.

| Fonction | Dessine | À savoir |
|---|---|---|
| `parcours` | « Progression », depuis le début | Passé selon le temps réel, futur à intervalles réguliers. Courbe monotone : elle n’invente pas de recul |
| `mini` | Ligne compacte d’un cours | **À corriger**, voir [Mesure affichée](./progression#mesure-affichee) |
| `frise` | Temps verbal | Trois cas seulement : `present`, `perfect`, `past` |
| `coups` | Coups d’échecs | Le cavalier suit un L, du côté qui traverse le moins de pièces |
| `rail` | États d’une liste | Parcours et relecture |
| `serpentin` | Leçons d’un auteur | Division par zéro si un parcours n’a qu’une leçon |

`parcours` suppose une progression qui monte. Une notion redevenue fragile ou un Elo en baisse n’ont pas été dessinés : à concevoir avant de l’utiliser avec de vraies données.

## Couleurs

Toutes les valeurs communes sont au début de `packages/ui/src/style.css`. Ne pas écrire une couleur, une taille de texte ou un arrondi ailleurs : ajouter ou réutiliser une valeur.

| Variable | Rôle |
|---|---|
| `--place` | Couleur du lieu. `usePlace` (`screens.tsx`) la change, `tintOf` (`places.tsx`) la donne. Sans lieu : `#45508c`, un bleu nuit |
| `--ground`, `--surface`, `--raised`, `--bar` | Fond, panneau, bouton secondaire, barre d’onglets. Calculés depuis `--place`, toujours sombres |
| `--ink`, `--muted`, `--hint` | Texte, texte secondaire, repère au-dessus d’un titre |
| `--accent` | Jaune : avancer, et les traits |
| `--say` | Corail : réplique à choisir, et réponse adverse aux échecs |
| `--good`, `--bad` et leurs fonds | Juste et faux, toujours avec un signe et un mot |

- « Progression », « Cours » et « Réglages » gardent la couleur du dernier lieu vu.
- Un lieu clair ou orange a une couleur plus profonde dans `DEEP` (`places.tsx`).
- **Nouveau lieu :** vérifier le contraste du texte, 4,5:1 au moins, sur les quatre fonds. Le cas le plus juste aujourd’hui est l’aéroport, avec 4,9:1 pour le jaune sur `--raised`.
- Un titre ne commence que là où la scène a fini de se fondre dans le fond. L’en-tête d’« Apprendre » a un voile presque opaque.
- Une WebView trop ancienne pour `color-mix` garde le bleu nuit partout.

**L’application n’utilise plus les couleurs des cours** depuis D26 : le lieu et les personnages distinguent les cours. Elles restent dans le format. Chaque cours fournit quatre couleurs, définies dans le [format des cours](./format-cours#le-cours) :

| Cours | `background` | `line` | `text` | `lineOnWhite` |
|---|---|---|---|---|
| Anglais | `#5c1a49` | `#ffb0cf` | `#ffffff` | `#b81f69` |
| Échecs | `#0b4f5e` | `#8fe3e6` | `#ffffff` | `#0b4f5e` |
| Échecs : les systèmes | `#3a3a12` | `#e6d98f` | `#ffffff` | `#6b6420` |

Un composant partagé lit ces valeurs. Il ne contient aucune couleur de matière.

## Échiquier

Proposé (P36). Le plateau en bois du club (`packages/ui/src/Board.tsx`, `pieces.tsx`). Il garde ses couleurs dans tous les lieux.

| Élément | Dessin |
|---|---|
| Cases | Crème et bois. Lettres sur le bord en bois, chiffres dans la première colonne |
| Pièces | Pleines, avec la lumière des personnages : ombre à droite. Les noires sont prune |
| Coup joué | Flèche jaune pleine, et les deux cases teintées |
| Réponse adverse | Flèche creuse, corail |
| Pièce choisie | Case jaune et cadre sombre |
| Coup possible | Point sombre, ou anneau autour d’une pièce à prendre |
| Échec | Case rouge et double anneau |
| Case touchée | Case jaune et anneau. Oubliée : anneau en pointillé. En trop : croix rouge sombre |

- **Toute flèche a un bord sombre** : sans lui, le jaune disparaît sur les cases claires.
- Une teinte seule ne suffit jamais : elle va avec une flèche, un cadre ou un anneau.
- La légende « vous » et « les Noirs » ne s’affiche que s’il y a deux flèches.
- Une nouvelle couleur de case demande de revérifier les deux couleurs de pièces. Le cas le plus juste est la pièce noire sur le bois : 3,4:1 pour le corps, et un contour presque noir.
- Pas de personnage à côté du texte d’une explication : le plateau prend déjà la moitié de l’écran.

## Typographie

| Usage | Police | Graisse |
|---|---|---|
| Titres, phrases à étudier, grands chiffres | Newsreader, avec taille optique | 500 |
| Tout le reste | Figtree | 400, 500 pour une étiquette, 600 pour un nom ou un bouton |

- **Sept tailles**, de `--t-xs` (13 px) à `--t-3xl` (44 px). Elles suivent la taille de texte du téléphone.
- **Espacements** `--s-1` à `--s-8`, et **trois arrondis** `--r-s`, `--r-m`, `--r-l`. Les boutons ont le leur, `--r-b`.
- Pas de 700. Avant D32, presque tout était en gras, et rien ne ressortait.

Les deux polices sont dans l’application (`@fontsource-variable`), sous licence SIL Open Font 1.1.

## Icônes

[Phosphor](https://phosphoricons.com), licence MIT. Les tracés utilisés sont copiés dans `packages/ui/src/icons.ts`, avec la licence à côté (`icons.LICENSE`).

- `<Icon name="…" />`, toujours décorative : le mot à côté dit ce qu’elle fait.
- « fill » pour une chose, « bold » pour une flèche ou un signe.
- Pas de caractère comme ✓ ou ↻ à la place d’une icône : son dessin dépend du téléphone.

## Icône de l’application et démarrage

**Décidé** (D49) : une bulle jaune qui a la tête d’un personnage, avec des cheveux prune, sur un fond vert canard. La lumière est celle des personnages : ombre à droite.

- Dessin vectoriel dans `android/app/src/main/res/drawable`, en couleur et en une seule couleur pour les icônes à thème. La pointe de la bulle reste à environ 33 unités du centre : plus loin, un téléphone peut la couper.
- L’écran de démarrage montre le même dessin sur une forme vert canard, dont le contour dépend du téléphone (un carré arrondi sur celui du mainteneur), sur le bleu nuit de la première page (`values/colors.xml`). Sans elle, les cheveux se perdent dans le bleu.
- Le même dessin est dans `docs/assets/logo.svg`, pour le README : changer les deux ensemble.
- Changer ce bleu demande de changer aussi `backgroundColor` dans `capacitor.config.json`.

## Interaction

- Une action principale par écran.
- Zones à toucher de 48 px au moins, sauf les cases de l’échiquier (autour de 44 px).
- Dans une leçon, les réponses et l’action sont en bas. La correction a son panneau, vert ou rouge, avec un signe et un titre.
- Un lien souligné est réservé à un choix secondaire. Pour aller ailleurs : une ligne avec un chevron, ou « Retour » en haut.
- **Accueil** (`.now`, P85) : le bouton est entier au premier regard, juste au-dessus de la barre du bas. C’est l’image qui rétrécit quand un texte s’allonge, jamais le bouton qui descend. La hauteur de la barre (69 px, plus la marge du téléphone) est écrite dans `.now` : changer les deux ensemble.
- **Avec un échiquier** (`on-board`, P62, P83) : la consigne, le plateau, le bouton. Le titre de la leçon est caché, sauf pour un lecteur d’écran. Le plateau ne bouge ni d’un écran à l’autre, ni quand la correction s’affiche, et rétrécit sur un écran court. **La correction doit tenir sous le plateau** : le bouton est à côté du titre, sans visage, et le texte fait quatre lignes au plus (environ 160 caractères). Au-delà, la page défile et le plateau bouge. Un bouton pas encore actif dit quoi faire : « Touchez les cases du plateau ».
- « Juste » et « faux » ont un signe et un mot, pas seulement une couleur ni un son.
- **Son de la correction** (P60) : `apps/mobile/src/sound.ts` le calcule, `SoundContext` le donne à `Verdict`. Un `AudioContext` neuf à chaque fois, puis fermé : le micro casse celui qui reste ouvert (voir [la parole](./choix-mobile#la-parole)). Rien sous 300 Hz, qu’un téléphone rend mal.
- Tracé animé en 0,9 s, seulement quand il explique quelque chose. Aucune animation si l’appareil demande de les réduire.
- Le tracé est décoratif pour un lecteur d’écran : l’élément parent porte une phrase équivalente, par exemple « Anglais : 6 acquises, 3 fragiles, 3 à voir ».

## Apprendre

| Cours suivis | Affichage |
|---|---|
| 0, sans aucune réponse | Présentation en cinq écrans, puis choix du cours en bannières (`onboarding.tsx`). Les textes et les images viennent de `pitch`, `tour` et `mistake` dans `stories.ts`, qui pointent vers de vrais exercices : un nouveau cours ajoute son écran sans toucher au code. Sans `tour`, il n’est ni dans le titre ni dans les écrans : c’est pour un cours qui n’est pas fait pour débuter (P86). Chaque écran a une scène ou un plateau, jamais une liste seule : le dernier reprend le personnage de `mistake`, avec sa réplique après la bonne réponse. Rien n’est enregistré |
| 0 | « Par quoi commencer ? » et une bannière par cours |
| 1 ou plus | Le cours actif : son nom, les leçons faites, la leçon du moment dans sa scène, puis le parcours. « Changer » mène aux autres cours |

- **Trois jauges, un seul jaune :** l’étape (`progress`), l’épisode (`Steps`, un point par leçon), la séance (`progress.session`). Elles comptent des leçons ou des exercices, jamais des notions.
- Les traits plein, tireté et fin restent réservés aux notions.
- Dans le parcours, la ligne entre deux épisodes est jaune quand le premier est terminé.
- La jauge du haut suit l’**étape** en cours, pas le cours entier. Le total est écrit sous « Votre parcours ».
- Une révision du parcours est un petit rond : ↻ avant, ✓ après.
- Le niveau d’une leçon est une étiquette grise. Le jaune reste réservé à l’avancement.

Un cours jamais commencé n’affiche ni date ni progression passée.

## Non vérifié

Testé dans Chrome, à 360 et 384 px, et avec un texte à 200 % : aucun débordement, aucun mot coupé. **Pas encore sur téléphone** avec ce style, sauf l’ouverture d’« Apprendre », l’icône et l’écran de démarrage, vus sur celui du mainteneur le 28 décembre. L’icône monochrome n’y a pas été essayée. Il n’y a qu’un thème, foncé.
