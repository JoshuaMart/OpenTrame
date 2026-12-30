# Échecs

**Proposé.** Règles pour les exercices et les données d’échecs.

## Notation

- **Stockage :** coups en UCI (`e3e8`, promotion `e7e8q`) et position en FEN complète, avec le trait.
- **Affichage :** en mots, jamais « Df1+ » : aucune leçon n’apprend la notation. Écrire « la dame donne échec en f1 ». `notation` reste calculée pour les contrôles, en français : R roi, D dame, T tour, F fou, C cavalier.

## Explications

```yaml
- id: rook-lines
  type: chess-explanation
  fen: 7k/8/8/8/3R4/8/8/K7 w - - 0 1
  moves: d4
  text: La tour avance tout droit, aussi loin qu’elle veut. Les points montrent toutes les cases où elle peut aller.
```

- **Une idée par écran, 130 caractères au plus** (`MAX_BOARD_TEXT`), comme les consignes. Au-delà, écrire une deuxième explication : cela ne rouvre pas une leçon finie, car seuls les exercices comptent.
- **Le plateau montre ce que dit le texte :**

| Champ | Dessin | Pour |
|---|---|---|
| `moves: d4` | La pièce encadrée, un point sur chaque case possible, calculé depuis les règles | Un déplacement |
| `arrows: [e1e8]` | Une flèche | Une attaque, une menace, un coup |
| `look: [f7, g7]` | Des cases teintées | Une pièce ou une case dont parle le texte |

- Pas de teinte sur une case **interdite** : elle semblerait permise. Dessiner la flèche de la pièce qui la garde.
- Deux flèches ne se croisent pas : le roque se montre en deux écrans.
- Montrer la règle **avant** l’exercice qui la demande.
- `view: b` met les Noirs en bas du plateau (P87), aussi pour `chess-squares`. Sans lui, les Blancs sont en bas. `chess-line` tourne le plateau tout seul, selon le trait : dans une leçon jouée avec les Noirs, mettre `view: b` partout, sinon le plateau se retourne d’un écran à l’autre.

## Étape d’échecs

Exemple complet : `content/courses/chess-fr/lessons/back-rank.yaml`.

```yaml
- id: lure-the-guard
  type: chess-line
  prompt: Faites mat en deux coups.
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

- L’élève joue le camp qui a le trait dans la FEN. L’application écrit « Vous avez les Blancs » : ne pas le répéter dans `prompt`.
- `prompt` dit quoi faire, à l’élève, en mots de débutant : « Gagnez une tour », pas « Les Blancs jouent et gagnent au change ».
- `after` remplace la consigne après la réponse adverse, au-dessus du plateau.
- Dans l’application, la réponse adverse n’est dessinée que si elle mate ou gagne du matériel à coup sûr (`punishment`, sans moteur).
- `goal` décide du contrôle appliqué :

| `goal` | Un coup est juste s’il… |
|---|---|
| `mate`, `material` | est le seul bon coup, voir [Contrôles](#controles) |
| `capture`, `check`, `castle`, `promote`, `en-passant` | applique cette règle |
| `safe` | garde la partie : à 0,8 pion au plus du meilleur coup |
| `plan` | fait ce que demande la consigne, voir [Plans](#plans) |

- Avec une règle ou `safe`, plusieurs coups peuvent convenir. `play` en donne un, `also` donne **tous les autres**. Le contrôle refuse un oubli. L’exercice n’a alors qu’un coup.
- **Chaque coup a ses propres explications.** Une explication vraie au premier coup est souvent fausse au deuxième.
- `fallback` s’affiche après tout mauvais coup sans explication propre. Il doit être vrai pour tous. Une phrase sur la position **avant** le coup convient presque toujours.

## Plans

**Proposé** (P87). Exemple à copier : `content/courses/chess-systems-fr/lessons/pirc-queenside.yaml`.

Dans une ouverture, plusieurs coups se valent : ni `material` ni `safe` ne convient. `goal: plan` demande **une idée précise**, et la consigne la dit : « Attaquez le pion d4 avec un pion. »

- **La consigne, puis chaque `after`, ne laisse qu’un coup possible**, ou deux avec `also`, au dernier coup seulement. Avant d’écrire, chercher tous les coups légaux qui répondent à la phrase, même mauvais.
- Le contrôle vérifie que `play` et `also` sont de bons coups : à 0,8 pion au plus du meilleur. **Il ne lit pas la consigne** : qu’un seul coup y réponde reste à vérifier par la relecture.
- Un bon coup refusé ne doit pas passer pour une faute. Le titre de la correction est « Pas ce coup-là », et l’explication dit : « Un bon coup aussi, mais il ne propose pas l’échange. »
- Un mauvais coup qui répond à la phrase a sa propre explication, qui dit ce qu’il perd.
- **Avec plusieurs coups, une consigne de deux lignes au plus**, environ 65 caractères. À la troisième, le plateau remonte de 21 px quand `after` la remplace. Aucun contrôle ne le voit : mesurer à 360 × 772.
- Noter en commentaire les coups qui mènent à la position : `# Après 1. d4 d5 2. Ff4 Cf6`.

