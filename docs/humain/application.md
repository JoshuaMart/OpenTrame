# Application mobile

C’est là que l’on apprend. **Décidé :** l’application est mobile, l’éditeur de cours est sur le web.

## Où en est-elle ?

| Prêt | Pas encore |
|---|---|
| Choisir un cours et son point de départ | [Tests de niveau d’anglais](./niveau) |
| Test rapide, « Je connais déjà », choix des priorités | Conversation à voix haute sans objectif : une version guidée existe [à chaque épisode](./ia#la-conversation) |
| Présentation en cinq écrans, parcours, progression, liste des cours | Autres réglages (rappels, taille du texte) |
| Leçons d’anglais et d’échecs, dialogues à compléter, vocabulaire | Ce que l’application a retenu |
| Niveau estimé et correction à la fin du test rapide | |
| [Évaluations des niveaux A1, A2 et B1](#les-niveaux-et-les-revisions) en anglais, à la fin de chaque niveau | Leçons d’anglais B2 |
| Bouton pour écouter les phrases anglaises, exercices d’écoute, phrases à répéter et leur correction en option | |
| Messages, affiches et courriels à lire, avec des questions | |
| Notions acquises, à confirmer ou à retravailler, révisions | |
| Elo saisi à la main, avec sa ligne | |
| [Problèmes d’échecs](./echecs#les-problemes) adaptés au niveau | |
| Entraînement libre, par type d’exercice ou par sujet | |
| Progression sur le téléphone, avec une copie dans un fichier | |

Pour l’essayer dans un navigateur :

```bash
pnpm run app:dev
```

## Les écrans

| Écran | Ce qu’on y fait |
|---|---|
| **Apprendre** | Voir où l’on en est dans le cours, lancer la leçon du moment, suivre le parcours |
| **S’entraîner** | Réviser, travailler un type d’exercice, ou choisir un sujet |
| **Progression** | Voir ce que l’on sait, ce qui revient et quand, son niveau |
| **Épisode** | Voir ses leçons, en faire une, ou dire « Je connais déjà » |
| **Changer de cours** | Changer de cours, en ajouter un, en mettre un en pause. On l’ouvre avec « Changer », en haut |
| **Réglages** | Sauvegarder sa progression, choisir ses thèmes prioritaires, couper les sons, chercher une mise à jour, revoir la présentation, ou tout remettre à zéro |
| **Profs** | Découvrir les professeurs qui écrivent les cours. Absent de la première version |
| **Problèmes** | Résoudre six positions d’échecs, puis voir ce qu’il fallait trouver |
| **Exercice** | Répondre, comprendre son erreur, recommencer |
| **Résultat du test** | Voir son niveau estimé et la correction de chaque réponse. On peut y revenir depuis « Progression » |
| **Fin de séance** | Découvrir la suite de l’histoire, puis continuer ou s’arrêter |

## L’histoire

**Décidé.** On apprend en vivant une histoire. C’est ce qui donne envie de revenir : on veut connaître la suite.

- **En anglais,** vous êtes Camille Martin. Emma, Ben, Grace et d’autres vous parlent, dans dix-neuf épisodes.
- **Aux échecs,** vous entrez dans un club. Chaque habitué a son point fort ou son point faible. Les deux dernières étapes préparent un tournoi.
- **Une erreur a une conséquence.** Si vous dites *I’m a dog* au lieu de *I have a dog*, le voisin s’étonne. L’explication en français suit toujours.
- **À la fin d’un dialogue,** une phrase annonce la suite. Rien n’est perdu si l’on revient dans un mois.

L’histoire a été écrite avec l’IA et aucune personne ne l’a encore relue. Dans une leçon, un petit badge « IA » le rappelle. Le toucher donne le détail et permet de signaler une erreur.

Un cours sans histoire fonctionne aussi, avec des personnages choisis automatiquement.

## Les chapitres

**Proposé.** Un cours est découpé en chapitres courts, chacun avec un but. À l’écran, un chapitre est un **épisode**.

- **En anglais,** un but est une situation : se présenter, prendre le train, commander au restaurant. Le chapitre contient les règles utiles, puis les dialogues qui s’en servent.
- **Aux échecs,** chaque notion est un chapitre.
- Les notions qui ne servent à aucune situation ont leurs propres épisodes, par thème, à la fin de leur niveau.

Dans « Apprendre », une suite de points montre les leçons de l’épisode en cours. Chaque leçon en remplit un. Le parcours complet est juste en dessous, avec « Vous êtes ici ».

On peut changer de chapitre à tout moment. Le chapitre choisi devient celui que propose « Apprendre ».

## La séance

**Proposé.** Un seul bouton lance quelques questions à revoir, puis une leçon. À la fin, « Continuer » enchaîne sur la suite sans repasser par « Apprendre ».

## Les menus

**Proposé.** Chaque onglet répond à une seule question.

| Onglet | Question | Ce que l’on compte |
|---|---|---|
| **Apprendre** | Où j’en suis, et que faire maintenant ? | Les **leçons** faites |
| **S’entraîner** | Qu’est-ce que je veux travailler ? | Les **exercices** de la séance |
| **Progression** | Qu’est-ce que je sais vraiment ? | Les **notions** acquises, à confirmer, à retravailler |
| **Réglages** | Comment régler l’application ? | |

- **On ne mélange pas les deux comptes.** Une leçon faite le reste. Une notion acquise peut redevenir à retravailler.
- **« Progression » ne montre que ce que l’on a déjà vu.** Le reste est dans « Apprendre ». En haut, le niveau en cours, avec les mots, les écoutes, les lectures, les phrases dites, les conversations et les phrases déjà travaillés. Puis ce qu’il faut revoir, et le détail par situation.
- **« Apprendre » garde une seule action principale**, visible sans défiler. Au-dessus, le cours entier. En dessous, le parcours.
- **On change de cours à un seul endroit :** « Changer », en haut de l’écran. Un onglet de plus ferait doublon.
- **La position dans le parcours** (« Épisode 2 sur 8, leçon 4 sur 8 ») est sur l’accueil et à la fin de la leçon. **Pendant la leçon, on voit seulement où l’on en est dans la leçon :** « 3 sur 6 », et une barre avec une case par chose à répondre. Chaque réplique d’un dialogue compte.
- **Dans un dialogue, la question et les réponses sont visibles ensemble**, sans défiler. L’image prend la place qui reste.
- **Répondre ne fait rien bouger :** le mot, la phrase ou la question reste à sa place quand la correction s’affiche. Dans un dialogue, le personnage glisse sous sa nouvelle réplique au lieu de sauter. Un texte trop long pour l’écran défile doucement jusqu’à la correction.
- Une raison n’est donnée que si la leçon proposée n’est pas simplement la suivante.

## S’entraîner

**Proposé.** « Apprendre » suit le parcours. « S’entraîner » laisse choisir.

| Partie | Ce qu’on y trouve |
|---|---|
| **À revoir aujourd’hui** | Ce qui revient ce jour-là. S’il n’y a rien : « Un peu de tout », en commençant par le moins sûr |
| **Par exercice** | La grammaire, la conversation, parler, reconnaître les sons, écouter, lire, ou les problèmes d’échecs |
| **Par sujet** | Le présent, les adverbes, la vie courante, la tactique… En anglais, les sujets de grammaire sont rangés ensemble |

**« Grammaire »** mélange huit exercices sur les règles déjà vues, en commençant par les moins sûres. Chaque règle a au moins sept exercices, dont quatre phrases gardées pour l’entraînement et les révisions. À force de s’entraîner sur une seule règle, les mêmes phrases finissent par revenir.

**« Conversation »** réunit, par épisode, une [conversation libre avec une IA](./ia#la-conversation) et les dialogues déjà terminés. On choisit un dialogue et on le rejoue à voix haute, de mémoire : l’autre personne parle, on répond, puis on voit la bonne réplique. C’est sans IA. Avec la [correction](./anglais#se-faire-corriger) activée, chaque réplique est écoutée comme dans une leçon. Rien ne compte dans la progression.

Dans un sujet, on voit ce que l’on connaît déjà et ce qui reste à découvrir. On peut :

- **s’entraîner sur tout le sujet,** environ huit exercices, avec des phrases nouvelles quand la règle est apprise ;
- **s’entraîner sur une seule notion ;**
- **faire une leçon en avance.** L’application dit s’il vaut mieux en faire une autre avant. Le parcours ne change pas.

Les réponses comptent comme des révisions. **Redire une phrase à voix haute, cette fois sans la lire, ne compte pas :** ce qui était à revoir le reste.

Les thèmes prioritaires, qui changent l’ordre du parcours, sont dans les Réglages.

## Les niveaux et les révisions

**Décidé** (D31) : le parcours suit les niveaux. Les règles exactes sont proposées.

| Cours | Étapes |
|---|---|
| Anglais | A1 (9 épisodes), A2 (9 épisodes), B1 (10 épisodes) |
| Échecs | Première partie (3 épisodes), Ne plus rien donner (5), Gagner du matériel (4), Finir la partie (4), puis deux étapes d’ouvertures : Avec les Blancs (5), Avec les Noirs (6) |

- **Chaque leçon d’anglais affiche son niveau.** Les épisodes vont du plus facile au plus difficile.
- **Un épisode se termine par une révision** qui mélange ses notions. Le dernier d’un niveau se termine par la révision de tout le niveau, dix questions au plus.
- **Chaque épisode d’anglais a aussi une [conversation avec une IA](./ia#la-conversation)**, facultative.
- **Rien n’est bloqué.** On peut passer une révision : elle reste dans le parcours et revient plus tard.
- **Après la révision des niveaux A1, A2 et B1 vient une évaluation** de 40 questions nouvelles : grammaire, mots, écoute et lecture. Il faut 32 bonnes réponses, et un minimum dans chaque partie. Les corrections viennent à la fin, avec les épisodes à revoir. Le résultat ne bloque jamais : on peut continuer quand même, et réessayer dès le lendemain avec d’autres questions. Après B1, rien ne suit encore : les leçons B2 ne sont pas écrites. Parler n’est pas évalué. Aucun professeur n’a encore relu les questions.
- **Finir les leçons A1 ne veut pas dire « avoir le niveau A1 ».** Il manque des leçons, et personne n’évalue votre prononciation. Aucun professeur n’a vérifié les niveaux. L’application le dit.

## Les mises à jour

**Demandé par le mainteneur, détail proposé.** L’application n’est pas sur une boutique, donc elle prévient elle-même.

- **Une fois par jour,** elle demande à GitHub s’il y a une nouvelle version. Sans réseau, rien ne s’affiche et tout marche comme d’habitude.
- **Un point apparaît sur « Réglages »,** et rien d’autre : aucune fenêtre n’interrompt une leçon.
- **Dans « Réglages »,** « Télécharger » ouvre le navigateur. On ouvre ensuite le fichier pour l’installer. La progression est gardée.
- **On peut couper cette recherche,** ou la lancer soi-même en touchant « Version ».

GitHub voit une demande venant du téléphone, comme pour une page web. Ni la progression ni les réponses ne partent.

## Écouter les phrases

Dans les leçons d’anglais, un bouton « Écouter » lit la phrase avec la voix du téléphone, même sans réseau.

| Où | Ce qu’on entend |
|---|---|
| Explication | Chaque exemple |
| Vocabulaire | Chaque mot de la liste, puis le mot anglais de la question |
| Phrase à compléter | La phrase entière, **après** la bonne réponse |
| Dialogue | Ce que dit le personnage, puis votre bonne réponse |
| « Relire et traduire » | Chaque réplique |

- **Une réponse fausse ne se lit jamais.** On ne donne pas non plus la réponse avant.
- **La voix est britannique si le téléphone en a une,** sinon américaine. Pour en ajouter : réglages Android, synthèse vocale, Google, « Installer des données vocales ».
- **Chaque personnage a sa voix**, de femme ou d’homme, et la garde du début à la fin. Un même téléphone n’a que quelques voix : deux personnages peuvent partager la même. Les phrases à répéter gardent toujours la même voix.
- **Un téléphone dont on ne reconnaît pas les voix** en garde une seule pour tout le monde.
- **Pas de voix anglaise, pas de bouton.** Le reste de la leçon ne change pas.
- Pas encore de bouton dans le test rapide.

### Les exercices d’écoute

**Proposé.** Une leçon par situation : les messages sur votre répondeur, les annonces de la gare, la table d’à côté au café.

1. On lit la question, puis on touche « Écouter ». On peut réécouter autant qu’on veut.
2. On choisit ce que l’on a compris : un quai, un prix, une heure, ou quoi répondre.
3. La phrase s’affiche alors, avec sa traduction et une explication.

**Dans le train, ou sans voix sur le téléphone,** on lit la phrase à la place. La leçon continue, et la réponse ne compte ni comme une réussite, ni comme une erreur.

Dans les listes de vocabulaire, quelques mots se devinent aussi à l’oreille. « Lire le mot » les affiche.

Une voix de synthèse aide à débuter, mais ne remplace pas de vraies voix avec leurs accents.

## Les sons des réponses

**Proposé.** Un son court accompagne chaque correction : deux notes qui montent quand c’est juste, deux notes plus douces qui descendent quand c’est faux. Jamais de bruit de buzzer : une erreur n’est pas une punition.

- **On peut les couper** dans les Réglages. Rien n’est dit seulement par le son.
- **Pas de son** pendant le test rapide, après une phrase à voix haute, ni quand on demande la solution aux échecs.
- Ils suivent le volume des médias, comme la voix. Un téléphone en vibreur les joue donc aussi.

## Règles importantes

- Mettre un cours en pause ne supprime jamais la progression.
- Seul « Remettre à zéro », dans Réglages, efface tout. Une confirmation dit ce qui sera perdu et propose d’abord une copie. L’application recommence ensuite comme à la première ouverture.
- La barre du bas ne contient aucune matière, pour accueillir n’importe quel cours.
- Un cours jamais commencé a son propre affichage, sans fausse progression.

Le parcours du premier usage est décrit dans [Premier lancement](./premier-lancement).

## À améliorer

- L’ordre des cours suivis n’est pas modifiable.
- Une règle a souvent trois exercices. Les mêmes questions reviennent donc en révision, tant que d’autres ne sont pas écrites.
- L’histoire n’a pas encore été essayée sur un téléphone, ni par un vrai débutant.
- Les leçons de règles sont peu mises en scène : un visage, mais pas de situation.
