# Recherche échecs : de 0 à 800

**Réalisé** (D33 et D34, détails en P37 à P39). Le code et les cours font référence, cette page garde les raisons. Recherche du 26 décembre 2026, à la demande du mainteneur : commencer à 0 plutôt qu’à 500, avec des révisions et des problèmes adaptés, « pour que les problèmes ne soient pas une frustration mais permettent de vraiment progresser ».

## L’essentiel

1. **Oui, commencer à 0.** Le cours d’avant supposait que l’on savait déjà jouer.
2. **Les problèmes seuls ne suffisent pas.** Ils font progresser à peu près autant que jouer. Comprendre ses erreurs et suivre des leçons fait beaucoup mieux [1].
3. **« Un peu plus haut » doit rester l’exception.** Un problème 100 points au-dessus du niveau est raté presque deux fois sur trois.

## Ce que disent les sources

| Constat | Appui | Conséquence |
|---|---|---|
| 44 213 joueurs de Chess.com suivis six mois : environ 3,1 points par heure pour l’ensemble analyse, leçons et problèmes, 0,9 en jouant. Les problèmes pris seuls valent à peu près le jeu [1] | Grande étude, mais sans tirage au sort. Lue dans des résumés, pas dans l’article | Chaque problème raté mène à une explication, puis à une révision ou à une leçon |
| Des exercices réglés à 75 % de réussite sont utilisés à grande échelle en calcul [2]. Avec 60, 75 ou 90 % imposés, plus de réussite donnait plus d’exercices faits [3] | Enfants, calcul. L’article [3] n’a pas pu être lu, seulement des extraits | Viser environ trois réussites sur quatre |
| La « règle des 85 % » vient surtout de modèles d’apprentissage automatique [4] | Faible pour nous | Ne pas la citer comme une preuve |
| Après 10 essais sans 3 réussites de suite, continuer le même exercice n’aide presque plus [5] | Plusieurs études de tuteurs informatiques, lues en extrait | Au-delà, changer d’aide : revenir à la leçon |
| Un débutant apprend mieux avec des exemples expliqués qu’en cherchant seul [6] | Méta-analyses, lues en extrait | Leçon d’abord, problème ensuite |
| Mélanger les thèmes aide un peu plus que les grouper (g = 0,34 en mathématiques) [7] | Méta-analyse. Pas testé aux échecs | Un thème dans la leçon, tout mélangé dans les problèmes, sans annoncer le thème |
| La méthode par étapes, très utilisée, commence par 15 leçons : pièces, prises, défense, échec, mat, échanges, nulle. Les fourchettes et clouages arrivent à l’étape 2 [8] | Programme lu sur le site de l’éditeur | Notre cours commence à l’étape 2 : il manque l’étape 1 |

**Non trouvé :** une étude sur les problèmes chez les moins de 800, une statistique fiable sur les erreurs des débutants, un essai contrôlé de la répétition des mêmes problèmes (« Woodpecker »).

## Le parcours

Les Elo sont des repères de l’auteur, pas une mesure. Le cours ne promet pas un niveau.

| Étape | On sait… | Notions | État |
|---|---|---|---|
| **1. Première partie** (0) | Jouer une partie en suivant les règles | Déplacements, prises, échec, mat et pat, roque, promotion, prise en passant | 8 leçons |
| **2. Ne plus rien donner** (jusqu’à 400) | Voir ce qui est attaqué avant de jouer | Valeur des pièces, défendre, échanges, mat en un coup, parer un mat, mat avec la dame | 10 leçons |
| **3. Gagner du matériel** (400 à 600) | Attaquer deux choses à la fois | Fourchettes, clouages, enfilade et découverte, supprimer un défenseur | 7 leçons |
| **4. Finir la partie** (600 à 800) | Mater ou transformer un avantage | Mat du couloir, mat en deux, roi et pion, débuter une partie | 8 leçons |

