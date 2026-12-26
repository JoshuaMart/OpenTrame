# Format des cours

**Décidé** (D17), version 1. Éprouvé le 26 décembre 2026 avec huit leçons (quatre-vingt-six depuis), écrites par IA, corrigées après une relecture par IA, et relues par aucune personne. **Le code est la référence :** `packages/schema/src/course.ts`.

## Où sont les choses

| Élément | Emplacement |
|---|---|
| Cours | `content/courses/<course-id>/course.yaml` et `lessons/<lesson-id>.yaml` |
| Forme des fichiers, lecture du YAML | `packages/schema` |
| Contrôles d’échecs | `packages/chess` |
| Moteur et commande | `tools/check-courses` |

Exemples à copier : `english-fr/lessons/since-or-for.yaml` et `chess-fr/lessons/back-rank.yaml`.

## Commandes

| Commande | Rôle |
|---|---|
| `pnpm run courses:check` | Contrôle tous les cours, avec le fichier et la ligne de chaque erreur |
| `pnpm run courses:facts back-rank` | Liste la meilleure réponse à chaque mauvais coup d’une leçon d’échecs |
| `pnpm run courses:puzzles fork 12 900 14` | Propose des positions de Lichess, voir [Échecs](./echecs#puzzles-lichess) |
| `pnpm run courses:problems` | Refait la banque de problèmes, voir [Échecs](./echecs#banque-de-problemes). `--check` la contrôle |
| `pnpm run check` | Types, tests, cours et problèmes. **À lancer avant tout commit** |

## Types d’étapes

| `type` | Usage | Exercice |
|---|---|---|
| `explanation` | Texte, avec exemples traduits | Non |
| `gap-choice` | Mot manquant à choisir | Oui |
| `dialogue` | Conversation, avec des répliques à choisir | Oui |
| `words` | Mots d’un thème : une liste à écouter, puis une question par mot | Oui |
| `chess-explanation` | Texte, position et flèches | Non |
| `chess-line` | Suite de coups à trouver, voir [Échecs](./echecs#etape-d-echecs) | Oui |
| `chess-squares` | Cases à toucher sur l’échiquier, voir [Échecs](./echecs#cases-a-toucher) | Oui |

`timeline` et `tense` sont facultatifs et vont ensemble. Ils dessinent la frise. Elle ne convient qu’à une **période** : ne pas l’utiliser pour un moment ponctuel comme *yesterday*.

### Dialogue

Exemple à copier : `english-fr/lessons/at-the-cafe.yaml`. Chaque ligne est soit une réplique entendue (`speaker`, `text`, `translation`), soit une réponse à choisir (`prompt`, `options`).

- `prompt` dit **ce que l’élève veut exprimer**, en français, sans traduire la réponse mot à mot.
- **Un dialogue est un seul exercice**, comme une suite de coups aux échecs : une erreur dans une réplique compte pour tout le dialogue.
- La réplique suivante doit rester logique après la bonne réponse seulement : une mauvaise réponse est reprise, le dialogue ne bifurque pas.
- Relire la scène comme une pièce de théâtre : dans un premier essai, le client trouvait son plat délicieux avant de l’avoir goûté. Faire deux dialogues si du temps passe. Dans un autre, un voisin inconnu demandait « vous vivez seul ? » dans l’escalier. Se demander si la question serait posée dans la vraie vie.
- Une notion de situation a besoin de deux exercices pour être évaluée : deux dialogues, ou un dialogue et une phrase à compléter.

### Mots

Exemple à copier : `english-fr/lessons/home-words.yaml`. Une étape `words` contient `text`, puis 4 à 8 `words` (`text`, `translation`, et `note` pour un piège ou un pluriel irrégulier). Il n’y a rien d’autre à écrire : les questions, les mauvaises réponses et la correction viennent de la liste.

- La moitié des questions va de l’anglais au français, l’autre moitié dans l’autre sens.
- **Les mauvaises réponses sont les autres mots de la liste.** Deux mots proches (*supper* et *dinner*) seraient justes tous les deux : ne pas les mettre ensemble. Le contrôle ne voit que les textes identiques.
- Un mot raté revient à la fin de la série. **La série est un seul exercice** : une erreur compte pour toute la liste. D’où des listes courtes, en général deux par leçon.
- En révision, la liste ne s’affiche pas avant les questions. En évaluation, trois mots seulement, sans son.
- Réponse enregistrée : `kitchen → la salle de bains`. Changer un mot ou sa traduction rend illisible la correction d’un ancien test.
- Une notion de vocabulaire a le thème `words`. La mettre dans le `requires` d’une situation, sinon elle va dans un épisode à part.

## Notions et thèmes

Dans `course.yaml`, `themes` puis `skills`. Pour une notion : `theme`, `lessons`, et si besoin `level` (A1 à B2), `requires` et `cefrj`.

- **`lessons: []` est une notion prévue.** Elle sert de plan aux auteurs. `published` la retire de l’application à la compilation : elle ne compte ni dans la progression, ni dans l’objectif.
- `requires` ne cite que des notions placées **avant**, d’un niveau égal ou inférieur. Le contrôle le vérifie, il n’y a donc jamais de boucle. L’application ne bloque pas une notion pour autant.
- `level` est une estimation de l’auteur. L’application l’affiche et s’en sert pour ordonner le parcours (D31) : elle dit que c’est une estimation, et qu’aucun professeur ne l’a vérifiée. Un niveau trop bas place la leçon trop tôt.
- `cefrj` cite des formes proches du CEFR-J Grammar Profile. Ses niveaux disent où une forme **apparaît**, pas quand elle est maîtrisée. Garder la citation en tête de liste : c’est la condition d’utilisation.
- Les chapitres de l’application viennent de `requires` et des leçons avec un `dialogue`, voir [Chapitres](./progression#chapitres). Un `requires` oublié envoie la règle dans un épisode à part, à la fin de son niveau.
- **`stages`** remplace `level` pour un cours sans niveaux du CECR, comme les échecs : une liste d’étapes (`id`, `title`, `text`), puis `stage` sur **chaque** notion. Les notions suivent l’ordre des étapes. `level` et `stages` ne vont pas ensemble. `text` dit ce que l’on sait faire, jamais un Elo.
- L’identifiant d’un thème ne change jamais non plus : les priorités y sont attachées.

## Règles non évidentes

- **Un identifiant publié ne change jamais** : la progression y est attachée. Rien ne le contrôle encore. À ajouter avant la première publication.
- **L’ordre des leçons** est la liste `lessons` de chaque notion, dans `course.yaml`. Une leçon appartient à une seule notion.
- `ai: true` signale une leçon écrite avec l’IA. `authors` peut alors être vide. Ne jamais inventer un auteur.
- `reviewers: []` signifie « non relue ». N’y mettre que des personnes qui ont réellement donné leur accord. Une relecture par IA ne compte pas.
- Une notion a besoin de deux exercices pour l’[évaluation de départ](./progression#evaluation-de-depart). C’est un avertissement, pas une erreur.
- `targetLanguage` est la langue étudiée. Elle sert à la prononciation et aux lecteurs d’écran.
- **Un contrôle réussi ne dit pas que les explications sont vraies.** Seule la relecture le dit.

## Écrire les textes

**Décidé** (D28), d’après le guide [humanizer](https://github.com/blader/humanizer). Lire à voix haute : si personne ne le dirait à un ami, récrire.

- Dire « vous » et partir de la situation : « Vous venez de dire que vous êtes un chien » plutôt que « *be* exprime l’identité ».
- Une mauvaise réponse reçoit la bonne et sa raison. Une bonne réponse n’a pas besoin d’un cours.
- Pas de terme de grammaire sans nécessité, pas de formule répétée d’une option à l’autre, pas de chute ni de maxime, pas de moquerie.
- Garder les nuances : « en général », « au Royaume-Uni », « presque ». Un texte plus vivant ne doit pas devenir faux.
- Éviter le « on » français près du *on* anglais, et un masculin qui suppose le genre de l’apprenant.
- **Ne jamais récrire le texte d’une option pour le style** : les réponses enregistrées et les réactions de `stories.ts` la retrouvent par ce texte.
- Les espaces devant « ? », « : » et dans les guillemets restent ordinaires dans le YAML. La compilation de l’application les rend insécables.

Après une réécriture, comparer chaque texte avec l’ancien. Le 26 décembre 2026, sur 842 textes, cette comparaison par une IA a trouvé une trentaine de défauts que les contrôles ne voyaient pas, dont une bonne réponse commentée « Presque ».

## Lecture du YAML

Toutes les valeurs sont lues comme du texte (schéma `failsafe`), puis converties par le schéma. `no` reste un mot et `2019` reste une année, sans guillemets. Lire ces fichiers avec un autre réglage casserait des réponses d’anglais.

Il reste deux pièges, tous deux signalés par le contrôle :

- un texte avec deux-points se met entre guillemets, ou à la ligne après `>-` ;
- un texte avec ` #` serait coupé en silence par YAML.

## Ajouter un contrôle

Le tester en cassant un vrai cours, dans `tools/check-courses/src/check.test.ts`. Le test vérifie aussi la ligne signalée.

## Relire avec une IA

Utile avant une relecture humaine, pas à sa place. Donner à un agent les fichiers et la question, sans donner son propre avis. Le 26 décembre 2026, deux relectures ont trouvé 6 règles ou phrases fausses que les contrôles ne pouvaient pas voir, dont « garder la 8e rangée » quand une seule case était gardée. Pour les adverbes, la relecture a surtout trouvé des **options refusées à tort** : une réponse qu’un anglophone accepterait aussi. Le demander explicitement. Vérifier aussi que le titre de la leçon, ou celui de la notion, ne donne pas la réponse : « Je connais déjà » affiche le second.

## Non couvert

- Exercices de prononciation et d’écoute, et réponse écrite libre (O6). Le bouton « Écouter » lit les phrases du cours sans rien ajouter aux fichiers (D35). La notion « finales en *-ed* » attend un type d’exercice. Pour les `words`, une question sans le texte écrit serait le premier exercice d’écoute.
- Profils des auteurs et des relecteurs : `authors` et `reviewers` contiennent des identifiants qui ne pointent encore vers rien.
- Mats en plus de deux coups.
