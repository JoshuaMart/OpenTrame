# Application mobile

C’est là que l’on apprend. **Décidé :** l’application est mobile, l’éditeur de cours est sur le web.

## Où en est-elle ?

| Prêt | Pas encore |
|---|---|
| Choisir un cours et son point de départ | [Tests de niveau d’anglais](./niveau) |
| Test rapide, « Je connais déjà », choix des difficultés | Prononciation et dialogues |
| Accueil, parcours et catalogue | Réglages |
| Leçons d’anglais et d’échecs, avec explications | Ce que l’application a retenu |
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
| **Accueil** | Voir où l’on en est et lancer le prochain exercice |
| **Parcours** | Voir toutes les notions d’un cours et leur état |
| **Catalogue** | Ajouter un cours, ou arrêter d’en suivre un |
| **Profs** | Découvrir les professeurs qui écrivent les cours. Absent de la première version |
| **Exercice** | Répondre, comprendre son erreur, recommencer |

## L’accueil

**Décidé :** il doit rester clair avec un seul cours comme avec six.

- Le cours du moment est affiché en grand, avec sa progression et **une seule action**.
- Les autres cours tiennent sur une ligne chacun. Toucher une ligne met ce cours en grand.
- Avec un seul cours, rien ne laisse penser qu’il en manque un.
- Une phrase dit pourquoi cet exercice est proposé.

## Règles importantes

- Arrêter un cours ne supprime jamais la progression.
- La barre du bas ne contient aucune matière, pour accueillir n’importe quel cours.
- Un cours jamais commencé a son propre affichage, sans fausse progression.

Le parcours du premier usage est décrit dans [Premier lancement](./premier-lancement).

## À améliorer

- Avec six cours, l’accueil est long et l’ordre n’est pas modifiable.
- Changer de cours demande un toucher de plus. **Proposé :** suggérer l’autre cours à la fin d’un exercice.
