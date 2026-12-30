# Échecs

**Objectif de départ :** passer de 500 à 1 800 Elo. C’est ambitieux, sans doute sur plusieurs années.

**Décidé :** le cours commence à 0, avec les règles, et va jusqu’à 800. **Proposé :** viser ensuite 1 000. Le cours ne promet pas un Elo : c’est un repère.

## Le parcours

| Étape | À la fin, on sait… | Leçons |
|---|---|---|
| **Première partie** | Jouer une partie en suivant les règles | 8 |
| **Ne plus rien donner** | Voir ce qui est attaqué avant de jouer | 10 |
| **Gagner du matériel** | Attaquer deux choses à la fois | 7 |
| **Finir la partie** | Transformer un avantage en victoire | 8 |

Ceux qui savent déjà jouer passent la première étape avec le test rapide, ou choisissent leur épisode. **Aucun joueur n’a encore relu ces leçons**, écrites avec l’IA.

## Ce qu’il faut travailler

| Volet | Exemple | État |
|---|---|---|
| **Règles** | Déplacements, échec, mat et pat, roque, promotion | **Prêt** |
| **Tactique** | Pièces en prise, mats simples, fourchettes, mat du couloir, clouages, enfilades | **Prêt** jusqu’à 800 |
| **Finales** | Roi et pion contre roi | Les bases |
| **Ouvertures** | Occuper le centre, protéger son roi, puis [deux ouvertures](#deux-ouvertures) | Les bases, et un cours à part |
| **Stratégie** | Faire un plan. Utile plus tard | À écrire |

Les leçons ne suffisent pas. Il faut aussi jouer de vraies parties et comprendre ses erreurs. **Proposé :** continuer à jouer sur Lichess ou Chess.com, et ajouter l’analyse de ses parties après la première version.

## Deux ouvertures

**Proposé.** Un deuxième cours, « Échecs : les systèmes », donne une ouverture pour chaque couleur. On joue presque toujours la même mise en place, et on apprend quoi en faire. Il s’adresse à ceux qui savent déjà jouer.

| Étape | On apprend… | Leçons |
|---|---|---|
| **Avec les Blancs : le système de Londres** | Où va chaque pièce et dans quel ordre, garder le fou, installer un cavalier en e5, attaquer le roi, répondre aux Noirs, les pièges | 12 |
| **Avec les Noirs : la Pirc et l’est-indienne** | La même mise en place contre e4 et contre d4, attaquer le centre en e5 ou en c5, les plans des deux côtés, les attaques des Blancs, les pièges | 14 |

- **Des idées, pas de longues suites à apprendre.** Un exercice demande une idée, comme « Attaquez le pion d4 avec un pion ».
- **Un autre bon coup n’est pas une faute.** L’application répond « Pas ce coup-là », et dit pourquoi on cherchait autre chose.
- Un moteur d’échecs a vérifié les coups. **Aucun joueur n’a encore relu ces leçons**, écrites avec l’IA.

## Les exercices

- **Une idée par écran.** Le texte est au-dessus du plateau, et le plateau la montre : un point sur chaque case possible, une flèche pour une attaque.
- **La consigne dit quoi faire**, et quelle couleur on joue : « Vous avez les Blancs. Gagnez une tour. »
- On touche une pièce, puis sa case d’arrivée. Glisser reste possible.
- Un mauvais coup est suivi d’une explication et, si besoin, de la réponse adverse.
- Deux indices sont disponibles avant la solution.
- Pour les règles, on touche toutes les cases où une pièce peut aller.

## Les problèmes

**Décidé :** en plus des leçons, on peut résoudre des problèmes adaptés à son niveau. C’est facultatif. La ligne « Problèmes » est dans « S’entraîner », dès qu’une notion a été vue.

- **Six par série.** Environ trois sur quatre sont à portée. Un seul est plus dur, et il est annoncé : « Défi ».
- **Deux erreurs de suite**, et le suivant est beaucoup plus facile. « Plus facile » et « Plus difficile » restent disponibles.
- **Un problème raté est expliqué**, puis revient le lendemain et quelques jours plus tard.
- **Trois erreurs sur la même notion**, et l’application propose de revoir la leçon.
- Ni chronomètre, ni score, ni niveau affiché.

Les raisons de ces choix sont dans la [recherche](/agents/recherche-echecs).

## D’où viennent les puzzles

[Lichess](https://database.lichess.org/#puzzles) partage plus de six millions de puzzles, classés par difficulté et par thème. Ils sont libres de droits. Ils n’ont pas d’explication : c’est là qu’OpenTrame apporte quelque chose.

Une commande choisit des positions faciles et bien notées, et ne garde que celles qui ont une seule bonne réponse. Les leçons les plus simples utilisent des positions composées pour le cours.

Les séries en utilisent 792. Leurs explications sont construites par le code, sans IA : il ne dit que ce qu’il a vérifié sur la position, comme « Personne ne protégeait la tour en d1 ».

## Mesurer son niveau

Un niveau en puzzles n’est pas un Elo en partie, et l’Elo diffère d’un site à l’autre. On saisit donc son Elo soi-même, avec le site et la cadence. La ligne ne relie que des Elo de même origine : 900 sur Lichess et 900 sur Chess.com ne veulent pas dire la même chose. L’application n’invente aucun chiffre.
