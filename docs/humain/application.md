# Application mobile

C’est là que l’on apprend. **Décidé :** l’application est mobile, l’éditeur de cours est sur le web.

## Où en est-elle ?

| Prêt | Pas encore |
|---|---|
| Choisir un cours et son point de départ | [Tests de niveau d’anglais](./niveau) |
| Test rapide, « Je connais déjà », choix des priorités | Prononciation et écoute |
| Présentation en cinq écrans, accueil, épisodes, liste des cours | Autres réglages (rappels, taille du texte) |
| Leçons d’anglais et d’échecs, dialogues à compléter | Ce que l’application a retenu |
| Niveau estimé et correction à la fin du test rapide | |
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
| **Accueil** | Retrouver la scène en cours et lancer la séance |
| **Épisodes** | Voir tous les épisodes, sa progression, et en choisir un autre |
| **Épisode** | Voir ses leçons, en faire une, ou dire « Je connais déjà » |
| **Cours** | Ajouter un cours, en arrêter un |
| **Réglages** | Sauvegarder sa progression, la remettre à zéro, ou revoir la présentation |
| **Profs** | Découvrir les professeurs qui écrivent les cours. Absent de la première version |
| **Exercice** | Répondre, comprendre son erreur, recommencer |
| **Résultat du test** | Voir son niveau estimé et la correction de chaque réponse. On peut y revenir depuis l’accueil |
| **Fin de séance** | Découvrir la suite de l’histoire, puis continuer ou s’arrêter |

## L’histoire

**Décidé.** On apprend en vivant une histoire. C’est ce qui donne envie de revenir : on veut connaître la suite.

- **En anglais,** vous êtes Camille Martin. Emma, Ben, Grace et d’autres vous parlent, dans vingt situations.
- **Aux échecs,** vous entrez dans un club. Chaque habitué a son point fort ou son point faible.
- **Une erreur a une conséquence.** Si vous dites *I’m a dog* au lieu de *I have a dog*, le voisin s’étonne. L’explication en français suit toujours.
- **À la fin d’un dialogue,** une phrase annonce la suite. Rien n’est perdu si l’on revient dans un mois.

L’histoire a été écrite avec l’IA et aucune personne ne l’a encore relue. Dans une leçon, un petit badge « IA » le rappelle. Le toucher donne le détail et permet de signaler une erreur.

Un cours sans histoire fonctionne aussi, avec des personnages choisis automatiquement.

## Les chapitres

**Proposé.** Un cours est découpé en chapitres courts, chacun avec un but. À l’écran, un chapitre est un **épisode**.

- **En anglais,** un but est une situation : se présenter, prendre le train, commander au restaurant. Le chapitre contient les règles utiles, puis les dialogues qui s’en servent.
- **Aux échecs,** chaque notion est un chapitre.
- Les notions qui ne servent à aucune situation sont dans « Pour aller plus loin », par thème.

La petite ligne de l’accueil suit l’épisode en cours. Chaque leçon la fait donc avancer. Le chemin complet se trouve dans « Épisodes ».

On peut changer de chapitre à tout moment. Le chapitre choisi devient celui de l’accueil.

## La séance

**Proposé.** Un seul bouton lance quelques questions à revoir, puis une leçon. À la fin, « Continuer » enchaîne sur la suite sans repasser par l’accueil.

## L’accueil

**Décidé :** il doit rester clair avec un seul cours comme avec six.

- Le cours du moment est affiché en grand, avec sa scène et **une seule action**.
- Les autres cours tiennent sur une ligne chacun. Toucher une ligne met ce cours en grand.
- Avec un seul cours, rien ne laisse penser qu’il en manque un.
- Une phrase dit ce que contient la séance, et pourquoi.

## Règles importantes

- Arrêter un cours ne supprime jamais la progression.
- Seul « Remettre à zéro », dans Réglages, efface tout. Une confirmation dit ce qui sera perdu et propose d’abord une copie. L’application recommence ensuite comme à la première ouverture.
- La barre du bas ne contient aucune matière, pour accueillir n’importe quel cours.
- Un cours jamais commencé a son propre affichage, sans fausse progression.

Le parcours du premier usage est décrit dans [Premier lancement](./premier-lancement).

## À améliorer

- Avec six cours, l’accueil est long et l’ordre n’est pas modifiable.
- Une règle a souvent trois exercices. Les mêmes questions reviennent donc en révision, tant que d’autres ne sont pas écrites.
- L’histoire n’a pas encore été essayée sur un téléphone, ni par un vrai débutant.
- Les leçons de règles sont peu mises en scène : un visage, mais pas de situation.
