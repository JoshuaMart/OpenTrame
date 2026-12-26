# Design et tracé

**Décidé** (D10) : direction de la maquette D. Le détail ci-dessous est à reprendre, sauf mention contraire.

Référence visuelle : <a href="/maquette/d-trace.html" target="_blank" rel="noreferrer">maquette D</a>. Règles et sources : [recherche UI/UX](./recherche-ui-ux).

## Sens des traits

| Trait | Sens |
|---|---|
| Plein | Acquis, ou coup joué |
| Tireté | Fragile, un tiret par notion, ou par leçon dans un chapitre |
| Fin, avec anneaux | À voir, un anneau par notion ou par leçon. Sans anneau au-delà de 15 : ils se touchent |
| Creux | Réponse adverse aux échecs |

Ne pas réutiliser un trait pour un autre sens. Le tireté veut déjà dire « fragile », donc pas « prévu » ou « facultatif ». La légende reste visible à l’accueil.

## Fonctions de la maquette

Le script intégré à la maquette contient un objet `Trace`. S’en servir comme référence de géométrie pour `packages/trace`, avec des entrées typées et des tests.

| Fonction | Dessine | À savoir |
|---|---|---|
| `parcours` | Progression à l’accueil | Passé selon le temps réel, futur à intervalles réguliers. Courbe monotone : elle n’invente pas de recul |
| `mini` | Ligne compacte d’un cours | **À corriger**, voir [Mesure affichée](./progression#mesure-affichee) |
| `frise` | Temps verbal | Trois cas seulement : `present`, `perfect`, `past` |
| `coups` | Coups d’échecs | Le cavalier suit un L, du côté qui traverse le moins de pièces |
| `rail` | États d’une liste | Parcours et relecture |
| `serpentin` | Leçons d’un auteur | Division par zéro si un parcours n’a qu’une leçon |

`parcours` suppose une progression qui monte. Une notion redevenue fragile ou un Elo en baisse n’ont pas été dessinés : à concevoir avant de l’utiliser avec de vraies données.

## Couleurs

| Rôle | Valeur |
|---|---|
| Texte | `#23182b` |
| Texte secondaire | `#62566a` |
| Filet | `#d9d2dd` |
| Fond d’exercice | `#ffffff` |

Chaque cours fournit quatre couleurs, définies dans le [format des cours](./format-cours#le-cours) :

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

## Accueil

| Cours suivis | Affichage |
|---|---|
| 0 | « Que voulez-vous apprendre ? » et une carte par cours, à ses couleurs |
| 1 | Le chapitre en cours, une ligne vers tout le parcours, et un lien discret « Ajouter un cours » |
| 2 ou plus | Le chapitre du cours actif en grand, les autres cours en une ligne |

Un cours jamais commencé n’affiche ni date ni progression passée.

## Non vérifié

La maquette a été testée dans Chrome uniquement, de 360 à 1 280 px. Le mode sombre n’a pas été conçu.
