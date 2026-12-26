# Application mobile

C’est là que l’on apprend. **Décidé :** l’application est mobile, l’éditeur de cours est sur le web.

## Où en est-elle ?

| Prêt | Pas encore |
|---|---|
| Choisir un cours et son point de départ | [Tests de niveau d’anglais](./niveau) |
| Test rapide, « Je connais déjà », choix des priorités | Prononciation et écoute |
| Accueil, parcours par chapitres, liste des cours | Réglages |
| Leçons d’anglais et d’échecs, dialogues à compléter | Ce que l’application a retenu |
| Notions acquises ou fragiles, révisions | |
| Elo saisi à la main, avec sa ligne | |
| Progression sur le téléphone, avec une copie dans un fichier | |

Pour l’essayer dans un navigateur :

```bash
pnpm run app:dev
```

## Les écrans

| Écran | Ce qu’on y fait |
|---|---|
| **Accueil** | Voir le chapitre en cours et lancer la séance |
| **Parcours** | Voir tous les chapitres, et en choisir un autre |
| **Chapitre** | Voir ses leçons, en faire une, ou dire « Je connais déjà » |
| **Cours** | Ajouter un cours, en arrêter un, sauvegarder sa progression |
| **Profs** | Découvrir les professeurs qui écrivent les cours. Absent de la première version |
| **Exercice** | Répondre, comprendre son erreur, recommencer |
| **Fin de séance** | Voir ce qui a avancé, puis continuer ou s’arrêter |

## Les chapitres

**Proposé.** Un cours est découpé en chapitres courts, chacun avec un but.

- **En anglais,** un but est une situation : se présenter, prendre le train, commander au restaurant. Le chapitre contient les règles utiles, puis les dialogues qui s’en servent.
- **Aux échecs,** chaque notion est un chapitre.
- Les notions qui ne servent à aucune situation sont dans « Pour aller plus loin », par thème.

La ligne de l’accueil suit le chapitre en cours. Chaque leçon la fait donc avancer. Le chemin complet se trouve dans « Parcours ».

On peut changer de chapitre à tout moment. Le chapitre choisi devient celui de l’accueil.

## La séance

**Proposé.** Un seul bouton lance quelques questions à revoir, puis une leçon. À la fin, « Continuer » enchaîne sur la suite sans repasser par l’accueil.

## L’accueil

**Décidé :** il doit rester clair avec un seul cours comme avec six.

- Le cours du moment est affiché en grand, avec son chapitre et **une seule action**.
- Les autres cours tiennent sur une ligne chacun. Toucher une ligne met ce cours en grand.
- Avec un seul cours, rien ne laisse penser qu’il en manque un.
- Une phrase dit ce que contient la séance, et pourquoi.

## Règles importantes

- Arrêter un cours ne supprime jamais la progression.
- La barre du bas ne contient aucune matière, pour accueillir n’importe quel cours.
- Un cours jamais commencé a son propre affichage, sans fausse progression.

Le parcours du premier usage est décrit dans [Premier lancement](./premier-lancement).

## À améliorer

- Avec six cours, l’accueil est long et l’ordre n’est pas modifiable.
- Une règle a souvent trois exercices. Les mêmes questions reviennent donc en révision, tant que d’autres ne sont pas écrites.
- Le nouveau parcours n’a pas encore été essayé sur un téléphone, ni par un vrai débutant.