Relecture des 26 premières leçons par deux agents : douze consignes laissaient un autre coup possible. « Sortez votre cavalier vers le centre » acceptait e2 autant que f3, et « Prenez ce pion » ne disait pas avec quelle pièce.

## Cases à toucher

```yaml
- id: king-squares
  type: chess-squares
  prompt: Où votre roi peut-il aller sans danger ? Touchez toutes les cases.
  fen: 4k3/8/8/8/8/3r4/8/4K3 w - - 0 1
  ask: reach
  square: e1
  hint: La tour noire garde toute la colonne d.
  success: En d1 et en d2, la tour pourrait prendre votre roi.
```

| `ask` | Cases attendues | Avec |
|---|---|---|
| `reach` | Où peut aller la pièce de `square` | `square` |
| `defenders` | Les pièces qui protègent celle de `square` | `square` |
| `hanging` | Les pièces de `side` attaquées et sans protection | `side` |

**La réponse n’est jamais écrite dans le cours :** `squaresOf` la calcule depuis les règles, dans l’application et dans le contrôle.

## Contrôles

1. La position est valide et tous les coups cités sont légaux.
2. `mate` : recherche complète, sans moteur. Le mat est forcé contre toute défense, et aucun autre coup ne mate aussi vite.
3. `material` : Stockfish place la solution en tête, avec au moins 1,5 pion d’avance sur le deuxième coup, et l’élève gagne du matériel.
4. Règles et `safe` : `play` et `also` donnent exactement les coups justes. Pour `safe`, un coup entre 0,8 et 1,5 pion du meilleur est douteux, et la position est refusée. Au-delà de cinq pions d’écart, plus rien ne compte : la partie est gagnée ou perdue. Pour `plan`, `play` et `also` sont à 0,8 pion au plus du meilleur coup, sans regarder les autres.
5. **La vérité des textes n’est pas contrôlée.** Lancer `pnpm run courses:facts <leçon>` et comparer chaque phrase aux faits avant de l’écrire.

Le point 5 vient d’une erreur réelle : trois maquettes disaient que la dame était prise « sans rien en échange » en e5, e6 et e7. Les Blancs pouvaient reprendre, et en e5 c’était un échange de dames.

Le point 3 évite un exercice injuste : si un camp gagne déjà largement, plusieurs coups se valent. Choisir des positions équilibrées. Trois positions sur six ont été remplacées pour cette raison.

Erreurs trouvées à la relecture, à éviter :

- « Vous avez une pièce de plus » après une prise : compter les pièces des deux camps, l’élève pouvait partir avec une pièce de moins.
- « Une pièce clouée ne peut pas bouger » : vrai pour un cavalier. Une dame, une tour ou un fou peut glisser le long du clouage.
- Un schéma d’explication qui montre déjà le mat de l’exercice suivant.
- Une règle vraie dans la position, écrite comme une règle générale (« celui qui doit jouer cède la place »).
- « Votre fou garde f7 » dans un `fallback` : l’élève vient peut-être de bouger ce fou. Écrire « gardait ».
- « À droite du plateau » : le plateau est retourné quand on joue les Noirs. Nommer la colonne.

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

## Banque de problèmes

`content/problems/chess-fr.json`, 792 problèmes de Lichess (CC0), pour les séries (D34). **Fichier produit par `pnpm run courses:problems` : ne pas le modifier à la main.** Forme : `packages/schema/src/problem.ts`.

- Chaque problème appartient à une notion du cours, et ne sort qu’une fois cette notion vue.
- 14 problèmes par notion et par tranche de 100 points, de 400 à 1 200, quand Lichess en a assez. Il en manque sous 600 pour les pièces en prise, et sous 700 pour les clouages.
- `-end` dans l’identifiant : seul le dernier coup d’un problème plus long est gardé. Sa difficulté de 300 est **supposée** (`guessed`), car Lichess n’a rien sous 399.
- **Les phrases ne sont pas dans le fichier.** `packages/chess/src/facts.ts` les construit depuis la position : pièce non protégée, fourchette, clouage, couloir. Si le fait n’est pas prouvé par les règles, `successFact` renvoie `null` et le problème est écarté.
- Une erreur dans `facts.ts` rend fausses des dizaines d’explications. Ajouter un cas dans `facts.test.ts` avant de changer une phrase.
- La commande lit les 26 premiers Mo, partage les contrôles entre plusieurs fils, et prend environ deux minutes.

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
