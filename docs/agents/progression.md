# Modèle de progression

**Proposé** (P9, P10, P13, P14, P19, P20). **Le code est la référence :** `packages/progress`.

## Principe

On enregistre les réponses, jamais l’état. L’état est recalculé par une fonction pure. Changer un seuil ne demande alors aucune migration.

Type `Attempt` : `packages/progress/src/attempt.ts`. Calcul : `state.ts` et `course.ts`, dans le même dossier.

`Attempt` est en ajout seul. Une correction de cours ne modifie pas les réponses passées.

## Ce qui compte

- Une réponse avec `assisted` ou `retry` est enregistrée, mais ne compte pas comme une réussite.
- Lire une explication ne crée pas de réponse.

## Calcul de l’état

1. Aucune réponse : `unseen`.
2. La série de réussites en cours compte au moins 3 réponses, sur au moins 2 jours différents : `mastered`.
3. Sinon : `fragile`.

Compter les jours de **toute la série**, pas des 3 dernières réponses. Une séance a souvent 3 exercices : les 3 dernières réponses tombent alors le même jour, et rien ne serait jamais acquis.

Une erreur en révision fait donc repasser la notion à `fragile`. C’est voulu.

Le jour est celui du fuseau de l’appareil au moment de la réponse. Ne pas le recalculer en UTC : une séance à minuit changerait de jour.

## Évaluation de départ

Affichée « Test rapide » dans l’application. **Elle ne mesure pas un niveau**, voir [Niveau et lacunes](./niveau-et-lacunes).

Code : `packages/progress/src/placement.ts`. Sert au premier lancement d’un cours, et au bouton « Je connais déjà » pour une seule notion.

- Les questions viennent des exercices du cours. Il n’y a pas de contenu séparé.
- Une notion est **réussie** après 2 réponses justes à 2 exercices différents. Une seule erreur suffit à la dire « à travailler ».
- 10 questions au plus. Après une réussite, on va plus loin dans le cours. Après une erreur, on revient. S’il reste de la place, toutes les notions sont testées.
- **Ni correction ni aide pendant l’évaluation** (`exam` dans `StepView`) : l’explication du premier exercice donnerait la réponse du deuxième.
- Les réponses, avec `source: 'placement'`, comptent comme les autres. La même règle donne `fragile`, puis `mastered` après une réussite un autre jour. **Aucun cas particulier dans le calcul de l’état.**
- **Une question d’évaluation n’enseigne rien.** Elle ne marque pas l’exercice comme fait : une notion ratée commence par sa leçon et son explication.
- « Je ne sais pas » est une réponse fausse, enregistrée avec `answer: 'unknown'`. Une notion jamais posée reste `unseen`.
- Point de départ conseillé : la première notion ratée, sinon la première qui n’a pas été testée. Avec plus de cinq notions, 10 questions ne suffisent pas à toutes les tester. **Le cours d’anglais en a 27 avec des leçons (26 décembre 2026) :** la plupart restent « Pas évaluée ». À revoir avec le test court (P21).
- Arrêter en cours de route garde les réponses déjà données. Une seule bonne réponse ne permet pas de conclure.

Choisir une notion soi-même ne crée aucune réponse. On enregistre seulement le point de départ, et les notions sautées restent `unseen`. Le prochain exercice part de ce point, puis revient aux notions sautées à la fin.

**Anglais :** les notions ne sont pas strictement ordonnées. Ne pas déduire qu’une notion est connue parce qu’une notion plus loin est réussie.

**Échecs :** l’Elo saisi ne marque aucune notion comme réussie. Il fixera la difficulté des puzzles quand il y en aura.

## Révisions

- Une notion `fragile` revient le lendemain : il lui faut une réussite un autre jour.
- Pour une notion `mastered`, `ts-fsrs` (licence MIT) calcule la date, par **notion** et non par exercice. Une journée compte pour une révision, réussie si toutes ses réponses comptées sont justes.
- La date sert à choisir l’exercice. Elle ne change pas l’état affiché : une notion acquise dont la révision est en retard reste acquise jusqu’à la réponse.

## Prochain exercice

Dans cet ordre (`nextActivity`) :

1. une révision due, la plus ancienne d’abord, ou la leçon si la notion n’a été que ratée à l’évaluation ;
2. la suite d’une notion commencée : leçon non finie, reprise au premier exercice sans réponse, ou leçon suivante ;
3. une notion fragile avec moins de 3 réussites de suite, ou 2 après une évaluation ;
4. la première notion `unseen` à partir du point de départ, puis les notions sautées ;
5. sinon, un entraînement facultatif.

**Priorités** (D23, « Mes priorités » dans l’application) : `focus`, une liste de thèmes par cours. Une difficulté ou un besoin, comme un voyage. Les étapes 2 à 4 se font d’abord sur ces thèmes, puis sur les autres. Une révision due reste toujours première : sinon, ce qui est déjà appris s’oublierait.

Une notion jamais vue dont un thème choisi a besoin (`requires`) passe juste avant lui, avec la raison `prepares`. **Un seul niveau :** en remontant tous les prérequis, un thème entraînerait la moitié du cours.

L’interface affiche la raison du choix, issue de cette règle.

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

La même mesure sert au grand tracé **et** à la petite ligne des autres cours. La maquette D se trompe sur ce point : sa petite ligne compte toujours les notions.

## Sauvegarde

Code : `packages/progress/src/backup.ts`. Un fichier JSON avec les réponses, les cours suivis, les priorités et les Elo saisis.

- L’import **ajoute** les réponses absentes, reconnues par leur `id`. Il n’efface rien, et peut être refait sans effet.
- Un fichier non reconnu ne change rien.
- Changer la forme du fichier demande une nouvelle `version`, et de savoir encore lire l’ancienne.

## Mémoire

Deux sources à ne pas mélanger :

- **calculée** : erreurs répétées sur une même notion, sans IA ;
- **générée** : constat rédigé par l’IA, marqué comme tel.

Les deux sont lisibles et effaçables. Effacer un constat ne supprime pas les réponses. Il faut donc retenir qu’il a été effacé, sinon il réapparaît au calcul suivant.

## Cas testés

Dans `packages/progress/src/*.test.ts`. Ajouter un cas avant de changer une règle.
