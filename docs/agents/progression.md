# Modèle de progression

**Proposé** (P9, P10, P13, P14, P19, P26, P27, P94, P99). **Le code est la référence :** `packages/progress`.

## Principe

On enregistre les réponses, jamais l’état. L’état est recalculé par une fonction pure. Changer un seuil ne demande alors aucune migration.

Type `Attempt` : `packages/progress/src/attempt.ts`. Calcul : `state.ts` et `course.ts`, dans le même dossier.

`Attempt` est en ajout seul. Une correction de cours ne modifie pas les réponses passées.

**Rien n’est recalculé deux fois** (`memo.ts`) : un écran lit le même état des dizaines de fois. Le résultat est gardé en mémoire pour une même liste de réponses, et une nouvelle réponse ne recalcule que sa notion (`skillState`). Conséquences :

- une réponse de plus fait une **nouvelle liste**, comme dans `app.ts`. Ne jamais modifier une réponse sur place ;
- ce que renvoient `courseProgress`, `taught`, `lessonsOf` et `chaptersOf` est partagé : le lire, ne jamais le modifier.

Mesuré le 1er janvier 2027 sur un Mac, après 180 jours simulés (environ 3 600 réponses). Pas encore mesuré sur un téléphone :

| | Avant | Après |
|---|---|---|
| `nextSession`, au premier appel | 530 ms | 35 ms |
| `nextSession`, après chaque réponse | 480 ms | 9 ms |
| Calculs de l’accueil | 1 300 ms | 15 ms |

## Ce qui compte

- Une réponse avec `assisted` ou `retry` est enregistrée, mais ne compte pas comme une réussite.
- Lire une explication ne crée pas de réponse.
- **Une écoute lue au lieu d’être entendue** est `assisted`, même fausse : ni réussite, ni erreur. La leçon est faite quand même, et le bilan de fin ne la compte pas.
- **Un son que l’on n’a pas pu écouter** (`sounds`, réponse `skipped`) est `assisted` : ni réussite, ni erreur. Écouté, il compte comme les autres exercices, et revient en révision.
- **Une leçon est faite** quand ses exercices notés le sont (`neededSteps`). Ses phrases à voix haute ne la retiennent pas, sauf si elle n’a rien d’autre.
- **Une phrase à voix haute** (`speaking`) est toujours `assisted` et n’est jamais proposée en révision (`isScored`) : rien n’y compte, la révision reviendrait sans fin. « À voix haute » compte dans l’onglet « Progression » les phrases dites, pas les phrases passées.

## Calcul de l’état

1. Aucune réponse : `unseen`.
2. La série de réussites en cours compte au moins 3 réponses, sur au moins 2 jours différents : `mastered`.
3. Sinon : `fragile`.

Compter les jours de **toute la série**, pas des 3 dernières réponses. Une séance a souvent 3 exercices : les 3 dernières réponses tombent alors le même jour, et rien ne serait jamais acquis.

Une erreur en révision fait donc repasser la notion à `fragile`. C’est voulu.

Le jour est celui du fuseau de l’appareil au moment de la réponse. Ne pas le recalculer en UTC : une séance à minuit changerait de jour.

## Mots

**Proposé** (P94). Code : `packages/progress/src/words.ts`. Concerne les étapes `words`.

