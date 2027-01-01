# Format des cours

**Décidé** (D17), version 1. Éprouvé le 26 décembre 2026 avec huit leçons (cent vingt-huit depuis), écrites par IA, corrigées après une relecture par IA, et relues par aucune personne. **Le code est la référence :** `packages/schema/src/course.ts`.

## Où sont les choses

| Élément | Emplacement |
|---|---|
| Cours | `content/courses/<course-id>/course.yaml`, `lessons/<lesson-id>.yaml` et `questions/<niveau>.yaml` |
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
| `pnpm run courses:simulate` | Simule un élève pendant six mois : retard des révisions, longueur des séances, temps de calcul. Trois tirages, quelques secondes. Options en tête du fichier. Ses taux de réussite sont supposés : il compare deux règles, il ne mesure pas des élèves |
| `pnpm run check` | Types, tests, cours et problèmes. **À lancer avant tout commit** |

## Types d’étapes

| `type` | Usage | Exercice |
|---|---|---|
| `explanation` | Texte, avec exemples traduits | Non |
| `gap-choice` | Mot manquant à choisir | Oui |
| `dialogue` | Conversation, avec des répliques à choisir | Oui |
| `words` | Mots d’un thème : une liste à écouter, puis une question par mot | Oui |
| `listening` | Phrase à entendre, puis une question sur ce qu’on a compris | Oui |
| `speaking` | Phrase à répéter, ou à dire de mémoire | Oui, jamais noté |
| `sounds` | Son à reconnaître à l’oreille | Oui |
| `reading` | Message, courriel ou affiche, puis des questions sur ce qu’on a compris | Oui |
| `chess-explanation` | Une idée et une position, voir [Échecs](./echecs#explications) | Non |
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
- Un mot raté revient à la fin de la série. **Chaque mot a son propre suivi** (P94) : seul le mot raté revient en révision, voir [Mots](./progression#mots). Les listes restent courtes, pour être apprises en une fois.
- En révision, la liste ne s’affiche pas avant les questions, et seuls les mots à revoir sont posés. Les mauvaises réponses viennent de toute la liste. En évaluation, trois mots seulement, sans son.
- Réponse enregistrée : `kitchen → la salle de bains`. Changer un mot ou sa traduction rend illisible la correction d’un ancien test. **Changer le texte d’un mot efface aussi son suivi** : il repart comme un mot jamais posé. Ne pas mettre « → » dans un mot.
- Avec une voix, une partie des questions vers le français se pose **à l’oreille**, jamais la première. « Lire le mot » affiche la question habituelle, qui compte normalement (P45). Ne pas mettre deux mots de son voisin dans la même liste, comme *shirt* et *skirt*.
- Une notion de vocabulaire a le thème `words`. La mettre dans le `requires` d’une situation, sinon elle va dans un épisode à part.

### Écoute

**Proposé** (P43). Exemple à copier : `english-fr/lessons/station-announcements.yaml`.

```yaml
- id: york-platform
  type: listening
  context: Vous attendez le train pour York. Une annonce passe.
  text: The train to York leaves from platform two.
  translation: Le train pour York part du quai deux.
  question: De quel quai part votre train ?
  options:
    - text: Quai 2
      correct: true
      feedback: "Platform two : quai deux."
```

- `speaker` nomme celui qui parle. Sans lui, c’est une annonce : personne n’est dessiné.
- `reply: true` quand les options sont des réponses à dire, en anglais. Sinon, elles sont en français.
- **Un seul essai :** le texte, la traduction et l’explication s’affichent juste après la réponse. Chaque explication donne donc la bonne réponse.
- Sans voix, après une panne ou avec « Je ne peux pas écouter maintenant », le texte s’affiche avant la réponse, qui est alors `assisted`.
- **`text` ne contient ni chiffre ni symbole de monnaie**, le contrôle le refuse : chaque voix les lit à sa façon.
- La voix est souvent américaine. Ne pas faire dépendre la réponse de deux sons proches (*fifteen* et *fifty*, *can* et *can’t*, *nine* et *five*), ni d’un mot qui change de sens d’un pays à l’autre : *second floor* est notre premier étage aux États-Unis.
- **La question et le contexte ne doivent pas suffire.** « Un homme montre la chaise » donnait la réponse sans écouter.
- N’utiliser que des mots déjà vus dans le parcours, ou présentés juste avant.
- Ces étapes ne servent jamais dans une évaluation (`isAssessable`). Elles ne comptent pas parmi les deux exercices qu’il faut à une notion.

### Sons

**Proposé** (P64). Exemple à copier : `english-fr/lessons/breathe-the-h.yaml`.

```yaml
- id: hair-or-air
  type: sounds
  question: Quel mot entendez-vous ?
  text: hair            # ce que la voix dit
  translation: les cheveux
  options:              # deux ou trois
    - text: hair
      translation: les cheveux
      correct: true
      feedback: "Le mot commence par un souffle : c’est le h."
    - text: air
      translation: l’air
      feedback: "Il y avait un souffle au début : c’est hair."
```

- **Avec `translation` sur chaque option**, ce sont des mots ou des phrases à comparer. `text` est alors celui de la bonne option, et chacun se réécoute après la réponse. **Sans**, l’option décrit ce qu’on entend : « Deux » syllabes, « mu-SE-um ».
- Un seul essai. Chaque `feedback` donne la bonne réponse : celui de la bonne option s’affiche aussi à qui ne peut pas écouter.
- « Je ne peux pas écouter maintenant » montre la réponse sans rien demander. Elle vaut `skipped`, et reste `assisted`.
- Éviter les mots qui se lisent de deux façons : *live*, *read*, *use*, *close*. Les mettre dans une phrase qui tranche, comme *I want to live*.
- L’accent change la réponse : *weekend* appuie au début aux États-Unis, plutôt à la fin au Royaume-Uni. Ne demander que ce qui est vrai des deux côtés.
- Pas de *th* sonore en début de mot isolé (*they* et *day*) : un petit haut-parleur ne les sépare pas.
- Jamais dans une évaluation, qui n’a pas de voix. Le contrôle ne réclame donc pas deux exercices à ces notions. Dans le parcours, une situation doit citer la notion dans `requires`, sinon elle forme un épisode à part.

### À voix haute

**Proposé** (P51). Exemple à copier : `english-fr/lessons/order-aloud.yaml`.

```yaml
- id: a-tea
  type: speaking
  context: C’est votre tour, au comptoir.
  text: I’d like a tea, please.
  translation: Je voudrais un thé, s’il vous plaît.
  tip: Le d de I’d s’entend à peine, mais il compte.
```

- **Rien n’est noté.** La réponse vaut `said` (avec le micro), `aloud` (sans) ou `skipped` (« Je ne peux pas parler maintenant »). Elle est toujours `assisted`, et finit l’exercice.
- `tip` est la seule aide : un seul point à écouter, vrai avec une voix américaine **et** britannique, ou alors le dire.
- Reprendre une phrase déjà rencontrée dans l’épisode, courte, sans chiffre.
- **`recall: true`** : l’élève voit seulement `context` et `translation`, et dit la phrase avant de la lire. Le modèle et `tip` viennent après. Le français doit mener à **cette** phrase : pas de tournure que l’élève n’a jamais vue. Les mettre à la fin de la leçon.
- Une phrase redite en entraînement, ou dans une leçon refaite, l’est toujours de mémoire. « Voir la phrase » la montre tout de suite.
- La correction par IA porte aussi sur l’essai de mémoire (P72). Si l’IA comprend une autre phrase, l’application la montre sans la juger : elle peut être juste.
- **Une leçon de règles ou de mots finit par deux phrases** (P65) : `say-it`, à répéter, puis `from-memory`, avec `recall`. Elles servent la règle de la leçon. `tip` parle d’un son de la phrase. Exemple : `english-fr/lessons/am-is-are.yaml`.
- **Elles ne retiennent pas la leçon** (`neededSteps`) : dans une leçon qui a d’autres exercices, elle est faite sans elles. En ajouter ne fait donc repasser aucune leçon « à faire », contrairement à tout autre exercice. Une leçon faite seulement de phrases les demande toutes.
- **Un dialogue se rejoue à voix haute**, sans rien écrire de plus : la bonne option de chaque réplique sert de modèle, et `prompt` de consigne.
- Jamais dans une révision ni une évaluation (`isScored`, `isAssessable`). Une notion a donc besoin d’autres exercices.

### Lecture

**Proposé** (P57). Code : `packages/ui/src/Reading.tsx`. Exemple à copier : `english-fr/lessons/the-menu.yaml`.

```yaml
- id: on-the-counter
  type: reading
  context: À travers la vitre, vous voyez un petit panneau sur le comptoir.
  form: sign
  title:
    text: WELCOME!
    translation: BIENVENUE !
  lines:
    - text: Please order here.
      translation: Commandez ici, s’il vous plaît.
    - text: Sorry, we don’t take cards.
      translation: Désolés, nous ne prenons pas la carte.
  questions:
    - question: Que devez-vous avoir sur vous ?
      line: 2
      options: # trois au moins, une seule correcte, avec feedback
```

- `form` : `message` (`from` obligatoire, avec un visage dans `stories.ts`), `email` (`from` et `title`) ou `sign` (`title`, pas de `from`).
- De deux à huit lignes, d’une à trois questions. Une ligne est une phrase ou une information, traduite.
- `line` est la ligne qui répond, à partir de 1. L’application la surligne après chaque réponse. **Le contrôle vérifie qu’elle existe, pas qu’elle répond.**
- L’explication d’une mauvaise réponse dit où regarder, sans donner la réponse : on relit, puis on réessaie.
- Deux questions d’un même texte n’ont aucune réponse en commun : une réponse est enregistrée par son texte.
- Une erreur à n’importe quelle question fait compter l’exercice comme raté, comme dans un dialogue.
- Les chiffres et les prix sont permis : aucune voix ne lit ce texte.
- Écrire le texte. Ne pas copier un document réel, ni nommer une vraie entreprise.
- Revient en révision, mais jamais dans une évaluation (`isAssessable`) : trop long pour un test de dix questions.

## Notions et thèmes

Dans `course.yaml`, `themes` puis `skills`. Pour une notion : `theme`, `lessons`, et si besoin `level` (A1 à B2), `requires` et `cefrj`.

- **`lessons: []` est une notion prévue.** Elle sert de plan aux auteurs. `published` la retire de l’application à la compilation : elle ne compte ni dans la progression, ni dans l’objectif.
- `requires` ne cite que des notions placées **avant**, d’un niveau égal ou inférieur. Le contrôle le vérifie, il n’y a donc jamais de boucle. L’application ne bloque pas une notion pour autant.
- `level` est une estimation de l’auteur. L’application l’affiche et s’en sert pour ordonner le parcours (D31) : elle dit que c’est une estimation, et qu’aucun professeur ne l’a vérifiée. Un niveau trop bas place la leçon trop tôt.
- `cefrj` cite des formes proches du CEFR-J Grammar Profile. Ses niveaux disent où une forme **apparaît**, pas quand elle est maîtrisée. Garder la citation en tête de liste : c’est la condition d’utilisation.
- Les chapitres de l’application viennent de `requires` et des leçons avec un `dialogue`, voir [Chapitres](./progression#chapitres). Un `requires` oublié envoie la règle dans un épisode à part, à la fin de son niveau.
- **`stages`** remplace `level` pour un cours sans niveaux du CECR, comme les échecs : une liste d’étapes (`id`, `title`, `text`), puis `stage` sur **chaque** notion. Les notions suivent l’ordre des étapes. `level` et `stages` ne vont pas ensemble. `text` dit ce que l’on sait faire, jamais un Elo. Un `title` de 18 caractères au plus tient sur une ligne en haut de l’accueil.
- **`beyond: true`** (P90), sur une étape, la place après l’objectif du cours. Le test rapide ne pose aucune question sur elle, et « Que veut dire cet objectif ? » le dit. Ces étapes sont les dernières.
- **`formerly`** (P90) donne les cours publiés qui sont maintenant dans celui-ci. L’application y range leurs réponses à chaque lecture (`moveCourses`), y compris depuis une ancienne sauvegarde. Les notions et les leçons gardent leur identifiant.
- **`practice`** est une liste de leçons faites d’exercices notés seulement, pour les [révisions](./progression#revisions). Le contrôle refuse une explication ou une phrase à voix haute. Chaque phrase se comprend seule, sans la leçon, et n’y figure pas déjà. Le titre est celui de la notion : il s’affiche au-dessus de l’exercice. Exemple : `english-fr/lessons/more-there-is.yaml`.
- **`groups`** (facultatif, P74) réunit des thèmes sous un titre : `id` et `title`, puis `group` sur chaque thème concerné. L’application les range ensemble dans « S’entraîner » et propose de les travailler d’un coup. Un groupe sans thème est une erreur.
- L’identifiant d’un thème ne change jamais non plus : les priorités y sont attachées.

## Questions d’évaluation

**Proposé** (P96). Code : `packages/schema/src/assessment.ts`. Exemple : `english-fr/questions/a1.yaml`. Calcul : [Évaluation de niveau](./progression#evaluation-de-niveau).

Un fichier par niveau (ou par étape, avec `stages`) : `level`, `pass` et `close` (bonnes réponses pour réussir, puis pour « Presque »), `parts` (`ask`, questions par essai, et `min`), puis `questions`. Chaque question a sa partie, sa notion, la leçon où mène une erreur, et une étape `gap-choice`, `listening` ou `reading` ordinaire.

- **Jamais une phrase d’une leçon**, entraînement compris : le contrôle la refuse à partir de quatre mots. Il ne voit pas une phrase presque pareille.
- **Au moins deux essais sans question commune :** le double de `ask` dans chaque partie.
- `word` nomme le mot demandé, tel qu’il est écrit dans la liste de la leçon. Sans lui, une erreur compterait pour toute la notion.
- Une lecture n’a qu’une question.
- **Chaque question se comprend seule :** elles sont tirées au hasard. Pas de « deuxième message », ni de « elle » sans nom.
- **Aucune question ne donne la réponse d’une autre**, même dans sa traduction. C’est un défaut fréquent, trouvé à la relecture.
- Pas de mot transparent à trouver, ni d’option qui s’élimine par sa forme. Seulement des mots et des règles du niveau.
- Le `feedback` n’est lu qu’à la fin : il donne toujours la bonne réponse, même pour une lecture.

## Règles non évidentes

- **Un identifiant publié ne change jamais** : la progression y est attachée. Rien ne le contrôle encore. À ajouter avant la première publication.
- **L’ordre des leçons** est la liste `lessons` de chaque notion, dans `course.yaml`. Une leçon appartient à une seule notion.
- `ai: true` signale une leçon écrite avec l’IA. `authors` peut alors être vide. Ne jamais inventer un auteur.
- `reviewers: []` signifie « non relue ». N’y mettre que des personnes qui ont réellement donné leur accord. Une relecture par IA ne compte pas.
- Une notion a besoin de deux exercices pour l’[évaluation de départ](./progression#evaluation-de-depart). C’est un avertissement, pas une erreur.
- `targetLanguage` est la langue étudiée. Elle sert à la prononciation et aux lecteurs d’écran.
- **Un contrôle réussi ne dit pas que les explications sont vraies.** Seule la relecture le dit.

## Ajouter à un cours suivi

Une leçon est faite quand **tous** ses exercices le sont. Un exercice ajouté à une leçon déjà faite la remet donc « à faire ». Écrire une nouvelle leçon : les anciennes restent faites, et seule la nouvelle est à faire. Pour varier les révisions d’une règle déjà enseignée, préférer `practice` : rien ne devient à faire.

Elle passe alors avant la suite du parcours, même si son épisode était terminé. Pour une notion déjà acquise, l’état ne change pas.

## Écrire les textes

**Décidé** (D28), d’après le guide [humanizer](https://github.com/blader/humanizer). Lire à voix haute : si personne ne le dirait à un ami, récrire.

- Dire « vous » et partir de la situation : « Vous venez de dire que vous êtes un chien » plutôt que « *be* exprime l’identité ».
- Une mauvaise réponse reçoit la bonne et sa raison. Une bonne réponse n’a pas besoin d’un cours.
- Pas de terme de grammaire sans nécessité, pas de formule répétée d’une option à l’autre, pas de chute ni de maxime, pas de moquerie.
- Garder les nuances : « en général », « au Royaume-Uni », « presque ». Un texte plus vivant ne doit pas devenir faux.
- Éviter le « on » français près du *on* anglais, et un masculin qui suppose le genre de l’apprenant.
- **Ne jamais récrire le texte d’une option pour le style** : les réponses enregistrées et les réactions de `stories.ts` la retrouvent par ce texte.
- Les espaces devant « ? », « : », dans les guillemets et dans « 4,50 £ » restent ordinaires dans le YAML. La compilation de l’application les rend insécables.

Après une réécriture, comparer chaque texte avec l’ancien. Le 26 décembre 2026, sur 842 textes, cette comparaison par une IA a trouvé une trentaine de défauts que les contrôles ne voyaient pas, dont une bonne réponse commentée « Presque ».

## Lecture du YAML

Toutes les valeurs sont lues comme du texte (schéma `failsafe`), puis converties par le schéma. `no` reste un mot et `2019` reste une année, sans guillemets. Lire ces fichiers avec un autre réglage casserait des réponses d’anglais.

Il reste deux pièges, tous deux signalés par le contrôle :

- un texte avec deux-points se met entre guillemets, ou à la ligne après `>-` ;
- un texte avec ` #` serait coupé en silence par YAML.

## Ajouter un contrôle

Le tester en cassant un vrai cours, dans `tools/check-courses/src/check.test.ts`. Le test vérifie aussi la ligne signalée.

## Relire avec une IA

Utile avant une relecture humaine, pas à sa place. Donner à un agent les fichiers et la question, sans donner son propre avis. Le 26 décembre 2026, deux relectures ont trouvé 6 règles ou phrases fausses que les contrôles ne pouvaient pas voir, dont « garder la 8e rangée » quand une seule case était gardée. Pour les adverbes, la relecture a surtout trouvé des **options refusées à tort** : une réponse qu’un anglophone accepterait aussi. Le demander explicitement. Vérifier aussi que le titre de la leçon, ou celui de la notion, ne donne pas la réponse : « Je connais déjà » affiche le second, comme les exercices d’entraînement. Le 28 décembre 2026, 17 titres d’anglais la donnaient, puis quatre autres trouvés en relisant les phrases d’entraînement : dire en français ce que l’on veut exprimer (« Du, de la, des »), ou citer les deux formes qui s’opposent (« Its ou it’s ? »).

## Non couvert

- Conversation libre à l’oral, voir [Audit des cours](./audit-cours#l-exercice-de-parole), et réponse écrite libre (O6).
- Écoute à deux voix, ou plus lente : l’extension de la voix n’a ni l’un ni l’autre.
- Profils des auteurs et des relecteurs : `authors` et `reviewers` contiennent des identifiants qui ne pointent encore vers rien.
- Mats en plus de deux coups.
