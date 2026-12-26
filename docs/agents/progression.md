# Modèle de progression

**Proposé** (P9, P10, P13, P14, P19, P20). **Le code est la référence :** `packages/progress`. L’évaluation de départ n’est pas encore écrite.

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

Sert au premier lancement d’un cours et au bouton « Je connais déjà ».

- Les questions viennent des exercices du cours. Il n’y a pas de contenu séparé.
- Une notion est **réussie** après 2 réponses justes à 2 exercices différents. Une notion évaluable a donc au moins 2 exercices.
- Ces 2 réponses, avec `source: 'placement'`, comptent comme les autres. La même règle donne alors `fragile`, puis `mastered` après une réussite un autre jour. **Aucun cas particulier dans le calcul.**
- « Je ne sais pas » est une réponse fausse, enregistrée comme telle. Une notion jamais posée reste `unseen`.
- La première révision d’une notion réussie est prévue dès le lendemain.
- Point de départ conseillé : la première notion du parcours qui n’est pas réussie.
- Arrêter en cours de route garde les réponses déjà données.

Choisir une notion soi-même ne crée aucune réponse. On enregistre seulement le point de départ, et les notions sautées restent `unseen`. Le prochain exercice part de ce point, puis revient aux notions sautées à la fin.

**Anglais :** les notions ne sont pas strictement ordonnées. Ne pas déduire qu’une notion est connue parce qu’une notion plus loin est réussie.

**Échecs :** l’Elo saisi fixe la difficulté des premiers puzzles. Il ne marque aucune notion comme réussie.

## Révisions

- Une notion `fragile` revient le lendemain : il lui faut une réussite un autre jour.
- Pour une notion `mastered`, `ts-fsrs` (licence MIT) calcule la date, par **notion** et non par exercice. Une journée compte pour une révision, réussie si toutes ses réponses comptées sont justes.
- La date sert à choisir l’exercice. Elle ne change pas l’état affiché : une notion acquise dont la révision est en retard reste acquise jusqu’à la réponse.

## Prochain exercice

Dans cet ordre (`nextActivity`) :

1. une révision due, la plus ancienne d’abord ;
2. une leçon commencée et non finie, reprise au premier exercice sans réponse ;
3. une notion fragile avec moins de 3 réussites de suite ;
4. la première notion `unseen` à partir du point de départ, puis les notions sautées ;
5. sinon, un entraînement facultatif.

L’interface affiche la raison du choix, issue de cette règle.

## Mesure affichée

| `metric` | Valeur du tracé |
|---|---|
| `skills` | notions acquises / total |
| `rating` | `(valeur - start) / (target - start)` |

Le tracé `rating` attend la saisie de l’Elo (O4). D’ici là, le cours d’échecs compte ses notions et n’affiche aucun Elo.

La même mesure sert au grand tracé **et** à la petite ligne des autres cours. La maquette D se trompe sur ce point : sa petite ligne compte toujours les notions.

## Mémoire

Deux sources à ne pas mélanger :

- **calculée** : erreurs répétées sur une même notion, sans IA ;
- **générée** : constat rédigé par l’IA, marqué comme tel.

Les deux sont lisibles et effaçables. Effacer un constat ne supprime pas les réponses. Il faut donc retenir qu’il a été effacé, sinon il réapparaît au calcul suivant.

## Cas testés

Dans `packages/progress/src/progress.test.ts`. Ajouter un cas avant de changer une règle.