22 leçons ont été ajoutées aux 10 présentes, puis une après l’[audit](./audit-cours#echecs), par une IA. **Aucun joueur ne les a relues.** Celui qui sait jouer passe l’étape 1 par le test rapide.

## Les problèmes

### Une série

Six problèmes, environ cinq minutes. Difficulté par rapport au niveau estimé en problèmes :

| Problème | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Écart | −300 | −200 | −200 | **+50, « Défi »** | −200 | −300 |
| Réussite attendue | 85 % | 76 % | 76 % | 43 % | 76 % | 85 % |

Le défi est annoncé : le rater est normal. La série finit par un problème facile.

**Simulation** (20 000 débuts par cas, formule Elo, même personne) :

| Première série | Réussite | Trois échecs de suite |
|---|---|---|
| Tout un peu au-dessus (+100) | 36 % | 54 % |
| Tout au niveau | 50 % | 27 % |
| **Mélange proposé** | **70 %** | **8 %** |
| Mélange, niveau surestimé de 300 | 47 % | 31 % |
| Mélange, niveau sous-estimé de 300 | 88 % | 1 % |

**Toujours partir trop bas.** Se tromper vers le haut coûte bien plus cher. C’est un modèle : à vérifier avec de vraies réponses.

**Avec la vraie banque et le code** (12 séries par personne, une par jour) :

| Niveau réel | Réussite | Séries avec 0 ou 1 réussite |
|---|---|---|
| 300 | 48 % | 16 % |
| 450 | 66 % | 2 % |
| 600 | 76 % | 0 % |
| 800 | 83 % | 0 % |
| 1 000 | 89 % | 0 % |

En bas, les problèmes manquent : même les plus faciles sont estimés à 300. Cette difficulté est supposée, pas mesurée. À revoir avec de vraies réponses de débutants.

### Contre la frustration

- Ni chronomètre, ni série quotidienne, ni points perdus à l’écran.
- Deux erreurs de suite : le problème suivant est nettement plus facile.
- Un problème ne tombe que sur une notion déjà vue en leçon.
- Toujours un indice, puis la solution. « Plus facile » et « Plus difficile » restent à portée.
- Un mauvais coup montre la réponse adverse, puis on peut réessayer.

### Pour progresser

- Un problème raté revient le lendemain, puis quelques jours plus tard.
- Trois erreurs sur une même notion : l’application propose de revoir la leçon.
- Une fin de série dit ce qui a été raté et pourquoi, pas un score.
- Un problème réussi ne rend pas une notion acquise : les révisions gardent ce rôle.

### Où

Une ligne « Problèmes », facultative, dans l’onglet « S’entraîner » (P59). Elle était d’abord sous la leçon du jour.

### Le niveau en problèmes

- Il sert à choisir, et **n’est pas affiché comme un Elo**. Dire « Facile », « À votre niveau », « Défi ».
- Il se recalcule depuis les réponses, comme le reste (rien de plus à enregistrer que l’identifiant et la difficulté du problème).
- L’Elo saisi (D21) donne seulement un départ, 300 points plus bas.

## Les problèmes disponibles

Mesuré sur les 26 premiers Mo du fichier de Lichess (519 636 problèmes, un douzième du total). Filtre : popularité de 80, 300 essais, écart-type de 90 au plus, deux coups de l’élève au plus.

| Classement du problème | Dans l’échantillon | Dont mats | Dont pièces en prise |
|---|---|---|---|
| 399 à 600 | 1 150 | 1 065 | **2** |
| 600 à 800 | 5 549 | 3 972 | 45 |
| 800 à 1 000 | 19 620 | 11 590 | 348 |

- Sur 352 problèmes contrôlés avec nos règles (mat forcé, une seule bonne réponse), 325 passent.
- **Rien n’existe sous 399.** Les étapes 1 et 2 demandent des positions composées.
- Sous 600, presque tout est un mat. « Prendre une pièce non protégée » doit donc être composé, ou tiré de vraies parties.
- Le filtre actuel de `puzzles.ts` (90 et 800) est trop strict en bas : il ne garde que 58 problèmes sous 600.
- Quelques centaines suffisent pour commencer. Ils tiennent dans l’application, hors connexion.

**Les explications.** Ces problèmes n’en ont pas. Une phrase construite depuis des faits vérifiés par le code (« Votre cavalier attaque le roi et la tour ») évite d’en écrire des centaines, sans IA ni moteur dans l’application. Si aucun fait n’est sûr, ne pas garder le problème.

## Ce que cela demandait

| Travail | Difficulté |
|---|---|
| Exercices de règles : le format ne connaît que `mate` et `material`, avec une seule bonne réponse. Il faut « amener la pièce ici », « toutes les cases possibles », « choisir un coup sûr » | Format à étendre |
| Étapes d’échecs : `level` ne sert aujourd’hui qu’à l’anglais | À étendre |
| Banque de problèmes, et contrôle automatique | Moyenne |
| Choix de la difficulté et retour des problèmes ratés, dans `packages/progress`, avec des tests | Moyenne |
| Environ 20 leçons, à faire relire par un joueur | La plus longue |

## Ordre suivi

1. Étape 2, « Ne plus rien donner » : elle sert à tous ceux qui savent déjà jouer un peu.
2. Problèmes, sur les notions qui existent.
3. Étape 1, les règles, avec les nouveaux exercices.
4. Compléter les étapes 3 et 4.

**Limite :** l’application ne permet pas de jouer une partie. L’étude [1] n’enlève pas l’intérêt de jouer : il faut des parties pour avoir des erreurs à comprendre. L’application le dit, et l’analyse de ses propres parties est sans doute la suite la plus utile.

## Sources

1. Southwick et al., *Not All Practice Is Created Equal*, Psychological Science, 2026. Lu dans [le résumé de la British Psychological Society](https://www.bps.org.uk/research-digest/what-kind-practice-makes-perfect) et [une fiche](https://skolad.se/sources/southwick-etal-2026-chess-practice-efficiency.html)
2. Hilz et al., [programmes de calcul adaptatifs](https://pmc.ncbi.nlm.nih.gov/articles/PMC10299571/), 2023
3. Jansen et al., [réussite et calcul](https://www.sciencedirect.com/science/article/abs/pii/S1041608012001951), 2013 (extrait)
4. Wilson et al., [règle des 85 %](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579), 2019 (extrait)
5. Beck et Gong, *Wheel-Spinning*, 2013, cité par [Kai et al.](https://learninganalytics.upenn.edu/ryanbaker/ShiminJEDM.pdf) (extrait)
6. [Exemples expliqués, méta-analyse en mathématiques](https://link.springer.com/content/pdf/10.1007/s10648-023-09745-1.pdf), 2023 (extrait)
7. Brunmair et Richter, [pratique mêlée](https://pubmed.ncbi.nlm.nih.gov/31556629/), 2019 (extrait)
8. Méthode par étapes, [étape 1](https://www.stappenmethode.nl/en/material/step1/handleiding-stap-1/) et [étape 2](https://www.stappenmethode.nl/en/material/step2/handleiding-stap-2/)
9. Lichess, [base de problèmes](https://database.lichess.org/#puzzles) (CC0) et [niveaux de difficulté](https://github.com/lichess-org/lila/blob/master/modules/puzzle/src/main/PuzzleDifficulty.scala), de −600 à +600
