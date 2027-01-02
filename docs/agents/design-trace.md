# Design et tracé

**Décidé** (D26, D32) : direction « L’histoire », style « Grand décor ». La <a href="/maquette/histoire.html" target="_blank" rel="noreferrer">maquette</a> ne montre que l’idée de départ, avec un cours d’échecs retiré depuis : le code fait foi. Les traits de la maquette D (D10) restent pour la progression et les temps.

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
| Plein | Acquis |
| Tireté | Fragile, un tiret par notion, ou par leçon dans un chapitre |
| Fin, avec anneaux | À voir, un anneau par notion ou par leçon. Sans anneau au-delà de 15 : ils se touchent |

Ne pas réutiliser un trait pour un autre sens. Le tireté veut déjà dire « fragile », donc pas « prévu » ou « facultatif ». « Progression » explique les trois états.

## Fonctions de la maquette

Le script intégré à la maquette contient un objet `Trace`. S’en servir comme référence de géométrie pour `packages/trace`, avec des entrées typées et des tests.

| Fonction | Dessine | À savoir |
|---|---|---|
| `parcours` | « Progression » dans la maquette. L’application ne l’utilise plus | Passé selon le temps réel, futur à intervalles réguliers. Courbe monotone : elle n’invente pas de recul |
| `mini` | Ligne compacte d’un cours | **À corriger**, voir [Mesure affichée](./progression#mesure-affichee) |
| `frise` | Temps verbal | Trois cas seulement : `present`, `perfect`, `past` |
| `rail` | États d’une liste | Parcours et relecture |
| `serpentin` | Leçons d’un auteur | Division par zéro si un parcours n’a qu’une leçon |

`parcours` suppose une progression qui monte. Une notion redevenue fragile n’a pas été dessinée : à concevoir avant de l’utiliser avec de vraies données.

## Couleurs

Toutes les valeurs communes sont au début de `packages/ui/src/style.css`. Ne pas écrire une couleur, une taille de texte ou un arrondi ailleurs : ajouter ou réutiliser une valeur.

| Variable | Rôle |
|---|---|
| `--place` | Couleur du lieu. `usePlace` (`screens.tsx`) la change, `tintOf` (`places.tsx`) la donne. Sans lieu : `#45508c`, un bleu nuit |
| `--ground`, `--surface`, `--raised`, `--bar` | Fond, panneau, bouton secondaire, barre d’onglets. Calculés depuis `--place`, toujours sombres |
| `--ink`, `--muted`, `--hint` | Texte, texte secondaire, repère au-dessus d’un titre |
| `--accent` | Jaune : avancer, et les traits |
| `--say` | Corail : réplique à choisir |
| `--good`, `--bad` et leurs fonds | Juste et faux, toujours avec un signe et un mot |

- « Progression » et « Réglages » gardent la couleur du dernier lieu vu.
- Un lieu clair ou orange a une couleur plus profonde dans `DEEP` (`places.tsx`).
- **Nouveau lieu :** vérifier le contraste du texte, 4,5:1 au moins, sur les quatre fonds. Le cas le plus juste aujourd’hui est l’aéroport, avec 4,9:1 pour le jaune sur `--raised`.
- Un titre ne commence que là où la scène a fini de se fondre dans le fond. L’en-tête d’« Apprendre » a un voile presque opaque.
- Une WebView trop ancienne pour `color-mix` garde le bleu nuit partout.

**L’application n’utilise plus les couleurs des cours** depuis D26 : le lieu colore les écrans. Elles restent dans le format. Un cours fournit quatre couleurs, définies dans le [format des cours](./format-cours#le-cours) :

| Cours | `background` | `line` | `text` | `lineOnWhite` |
|---|---|---|---|---|
| Anglais | `#5c1a49` | `#ffb0cf` | `#ffffff` | `#b81f69` |

Un composant partagé lit ces valeurs. Il ne contient aucune couleur propre au cours.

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
- Zones à toucher de 48 px au moins.
- Dans une leçon, les réponses et l’action sont en bas. La correction a son panneau, vert ou rouge, avec un signe et un titre.
- Un lien souligné est réservé à un choix secondaire. Pour aller ailleurs : une ligne avec un chevron, ou « Retour » en haut.
- **Accueil** (`.now`, P85) : le bouton est entier au premier regard, juste au-dessus de la barre du bas. C’est l’image qui rétrécit quand un texte s’allonge, jamais le bouton qui descend. La hauteur de la barre (69 px, plus la marge du téléphone) est écrite dans `.now` : changer les deux ensemble.
- « Juste » et « faux » ont un signe et un mot, pas seulement une couleur ni un son.
- **Son de la correction** (P60) : `apps/mobile/src/sound.ts` le calcule, `SoundContext` le donne à `Verdict`. Un `AudioContext` neuf à chaque fois, puis fermé : le micro casse celui qui reste ouvert (voir [la parole](./choix-mobile#la-parole)). Rien sous 300 Hz, qu’un téléphone rend mal.
- Tracé animé en 0,9 s, seulement quand il explique quelque chose. Aucune animation si l’appareil demande de les réduire.
- Le tracé est décoratif pour un lecteur d’écran : l’élément parent porte une phrase équivalente, par exemple « Anglais : 6 acquises, 3 fragiles, 3 à voir ».

## Apprendre

| Quand | Affichage |
|---|---|
| Aucune réponse | Présentation en quatre écrans, puis « Par où commencer ? » (`onboarding.tsx`, `#welcome`). Les textes et les images viennent de `pitch`, `tour` et `mistake` dans `stories.ts`, qui pointent vers de vrais exercices. Chaque écran a une scène, jamais une liste seule : le dernier reprend le personnage de `mistake`, avec sa réplique après la bonne réponse. Rien n’est enregistré |
| Cours commencé | Les leçons faites, la leçon du moment dans sa scène, puis le parcours. Un seul cours (D56), donc ni choix ni nom de cours en haut |

- **Trois jauges, un seul jaune :** l’étape (`progress`), l’épisode (`Steps`, un point par leçon), la séance (`progress.session`). Elles comptent des leçons ou des exercices, jamais des notions.
- Les traits plein, tireté et fin restent réservés aux notions.
- Dans le parcours, la ligne entre deux épisodes est jaune quand le premier est terminé.
- La jauge du haut suit l’**étape** en cours, pas le cours entier. Le total est écrit sous « Votre parcours ».
- Une révision du parcours est un petit rond : ↻ avant, ✓ après.
- Le niveau d’une leçon est une étiquette grise. Le jaune reste réservé à l’avancement.

Un cours jamais commencé n’affiche ni date ni progression passée.

## Non vérifié

Testé dans Chrome, à 360 et 384 px, et avec un texte à 200 % : aucun débordement, aucun mot coupé. **Pas encore sur téléphone** avec ce style, sauf l’ouverture d’« Apprendre », l’icône et l’écran de démarrage, vus sur celui du mainteneur le 28 décembre. L’icône monochrome n’y a pas été essayée. Il n’y a qu’un thème, foncé.
