# Cours

Un cours est un ensemble de notions à maîtriser, avec les leçons qui les enseignent.

## Comment c’est organisé

| Élément | Exemple |
|---|---|
| **Cours** | Anglais pour francophones |
| **Notion** | *Since, for, ago* |
| **Leçon** | *Since ou for ?* |
| **Étape** | Une explication ou un exercice |

La **notion** est l’unité importante : c’est elle qui devient acquise ou à retravailler, et c’est elle que l’on révise.

## Ce qu’une bonne leçon contient

- Une seule idée principale.
- Une explication courte.
- Des exercices qui demandent de chercher la réponse.
- **Une explication pour chaque erreur prévisible**, qui part de l’erreur précise.
- Des phrases que l’on dirait à voix haute à un ami, sans jargon.
- Les noms de l’auteur et des relecteurs.

## À quoi ressemble un exercice

**Décidé.** Un cours est un dossier de fichiers texte. Voici un exercice réel :

```yaml
- id: since-monday
  type: gap-choice
  before: He has been ill
  after: Monday.
  translation: Il est malade depuis lundi.
  options:
    - text: since
      correct: true
      feedback: "Lundi, c’est le jour où tout a commencé : since."
    - text: for
      feedback: "For attend une durée, comme for three days. Lundi, c’est le début : since."
```

## Les premières leçons

Elles sont dans le dossier `content/courses`. L’IA les a écrites. D’autres agents IA les ont relues et corrigées, mais **aucune personne ne les a encore relues**.

| Cours | Notions | Leçons | Exercices |
|---|---|---|---|
| **Anglais**, le passé | Prétérit, present perfect, *since / for / ago* | 5 | 12 |
| **Anglais**, les adverbes | Fréquence, manière, place, *very / too / enough*, *still / already / yet* | 9 | 27 |
| **Anglais**, se présenter | *Be*, être ou avoir, présent simple, puis quatre dialogues | 6 | 13 |
| **Anglais**, famille | Nombres, famille, *his / her*, *’s*, pluriel, adjectifs, puis un dialogue | 7 | 19 |
| **Anglais**, journée | Heure, travail, *don’t*, réponses courtes, *be + -ing*, *because / so*, puis un dialogue | 7 | 20 |
| **Anglais**, logement | Maison, *a / an / the*, *me / him / them*, puis un dialogue | 4 | 10 |
| **Anglais**, pharmacie | Corps et santé, *was / were*, puis un dialogue | 3 | 7 |
| **Anglais**, nourriture | Deux listes de mots, avant le restaurant | 1 | 2 |
| **Anglais**, chemin et train | Questions, *in / on / at*, impératif, puis quatre dialogues | 8 | 21 |
| **Anglais**, hôtel et aéroport | *There is*, *can*, *have to*, puis quatre dialogues | 6 | 14 |
| **Anglais**, café et restaurant | *Some / any*, *would like*, *could you*, puis cinq dialogues | 6 | 14 |
| **Anglais**, achats | *This / that*, *much / many*, comparatif, puis quatre dialogues | 7 | 16 |
| **Anglais**, week-end et projets | Questions au passé, *going to*, *will*, puis quatre dialogues | 7 | 15 |
| **Échecs**, première partie | Déplacements, échec, mat et pat, roque, promotion, prise en passant | 8 | 18 |
| **Échecs**, ne plus rien donner | Valeur des pièces, pièces en prise, protéger, mats simples, parer un mat | 10 | 25 |
| **Échecs**, gagner du matériel | Fourchettes, clouages, supprimer un défenseur | 6 | 16 |
| **Échecs**, finir la partie | Mat du couloir, mat en deux coups, roi et pion, débuter une partie | 8 | 17 |

## Vérifier un cours

```bash
pnpm run courses:check
```

La commande indique le fichier et la ligne de chaque problème : explication oubliée, deux bonnes réponses, coup d’échecs impossible, autre coup aussi bon que la solution. **Elle ne sait pas si une explication est vraie :** c’est le rôle de la relecture.

## Ajouter une matière

**Décidé :** le projet doit être modulaire.

- Si elle utilise des exercices déjà connus, il suffit d’écrire le cours.
- Si elle demande un nouveau type d’exercice, comme l’échiquier, il faut aussi du code.

## Proposer un cours

**Décidé :** on peut passer par le code ou par une [interface web](./editeur). Les deux donnent le même fichier et suivent la même relecture.
