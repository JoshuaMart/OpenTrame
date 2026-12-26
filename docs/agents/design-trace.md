# Design et tracé

**Décidé** (D26) : direction « L’histoire », <a href="/maquette/histoire.html" target="_blank" rel="noreferrer">maquette</a>. Les traits de la maquette D (D10) restent pour la progression, les temps et les coups.

## Scènes

Code : `packages/ui/src/story.tsx` (dessins) et `apps/mobile/src/stories.ts` (textes). `staging.ts` relie les deux aux cours.

| Élément | Règle |
|---|---|
| Lieu (`Place`) | Un fond, un décor derrière, un décor devant. Aucun fichier d’image |
| Personnage (`Look`) | Assemblé : peau, cheveux, haut, lunettes, barbe. `lookOf(nom)` en donne un, toujours le même, à un cours sans histoire |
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

| Rôle | Valeur |
|---|---|
| Fond | `#1b2350` |
| Panneau, bouton secondaire | `#323c78` |
| Texte | `#ffffff` |
| Texte secondaire | `#cbd1f2` |
| Action principale, traits | `#ffc93c`, texte `#1b1030` |
| Réplique à choisir, erreur | `#ff8066`, texte `#1b1030` |
| Juste | `#5fd6a0`, texte `#1b1030` |
| Coups sur l’échiquier | `#4a3fd0`, l’échiquier reste clair |

Les couleurs des lieux sont dans `story.tsx`.

**L’application n’utilise plus les couleurs des cours** depuis D26 : le lieu et les personnages distinguent les cours. Elles restent dans le format. Chaque cours fournit quatre couleurs, définies dans le [format des cours](./format-cours#le-cours) :

| Cours | `background` | `line` | `text` | `lineOnWhite` |
|---|---|---|---|---|
| Anglais | `#5c1a49` | `#ffb0cf` | `#ffffff` | `#b81f69` |
| Échecs | `#0b4f5e` | `#8fe3e6` | `#ffffff` | `#0b4f5e` |

Un composant partagé lit ces valeurs. Il ne contient aucune couleur de matière.

## Typographie

- Titres : Familjen Grotesk, 600 ou 700.
- Texte et phrases à étudier : Wix Madefor Text.

La maquette les charge depuis Google Fonts. L’application doit les inclure pour marcher hors ligne. Vérifier leur licence à ce moment.

## Interaction

- Une action principale par écran.
- Zones à toucher de 44 px au moins, 48 px de préférence.
- « Juste » et « faux » ont un signe et un mot, pas seulement une couleur.
- Tracé animé en 0,9 s, seulement quand il explique quelque chose. Aucune animation si l’appareil demande de les réduire.
- Le tracé est décoratif pour un lecteur d’écran : l’élément parent porte une phrase équivalente, par exemple « Anglais : 6 acquises, 3 fragiles, 3 à voir ».

## Apprendre

| Cours suivis | Affichage |
|---|---|
| 0, sans aucune réponse | Présentation en cinq écrans, puis choix du cours en bannières (`onboarding.tsx`). Les textes et les images viennent de `pitch`, `tour` et `mistake` dans `stories.ts`, qui pointent vers de vrais exercices : un nouveau cours ajoute son écran sans toucher au code. Rien n’est enregistré |
| 0 | « Par quoi commencer ? » et une bannière par cours |
| 1 ou plus | Le cours actif : son nom, les leçons faites, la leçon du moment dans sa scène, puis le parcours. Les autres cours sont dans l’onglet « Cours » |

- **Trois jauges, un seul jaune :** l’étape (`progress`), l’épisode (`Steps`, un point par leçon), la séance (`progress.session`). Elles comptent des leçons ou des exercices, jamais des notions.
- Les traits plein, tireté et fin restent réservés aux notions.
- Dans le parcours, la ligne entre deux épisodes est jaune quand le premier est terminé.
- La jauge du haut suit l’**étape** en cours, pas le cours entier. Le total est écrit sous « Votre parcours ».
- Une révision du parcours est un petit rond : ↻ avant, ✓ après.
- Le niveau d’une leçon est une étiquette grise. Le jaune reste réservé à l’avancement.

Un cours jamais commencé n’affiche ni date ni progression passée.

## Non vérifié

L’application a été testée dans Chrome, à 360 et 384 px, et avec un texte à 200 %. Pas encore sur téléphone avec ce design. Il n’y a qu’un thème, foncé.
