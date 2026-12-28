# Design

**Décidé :** la direction est « L’histoire », dans le style « Grand décor ». Des personnages, des lieux, et une couleur qui change avec le lieu.

La <a href="/maquette/histoire.html" target="_blank" rel="noreferrer">maquette de « L’histoire »</a> montre l’idée de départ. L’application a depuis de nouveaux dessins, une autre police et d’autres couleurs.

## L’idée

Des personnages vous parlent, et réagissent à ce que vous répondez. Le visage et la bulle passent avant le texte.

## La ligne

Elle reste, quand elle explique quelque chose :

| Endroit | Ce que montre la ligne |
|---|---|
| Apprendre et Progression | Le chemin parcouru et ce qui reste |
| Anglais | Le moment dont parle le verbe |
| Échecs | Le coup joué et la réponse adverse |
| Éditeur | Le lien entre une correction et le passage concerné |
| Profil | Les leçons écrites |

Elle est calculée à partir du cours. Un contributeur n’a donc rien à dessiner.

## L’ambiance

- Chaleureuse, drôle et adulte.
- La scène occupe le haut de l’écran « Apprendre », d’un bord à l’autre.
- Le lieu colore toute l’application : vert au café, bleu à la gare, prune dans la rue. Le fond reste toujours sombre. Sans lieu, il est bleu nuit.
- Jaune pour avancer, corail pour parler.
- Des titres comme dans un livre, et des textes simples. Le gras est rare.
- Des icônes pleines, d’une seule famille.
- Un échiquier en bois, comme celui du club. Vos coups sont en jaune, ceux de l’adversaire en corail.

## Les réglages

Dans l’ordre d’importance :

1. **La progression :** elle n’est sur aucun compte OpenTrame, donc la sauvegarde vient en premier. Android peut aussi en garder une copie dans le compte Google du téléphone, si la sauvegarde y est activée.
2. **Apprentissage :** les thèmes prioritaires.
3. **À propos :** la présentation, le projet et la note sur l’IA.
4. **Remettre à zéro :** en dernier et discret, avec une confirmation.

## Les règles à respecter

1. Une action principale par écran.
2. Des mots avec les icônes.
3. Jamais la couleur seule pour dire « juste » ou « faux ».
4. Des boutons assez grands pour le pouce.
5. L’explication de l’erreur tout de suite.
6. Glisser n’est jamais obligatoire.
7. Des phrases courtes.
8. Dans une leçon, les réponses et le bouton sont en bas, près du pouce.

Les sources et le détail sont dans la [recherche UI/UX](/agents/recherche-ui-ux).

## À corriger par rapport à la maquette D

- **La petite ligne des échecs trompe.** Elle paraît à moitié remplie alors que 842 Elo n’est qu’à un quart du chemin vers 1 800.
- **Les tests manquent.** Ni Safari, ni un vrai téléphone, ni un vrai apprenant.