- **Chaque mot d’une liste a son état**, calculé comme celui d’une notion, avec deux réussites de suite au lieu de trois, sur deux jours.
- **Rien de plus n’est enregistré que les mots posés** (`words` dans `Attempt`). Une erreur nomme déjà son mot dans `answer`. Quand la liste est finie, les autres mots étaient justes du premier coup. Les réponses d’avant P94 se lisent donc aussi mot par mot.
- Une liste arrêtée en route ne dit rien des mots sans erreur. Un mot jamais posé dans une liste déjà vue revient avec elle.
- Le test rapide pose trois mots : les autres restent inconnus. Dans un ancien test, seul le dernier mot posé est connu.
- **Une notion avec des mots vaut sa partie la moins sûre :** chaque mot, et ses autres exercices pris ensemble. Elle est acquise quand tout l’est, et revient à la date de la première partie due. `streak` reste celui de toutes ses réponses.
- Une révision due ne pose que les mots prévus, et les autres exercices seulement si eux aussi sont dus.
- Un entraînement ou une révision du parcours pose quatre mots de la liste, les moins sûrs d’abord. Une leçon refaite les pose tous.
- À la fin d’une séance, chaque mot compte pour une réponse. Les mots ratés sont nommés, là et dans « Progression » (`missedWords`).

## Évaluation de départ

Affichée « Test rapide » dans l’application. **Elle ne mesure pas un niveau**, voir [Niveau et lacunes](./niveau-et-lacunes).

Code : `packages/progress/src/placement.ts`. Sert au premier lancement d’un cours, et au bouton « Je connais déjà » pour une seule notion.

- Les questions viennent des exercices du cours, sauf les écoutes, les lectures et les phrases à voix haute (`isAssessable`) : il n’y a pas de voix ici, et un texte à lire serait trop long. Il n’y a pas de contenu séparé.
- Une notion est **réussie** après 2 réponses justes à 2 exercices différents. Une seule erreur suffit à la dire « à travailler ».
- 10 questions au plus. Après une réussite, on va plus loin dans le cours. Après une erreur, on revient. S’il reste de la place, toutes les notions sont testées.
- **Ni correction ni aide pendant l’évaluation** (`exam` dans `StepView`) : l’explication du premier exercice donnerait la réponse du deuxième.
- Les réponses, avec `source: 'placement'`, comptent comme les autres. La même règle donne `fragile`, puis `mastered` après une réussite un autre jour. **Aucun cas particulier dans le calcul de l’état.**
- **Une question d’évaluation n’enseigne rien.** Elle ne marque pas l’exercice comme fait : une notion ratée commence par sa leçon et son explication.
- « Je ne sais pas » est une réponse fausse, enregistrée avec `answer: 'unknown'`. Une notion jamais posée reste `unseen`.
- Point de départ conseillé : la première notion ratée, sinon la première qui n’a pas été testée. Les étapes avec `beyond` ne sont jamais testées, sauf avec « Je connais déjà ». Avec plus de cinq notions, 10 questions ne suffisent pas à toutes les tester. **Le cours d’anglais en a 302 avec des leçons (1er janvier 2027), dont 71 de niveau A1 :** la plupart restent « Pas évaluée ». À revoir avec le test court (P21).
- Arrêter en cours de route garde les réponses déjà données. Une seule bonne réponse ne permet pas de conclure.

Choisir un chapitre soi-même ne crée aucune réponse. On enregistre seulement le choix, et les chapitres sautés restent `unseen`. La séance part de ce point, puis revient aux chapitres sautés à la fin.

**Anglais :** les notions ne sont pas strictement ordonnées. Ne pas déduire qu’une notion est connue parce qu’une notion plus loin est réussie.

