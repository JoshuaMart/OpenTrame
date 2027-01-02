# Relecture

**Décidé :** les leçons sont relues par des pairs, et tout passe par GitHub. Il n’y a pas d’éditeur à part.

Aucune personne n’a encore relu les leçons. C’est l’aide la plus utile aujourd’hui.

## Signaler une erreur

Dans une leçon, le badge « IA » en haut ouvre « Signaler une erreur ». Le lien mène à un message GitHub déjà rempli avec le nom de l’exercice. Il reste à dire ce qui ne va pas. Il faut un compte GitHub.

## Corriger soi-même

Chaque leçon est un fichier texte, dans `content/courses`. Il se modifie directement sur le site de GitHub, sans rien installer :

1. Ouvrir le fichier de la leçon et toucher le crayon.
2. Corriger le texte, puis proposer la modification.
3. La proposition est relue avant d’être acceptée.

L’historique garde chaque version : on peut toujours revenir en arrière.

## Ajouter une leçon

1. Copier une leçon proche dans `content/courses/english-fr/lessons`, par exemple `since-or-for.yaml`. Le nom du fichier est aussi son `id`, et ne change plus ensuite.
2. Écrire la leçon : [une seule idée, et une explication pour chaque erreur](./cours#ce-qu-une-bonne-lecon-contient). Mettre son nom dans `authors`, et `ai: true` si une IA a aidé.
3. Ajouter cet `id` à la liste `lessons` d’une notion, dans `content/courses/english-fr/course.yaml`. Sa place décide quand la leçon arrive dans le parcours.
4. Lancer `pnpm run courses:check`, qui donne la ligne de chaque erreur. Il faut avoir [installé le projet](./technique#lancer-depuis-le-code).
5. Proposer la modification sur GitHub.

Tous les types d’exercices sont dans le [format des cours](/agents/format-cours).

## Relire sans GitHub

Un professeur peut envoyer ses remarques au mainteneur, qui fait les corrections. Son nom n’est ajouté à la leçon qu’avec son accord.

## Valider une leçon

**Proposé :**

1. **Contrôle automatique.** `pnpm run courses:check` cherche les oublis : une seule bonne réponse, une explication pour chaque erreur prévue.
2. **Premier accord**, par n’importe quel relecteur.
3. **Deuxième accord**, par un relecteur reconnu. Les critères restent à choisir.

Le contrôle trouve les oublis, pas les explications fausses. La relecture humaine reste indispensable.

Une leçon relue porte le nom de ses relecteurs. Une relecture par une IA ne compte pas.

## Le plus difficile

Il n’y a pas encore de relecteurs. Il faudra en trouver au moins un, à l’aise en anglais.
