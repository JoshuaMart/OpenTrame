# Échecs

**Proposé.** Règles pour les exercices et les données d’échecs.

## Notation

- **Stockage :** coups en UCI (`e3e8`, promotion `e7e8q`) et position en FEN complète, avec le trait.
- **Affichage :** notation française. R roi, D dame, T tour, F fou, C cavalier. Attention, `R` désigne la tour en notation anglaise.


## Étape d’échecs

Exemple complet : `content/courses/chess-fr/lessons/back-rank.yaml`.

```yaml
- id: lure-the-guard
  type: chess-line
  prompt: Les Blancs jouent et matent en deux coups.
  fen: 3r2k1/ppq2ppp/8/3n4/2p5/2P1QN2/PP3PPP/4R1K1 w - - 0 1
  goal: mate
  hints:
    - Quelle pièce noire garde la case e8 ?
  moves:
    - play: e3e8
      mistakes:
        - moves: [e3e5]
          feedback: Les Noirs peuvent échanger les dames en e5. Il y a mieux, un mat en deux coups.
      fallback: Seule la tour d8 gardait la case e8. Cherchez un coup qui l’oblige à partir.
      reply: d8e8
      after: La tour noire a quitté d8.
    - play: e1e8
      fallback: Depuis e1, votre tour pouvait prendre la tour noire.
  success: Vous avez donné la dame pour attirer la tour.
```

- L’élève joue le camp qui a le trait dans la FEN.
- Dans l’application, la réponse adverse n’est dessinée que si elle mate ou gagne du matériel à coup sûr (`punishment`, sans moteur).
- `goal` vaut `mate` ou `material`. Il décide du contrôle appliqué.
- **Chaque coup a ses propres explications.** Une explication vraie au premier coup est souvent fausse au deuxième.
- `fallback` s’affiche après tout mauvais coup sans explication propre. Il doit être vrai pour tous. Une phrase sur la position **avant** le coup convient presque toujours.

## Contrôles

1. La position est valide et tous les coups cités sont légaux.
2. `mate` : recherche complète, sans moteur. Le mat est forcé contre toute défense, et aucun autre coup ne mate aussi vite.
3. `material` : Stockfish place la solution en tête, avec au moins 1,5 pion d’avance sur le deuxième coup, et l’élève gagne du matériel.
4. **La vérité des textes n’est pas contrôlée.** Lancer `pnpm run courses:facts <leçon>` et comparer chaque phrase aux faits avant de l’écrire.

Le point 4 vient d’une erreur réelle : trois maquettes disaient que la dame était prise « sans rien en échange » en e5, e6 et e7. Les Blancs pouvaient reprendre, et en e5 c’était un échange de dames.

Le point 3 évite un exercice injuste : si un camp gagne déjà largement, plusieurs coups se valent. Choisir des positions équilibrées. Trois positions sur six ont été remplacées pour cette raison.

Erreurs trouvées à la relecture, à éviter :

- « Vous avez une pièce de plus » après une prise : compter les pièces des deux camps, l’élève pouvait partir avec une pièce de moins.
- « Une pièce clouée ne peut pas bouger » : vrai pour un cavalier. Une dame, une tour ou un fou peut glisser le long du clouage.
- Un schéma d’explication qui montre déjà le mat de l’exercice suivant.

## Puzzles Lichess

Source : [database.lichess.org](https://database.lichess.org/#puzzles), licence CC0.

- **La FEN est la position avant le coup de l’adversaire.** Jouer d’abord le premier coup de `Moves`. La position à montrer vient après, et la solution commence au deuxième coup.
- Thèmes utiles au début : `mateIn1`, `hangingPiece`, `fork`, `pin`, `backRankMate`, `discoveredAttack`, `pawnEndgame`.
- `Rating` est un classement Glicko-2 de puzzle. Ne pas le présenter comme un Elo en partie.
- Le fichier compte plus de six millions de lignes. N’inclure qu’une petite sélection, choisie avec `tools/check-courses/src/puzzles.ts`.
- Commande : `pnpm run courses:puzzles <thème> [nombre] [classement maximal] [pièces minimales]`. Un thème peut en exclure d’autres : `hangingPiece,-mate`. Elle lit seulement les 26 premiers Mo : le fichier est rangé par identifiant aléatoire. Elle applique les contrôles 1 à 3.
- Au-dessous de 14 pièces, ce sont surtout des finales. Garder ce minimum pour des positions de partie.
- Noter l’origine en commentaire dans la leçon : `# Position : Lichess, puzzle 2ybBI, licence CC0`.
- Une solution de Lichess peut continuer après le gain. Couper la ligne au coup qui prend la pièce.
- Ces puzzles n’ont pas d’explication. Il faut l’écrire et la faire relire.

## Bibliothèques

| Besoin | Choix | Licence |
|---|---|---|
| Règles et coups légaux | `chess.js` | BSD-2-Clause |
| Contrôle des solutions | `stockfish`, programme séparé dans `tools/check-courses` | **GPL-3.0** |
| Affichage du plateau | Composant maison | Celle du projet |

Ne pas reprendre Chessground : sa licence GPL-3.0 limiterait nos choix, voir [Choix mobile](./choix-mobile#boutiques-et-licences).

Stockfish reste dans les contrôles (P11). Ne jamais l’importer depuis `apps` ou `packages`. L’embarquer dans l’application engage sa licence : attendre la réponse à O9, et vérifier les conditions des boutiques d’applications.

## Accessibilité

- Toucher la pièce puis la case suffit. Glisser est un complément.
- Chaque case annonce son nom et sa pièce, par exemple « e8, tour noire ».
- Coup possible, dernier coup et échec ne reposent pas seulement sur la couleur.