**Échecs :** l’Elo saisi ne marque aucune notion comme réussie. Il donne seulement un point de départ aux [problèmes](#problemes).

**Étapes :** dans un cours avec `stages`, le point de départ conseillé n’est jamais avant l’étape de la dernière notion réussie. Sans cela, celui qui sait jouer repartirait des règles.

## Révisions

- Une notion `fragile` revient le lendemain : il lui faut une réussite un autre jour.
- Pour une notion `mastered`, `ts-fsrs` (licence MIT) calcule la date, par **notion** et non par exercice. Une journée compte pour une révision, réussie si toutes ses réponses comptées sont justes.
- La date sert à choisir l’exercice. Elle ne change pas l’état affiché : une notion acquise dont la révision est en retard reste acquise jusqu’à la réponse.
- **Phrases d’entraînement** (P56) : les leçons de `practice` ne sont ni dans le parcours, ni dans l’évaluation, ni dans « à faire ». Elles s’ajoutent aux révisions quand toutes les leçons de la notion sont faites, ou qu’elle est réussie à l’évaluation (`isLearnt`). `review` prend l’exercice répondu il y a le plus longtemps : une phrase jamais vue passe donc en premier.
- Une phrase d’entraînement vue pour la première fois ne compte pas comme une leçon dans `checkpointOf`. Sinon, une révision d’épisode déjà faite se rouvrirait à chaque nouvelle phrase.

## Chapitres

**Proposé** (P26). Code : `packages/progress/src/chapters.ts`. Rien n’est enregistré : les chapitres sont recalculés depuis le cours.

- Une notion dont une leçon contient un `dialogue` est un **but**. Son chapitre contient les notions de `requires`, en remontant toute la chaîne, puis elle-même.
- Une notion n’est que dans un chapitre : le premier qui en a besoin.
- Les autres notions sont groupées par thème **et par niveau**. Un groupe d’une seule notion porte son titre.
- Un cours sans dialogue a un chapitre par notion.

**Conséquence pour les cours :** ajouter un `dialogue` à une leçon de règle, ou changer `requires`, déplace des notions d’un chapitre à l’autre. Aucune progression n’est perdue.

L’avancement d’un chapitre compte les **leçons** (`chapterSteps`). Une leçon reste `unseen` tant que tous ses exercices n’ont pas été faits, puis prend l’état de sa notion. Une notion réussie à l’évaluation compte comme faite.

## Étapes par niveau

**Proposé** (P34), à partir de D31. Code : `stagesOf` dans `packages/progress/src/path.ts`.

- Le niveau d’un chapitre est le **plus haut** `level` de ses notions. Un chapitre A2 peut donc contenir des leçons A1.
- Les chapitres sont triés par niveau. À niveau égal, l’ordre du cours reste, les buts avant les autres.
- Un cours avec `stages`, comme les échecs, suit ses propres étapes : `Chapter.level` contient alors l’identifiant de l’étape.
- Un cours sans `level` ni `stages` a une seule étape. Si sa mesure est `rating`, elle porte ses deux Elo, d’après `start` et `target`.
- `planned` (`packages/schema`) compte les notions sans leçon, par niveau. Sous un quart de notions prêtes, l’étape est dite « En construction ».
- Un test vérifie que, dans les cours présents, aucune notion ne passe avant une notion dont elle a besoin. Un `level` trop bas le fait échouer.

**Finir une étape ne donne pas un niveau.** L’application dit « toutes les leçons de niveau A1 », jamais « vous avez le niveau A1 ».

## Révisions du parcours

**Proposé** (P34). Code : `checkpointOf` et `checkpointSession`, même fichier. À ne pas confondre avec les révisions dues, qui reviennent selon la date.

- Un chapitre se termine par une révision mélangée. Le **dernier chapitre d’une étape** se termine par celle de toute l’étape, dix notions au plus, les moins sûres d’abord.
- Une question par notion, deux si trois notions ou moins. Les notions alternent.
- Un chapitre de moins de trois notions est complété avec celles des chapitres d’avant. S’il n’y a rien à mélanger, il n’y a pas de révision : c’est le cas du premier épisode d’échecs.
- **Rien n’est enregistré.** Une notion compte comme révisée si elle l’a été, où que ce soit, après la dernière leçon du chapitre ou de l’étape. Des révisions dues peuvent donc terminer une révision du parcours.
- Une erreur ne la fait pas recommencer : la notion devient `fragile` et revient le lendemain.
- Elle ne bloque rien. « Plus tard » choisit le chapitre suivant (`chapter`), et la révision reste dans le parcours. Elle est reproposée quand ce chapitre est fini.
- Une notion réussie au test rapide n’est pas reposée ici.

## Niveau estimé

**Proposé** (P32). Code : `packages/progress/src/level.ts`. Pour un cours dont les notions ont un `level`.

- Un niveau est **tenu** avec 70 % de réponses justes et deux questions au moins. Avec moins de deux questions, il est inconnu.
- L’estimation est le plus haut niveau tenu, sans niveau raté en dessous.
- `lastTest` retrouve le dernier test parmi les réponses enregistrées. Rien de plus n’est stocké : le résultat reste consultable, y compris pour un test fait avant cette version.

**Limite :** le test choisit ses questions pour trouver un point de départ, pas pour mesurer un niveau. Il pose souvent presque toutes ses questions sur un seul niveau.

## Prochaine séance

**Proposé** (P27, P99). `nextSession` renvoie une liste d’activités :

1. les révisions dues, celles qui attendent depuis le plus longtemps d’abord : 2 notions, 2 exercices chacune. D’autres s’y ajoutent si elles ne posent que des mots, tant que les révisions font 8 questions au plus. **Dès qu’une révision attend depuis 7 jours** (`LATE`) : 4 notions, et 16 questions au lieu de 8 ;
2. **une** leçon : la première qui a encore des exercices à faire, dans cet ordre : chapitre choisi (`chapter`), thèmes prioritaires (`focus`), puis les chapitres à partir de celui du point de départ (`start`). Quand les leçons d’un chapitre sont finies, sa [révision](#revisions-du-parcours) passe avant la leçon suivante, seule dans la séance ;
3. sans leçon ni révision, un entraînement facultatif.

- Sans point de départ choisi, un cours avec `stages` part de l’étape de la première leçon faite. Des leçons ajoutées avant ne renvoient donc personne au début : elles viennent à la fin.
- Une notion ratée à l’évaluation passe par sa leçon, jamais par une révision.
- Une erreur n’est pas reposée dans la foulée : la notion est `fragile` et revient le lendemain.
- Dans un chapitre, l’ordre ne change pas, même si l’évaluation conseille une notion du milieu : un dialogue a besoin de ses règles.

**Priorités** (D23, « Mes priorités » dans l’application) : `focus`, une liste de thèmes par cours. Une difficulté ou un besoin, comme un voyage.

**Le dernier choix gagne** (P30). Commencer un chapitre l’enregistre dans `chapter`, et il passe avant les thèmes. Enregistrer des thèmes efface `chapter`.

Une notion jamais vue dont un thème choisi a besoin (`requires`) passe juste avant lui, avec la raison `prepares`. **Un seul niveau :** en remontant tous les prérequis, un thème entraînerait la moitié du cours.

L’interface affiche le contenu de la séance et la raison du choix, issus de cette règle.

**Simulation** (26 décembre 2026, cours d’anglais, 30 jours, une séance par jour, 80 % de réussite la première fois puis 95 %) : 19 notions vues et 16 acquises. Avant les révisions du parcours : 22 et 18. Sans leçon garantie à chaque séance (P20) : 7 et 6. Ces taux sont supposés. Le cours entier demandait environ 65 séances, avant les 19 leçons de P44 et P46.

**Simulation de P94** (1er janvier 2027, mêmes taux, une séance par jour pendant 120 jours, puis deux). La nouvelle règle apprend autant, sans allonger les séances de plus d’une question :

| Après 120 jours | Avant | Avec P94 |
|---|---|---|
| Une séance par jour : notions vues, acquises | 64, 45 | 64, 55 |
| Retard le plus long d’une révision | 11 jours | 14 jours |
| Deux séances par jour : notions vues, acquises | 119, 89 | 119, 100 |
| Retard le plus long d’une révision | 11 jours | 10 jours |

Une seule suite de tirages au hasard par cas : ne pas lire les petits écarts. Une partie du gain vient du nouvel ordre des révisions, qui vaut pour tous les cours.

**Simulation de P99** (1er janvier 2027, `pnpm run courses:simulate --seeds 6`) : cours d’anglais de 254 leçons, 180 jours, deux séances par jour, 75 % de réussite la première fois puis 92 %. Moyenne de six tirages. « En attente » : notions dues le matin, du 121e au 180e jour.

| Règle | Retard le plus long (pire tirage) | En attente | Questions par séance, pendant les leçons | Cours fini au jour | Acquises |
|---|---|---|---|---|---|
| Avant : 2 notions, 8 questions | 34 jours | 98 | 16,6 | 136 | 112 |
| 3 notions, 12 questions, toujours | 18 jours | 78 | 19,0 | 136 | 129 |
| 4 notions, 16 questions, toujours | 10 jours | 52 | 21,7 | 136 | 143 |
| **4 notions, 16 questions, après 7 jours d’attente** | **11 jours** | **59** | **19,6** | **136** | **137** |
| Une séance sur deux en révision seule, après 7 jours d’attente (6 notions, 20 questions) | 9 jours | 57 | 17,2 | 173 | 129 |

- Avec une séance par jour, le retard le plus long passe de 43 à 17 jours, pour 4 questions de plus par séance. Avec 60 % puis 85 % de réussite, de 49 à 20 jours.
- Aux échecs, rien ne change : aucune révision n’attend plus de trois jours.
- **Limite :** une séance sur dix dépasse 28 questions, contre 24 avant. La plus longue ne change presque pas, environ 40 : une leçon avec une liste de mots et une lecture, plus deux listes à revoir.
- **Sur un an, les mots de P105 allongent l’attente** (un tirage, mêmes taux) : 27 jours au plus avec deux séances par jour, contre 19 avant ; 15 avec trois séances, contre 10. Sur 180 jours, rien ne change : 14 jours au plus.
- Ces taux sont supposés, et aucun élève n’a été mesuré. Une notion « en attente » n’est pas oubliée : sa date est seulement passée.

## Entraînement

**Proposé** (P59). Code : `packages/progress/src/training.ts`, écrans dans `apps/mobile/src/training.tsx` (`#practice`, `#theme/<cours>/<thème>`).

- `trainingSession` prend des notions déjà rencontrées, la moins sûre d’abord, et les mélange. Huit exercices ; une liste de mots ou un dialogue compte pour trois.
- **Jamais une étape dont la leçon n’a pas été faite,** sauf si la notion est validée par l’évaluation. Les phrases de `practice` viennent quand la règle est apprise.
- **Un groupe de thèmes** (`groups`, P74), comme la grammaire en anglais, a son entrée dans « Par exercice » : `trainingSession` sur toutes ses notions. Le nom vient du cours, jamais du code. Depuis le 28 décembre 2026, les 59 notions de grammaire publiées ont chacune quatre phrases de `practice`. Une nouvelle notion sans `practice` marche aussi : l’entraînement ne repose alors que les phrases de ses leçons.
- `trainingByType` reprend les étapes déjà faites d’un type, les plus anciennes d’abord. Pour `speaking`, il propose avant elles les phrases jamais dites d’une leçon déjà faite : la première fois, elles se répètent, ensuite elles se disent de mémoire.
- **« Conversation »** (P76) : `finishedDialogues` liste les dialogues joués jusqu’au bout dans une leçon, dans l’ordre du parcours. Écrans dans `apps/mobile/src/scenes.tsx` (`#scenes/<cours>`, `#scene/<cours>/<leçon>/<étape>`), avec `Replay`. **Rien n’est enregistré :** rejouer ne change ni l’état, ni les révisions.
- Les réponses ont `source: 'review'` : elles changent l’état et les révisions comme les autres.
- **Exception : `isRepeated`.** Une phrase `speaking` redite hors de sa leçon est ignorée par `courseProgress` et `checkpointOf`. Sinon, parler un jour où une notion est due repousserait sa révision au lendemain.
- Une leçon choisie dans un sujet n’enregistre rien dans `chapter` : le parcours ne bouge pas.

## Problèmes

**Décidé** (D34), règles proposées (P38). Code : `packages/progress/src/problems.ts`. Raisons : [recherche](./recherche-echecs#les-problemes).

- Une réponse a `source: 'problem'` et la `difficulty` du problème. **Elle ne change jamais l’état d’une notion**, ni les révisions, ni l’avancement.
- `problemLevel` estime la difficulté réussie une fois sur deux, depuis toutes les réponses. Rien n’est enregistré. **Ne jamais l’afficher :** ce n’est pas un Elo.
- Départ à 350, ou l’Elo saisi moins 300 (300 au moins). Un problème réussi avec un indice compte pour moitié.
- `nextProblem` choisit un problème à la fois : l’écart prévu, puis la notion vue il y a le plus longtemps dans la série. Après deux erreurs de suite, il descend de 400 points.
- **L’étiquette dit ce qu’est le problème, pas ce que l’on voulait.** « Défi » : au-dessus de l’estimation. « Facile » : 250 points dessous. S’il n’y a pas de vrai défi disponible, aucun n’est annoncé.
- Un problème facile déjà vu passe avant un nouveau trop dur.
- Un problème raté, ou réussi avec un indice, revient le lendemain, puis quatre jours après. Deux par série au plus, jamais en premier ni en dernier.
- « Plus facile » et « Plus difficile » changent le problème et décalent la série de 150 points. Ce n’est pas une réponse.
- Trois erreurs dans les cinq derniers essais d’une notion : la fin de série propose sa leçon.

## Mesure affichée

| `metric` | Valeur du tracé |
|---|---|
| `skills` | notions acquises / total |
| `rating` | `(valeur - start) / (target - start)` |

**Elo** (D21) : `packages/progress/src/rating.ts`. Saisi à la main, avec son site et sa cadence.

- La ligne ne relie que les Elo du **même site et de la même cadence** que le dernier saisi. Mélanger deux échelles dessinerait un progrès qui n’existe pas. Aucune conversion.
- Une deuxième saisie le même jour, pour la même origine, est une correction.
- La hauteur est bornée entre `start` et `target`. Le nombre affiché ne l’est jamais.
- Sans Elo saisi, le cours compte ses notions.
- L’Elo ne change ni les notions ni le prochain exercice.

Cette mesure sert au tracé de « Progression » pour un cours suivi avec un Elo. Sans Elo, l’écran n’a plus de tracé : la ligne montait vers un but que rien ne mesurait. Dans le code, l’état reste `fragile`. À l’écran, il devient « à retravailler » si la dernière réponse comptée est fausse (`missed`), sinon « à confirmer », voir `heldOf` dans `apps/mobile/src/words.ts`. « Apprendre » compte des leçons (P33). La maquette D se trompe sur ce point : sa petite ligne compte toujours les notions.

## Évaluation de niveau

**Décidé** (D52) pour le principe, 80 % et l’absence de blocage, **proposé** (P93, P96) pour le reste. Code : `packages/progress/src/assessment.ts`, écran `apps/mobile/src/assessment.tsx` (`#level/<cours>/<niveau>`). À ne pas confondre avec l’[évaluation de départ](#evaluation-de-depart), appelée « Test rapide ».

| Partie | Questions | Minimum (D53) |
|---|---|---|
| Grammaire | 14 | 10 |
| Mots | 14 | 10 |
| Comprendre : écoute et lecture | 12 | 8 |
| **Total** | **40** | **32, soit 80 %** |

- **Résultat :** de 28 à 31, ou une partie sous son minimum, c’est « Presque ». Moins de 28, « Pas encore ». On peut toujours continuer quand même.
- **Pourquoi 40 questions :** avec 10, quelqu’un qui sait répondre à 60 % passerait 17 fois sur 100. Avec 40, moins d’une fois.
- **Pourquoi un minimum par partie :** sans lui, une bonne grammaire cacherait un manque de mots. Avec ces minimums, celui qui sait 80 % des réponses passe environ 54 fois sur 100, celui qui en sait 90 %, 97 fois. C’est un calcul, avec des questions de même difficulté.
- **À vérifier avec de vrais élèves :** le seuil de 80 %, et la durée, environ 20 minutes.
- **Le dernier niveau a aussi la sienne** (D55, P106), même si B2 n’a aucune leçon. L’écran ne dit alors pas « passer à la suite », mais « retenu l’essentiel de ce niveau ». Réussie, elle annonce que la suite n’est pas encore écrite. L’accueil propose « Plus tard, réviser » à la place du niveau suivant.
- **Les questions ne sont dans aucune leçon**, voir [Questions d’évaluation](./format-cours#questions-d-evaluation). Un cours sans fichier de questions n’a pas d’évaluation.
- **Tirage** (`drawAssessment`) : d’abord les questions jamais posées, puis les plus anciennes. Dans une partie, chaque type d’exercice a la même part, et une notion ne revient que si les autres sont passées.
- **Un essai n’est pas enregistré à part.** Sa première réponse porte le tirage (`drawn`), et `assessmentRuns` retrouve les essais dans les réponses. On le reprend le jour même ou le lendemain. Ensuite, c’est un nouvel essai.
- **Un essai terminé par jour** (`canRetry`).
- **Ni correction ni aide** (`exam` dans `StepView`), et le texte d’une écoute n’est jamais montré.
- **Sans écoute** (pas de voix, ou « Je ne peux pas écouter maintenant »), toutes les écoutes restantes sont retirées ensemble : réponse `skipped`, avec `assisted`, qui ne compte nulle part. Les seuils gardent leurs proportions, arrondis au-dessus.
- Les réponses, avec `source: 'assessment'`, comptent dans l’état de la notion, sous la leçon citée par la question. Une question sur un mot (`words`) ne compte que pour ce mot, si sa liste a été vue. Une erreur sur une notion jamais apprise mène à sa leçon, pas à une révision. **Comme le test rapide, elle ne marque aucune leçon comme faite** (`isTest`).
- **Place dans le parcours** (`assessmentDue`) : proposée après les leçons et la révision du niveau, tant que rien n’est commencé ni choisi plus loin. Elle reste ensuite dans le parcours et dans « Progression ». On peut la passer à tout moment.

## Sauvegarde

Code : `packages/progress/src/backup.ts`. Un fichier JSON avec les réponses, les cours suivis, les priorités, le chapitre choisi, les Elo saisis et le réglage des sons.

- L’import **ajoute** les réponses absentes, reconnues par leur `id`. Il n’efface rien, et peut être refait sans effet.
- Un fichier non reconnu ne change rien.
- Le réglage des sons et le choix de la correction restent ceux du téléphone. Absents d’un ancien fichier, les sons sont actifs.
- Changer la forme du fichier demande une nouvelle `version`, et de savoir encore lire l’ancienne. La version 2 ajoute les réponses aux problèmes. La version 3 ajoute les réponses aux évaluations de niveau. Les versions 1 et 2 se lisent toujours. Un champ facultatif qu’une ancienne application peut ignorer, comme `words`, ne demande pas de nouvelle version.

## Mémoire

Deux sources à ne pas mélanger :

- **calculée** : erreurs répétées sur une même notion, sans IA ;
- **générée** : constat rédigé par l’IA, marqué comme tel.

Les deux sont lisibles et effaçables. Effacer un constat ne supprime pas les réponses. Il faut donc retenir qu’il a été effacé, sinon il réapparaît au calcul suivant.

## Cas testés

Dans `packages/progress/src/*.test.ts`. Ajouter un cas avant de changer une règle.
