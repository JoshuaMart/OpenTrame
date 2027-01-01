<p align="center">
  <img src="docs/assets/logo.svg" width="96" alt="">
</p>

<h1 align="center">OpenTrame</h1>

<p align="center">
  <strong>Apprendre l’anglais et les échecs en vivant une histoire.</strong><br>
  Une application libre, avec des cours que chacun peut lire et corriger.
</p>

<p align="center">
  <a href="#installer-lapplication">Installer</a> ·
  <a href="#démarrage-rapide">Démarrage rapide</a> ·
  <a href="#ce-que-lon-peut-faire">Ce que l’on peut faire</a> ·
  <a href="#à-savoir-avant-de-commencer">À savoir</a> ·
  <a href="docs/humain/index.md">Documentation</a>
</p>

<p align="center">
  <img src="docs/assets/ecrans.webp" width="900" alt="Trois écrans. À gauche, Nora vous demande votre nom dans un aéroport. Au centre, Tom s’étonne après « I’m a dog », et l’application explique l’erreur. À droite, un cavalier attaque un roi et une tour sur un échiquier.">
</p>

Dans OpenTrame, des personnages vous parlent, et ils réagissent à ce que vous répondez.

Par exemple, Tom, votre nouveau voisin, demande si vous avez un animal. Vous répondez *I’m a dog* au lieu de *I have a dog* :

> **Tom :** You’re… a dog?
>
> **Pas tout à fait.** Vous venez de dire que vous êtes un chien. Pour dire que vous en avez un : *I have a dog*.

Une erreur a une conséquence dans l’histoire, puis une explication qui parle de cette erreur-là.

## Pourquoi OpenTrame

- **Progresser d’abord.** L’application montre ce qui est acquis, ce qui est fragile et ce qui reste à voir. Les révisions reviennent au bon moment.
- **Rien pour vous retenir.** Ni pièces, ni classement, ni série quotidienne à tenir.
- **Tout reste sur le téléphone.** Aucun compte, et les leçons fonctionnent sans réseau. Une fois par jour, l’application demande seulement à GitHub s’il y a une nouvelle version, et on peut le couper.
- **L’IA est facultative.** Si vous le demandez, avec votre propre clé OpenAI, elle corrige la prononciation et joue une conversation, à l’essai sur un épisode. Votre voix est alors envoyée à OpenAI.
- **Les cours sont des fichiers texte.** On les corrige sans toucher à l’application.

## Installer l’application

Il faut un téléphone Android 8 ou plus récent.

1. Sur le téléphone, télécharger le fichier `.apk` de la [dernière version](https://github.com/JoshuaMart/OpenTrame/releases/latest).
2. L’ouvrir, puis autoriser l’installation depuis cette source quand Android le demande.

À partir de la 0.1.1, l’application prévient quand une nouvelle version existe : un point apparaît sur « Réglages », avec un bouton pour la télécharger. Elle s’installe par-dessus l’ancienne, et la progression est gardée.

## Démarrage rapide

Pour ceux qui veulent lire ou changer le code.

Il faut Node.js 26 et pnpm.

**1. Installer**

```bash
git clone https://github.com/JoshuaMart/OpenTrame.git && cd OpenTrame
pnpm install
```

**2. Essayer dans un navigateur**

```bash
pnpm run app:dev
```

Ouvrez ensuite <http://localhost:5190>, de préférence dans une fenêtre étroite : l’application est faite pour un téléphone.

**3. L’installer sur un téléphone Android**

Il faut aussi Java 21, les [outils Android](docs/humain/technique.md#installer-les-outils-android), la variable `ANDROID_HOME`, `adb` dans le `PATH` et un téléphone en mode débogage.

```bash
pnpm run app:apk && pnpm run app:install
```

L’iPhone est prévu, mais pas encore construit.

## Ce que l’on peut faire

| Pour | Il y a |
| --- | --- |
| Apprendre l’anglais, surtout de A1 à A2 | 232 leçons en 19 épisodes : règles, vocabulaire, dialogues, écoute, lecture |
| Parler à voix haute | Écouter une phrase, la répéter et comparer, avec une correction en option |
| Apprendre les échecs à partir des règles | 59 leçons en 27 épisodes : des premiers déplacements aux mats en deux coups, puis une ouverture par couleur (le système de Londres, la Pirc et l’est-indienne) |
| S’entraîner aux échecs | 792 problèmes, choisis selon votre niveau |
| Commencer au bon endroit | Un test rapide, ou « Je connais déjà » |
| Travailler un point précis | Un entraînement par exercice ou par sujet |
| Changer de téléphone | Une copie de la progression, dans un fichier |

## À savoir avant de commencer

- **Aucune personne n’a encore relu les leçons.** Elles sont écrites avec l’IA, et l’application le signale par un badge « IA ». Elles peuvent contenir des erreurs.
- **Les niveaux affichés sont des estimations.** Aucun professeur ne les a vérifiés.
- **C’est une première version.** Elle n’est pas sur les boutiques, et n’a été essayée que sur un seul téléphone Android.

## Corriger un cours

Un exercice ressemble à ceci. Chaque mauvaise réponse a sa propre explication :

```yaml
- id: old-house
  type: gap-choice
  before: It’s
  after: old house.
  translation: C’est une vieille maison.
  options:
    - text: a
      feedback: >-
        House prendrait a. Mais le mot juste après, c’est old, qui commence par une
        voyelle : an old house.
    - text: an
      correct: true
      feedback: Le mot juste après, c’est old. Il commence par une voyelle, donc an.
```

Les leçons sont dans [`content/courses`](content/courses). Cette commande les contrôle et donne la ligne de chaque erreur :

```bash
pnpm run courses:check
```

Le plus utile aujourd’hui est une relecture par un professeur d’anglais ou un joueur d’échecs. Une erreur se signale dans les [issues](https://github.com/JoshuaMart/OpenTrame/issues).

## En savoir plus

- [Documentation](docs/humain/index.md) : ce que fait chaque partie et pourquoi, avec les [étapes à venir](docs/humain/etapes.md).
- [Format des cours](docs/agents/format-cours.md) : tous les types d’exercices.
- [Pages techniques](docs/agents/index.md) : pour changer le code, avec les règles, les décisions et l’[architecture](docs/agents/architecture.md).

La documentation se lit mieux en local, avec sa recherche et tous ses liens : `pnpm run docs:dev`.

## Sources

Les niveaux de la liste de notions d’anglais s’appuient sur *The CEFR-J Grammar Profile Version 20180315*, compiled by Yukio Tono, Tokyo University of Foreign Studies, retrieved from http://www.cefr-j.org/download.html on 26/12/2026.

## Licences

Le code est sous [AGPL-3.0](LICENSE) et les cours sous [CC BY-SA 4.0](content/LICENSE).

| Élément repris | Licence |
| --- | --- |
| Problèmes d’échecs, dans `content/problems/` : positions de [Lichess](https://database.lichess.org/#puzzles) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Icônes [Phosphor](https://phosphoricons.com), dans `packages/ui/src/icons.ts` | [MIT](packages/ui/src/icons.LICENSE) |
| Polices [Newsreader](https://github.com/productiontype/Newsreader) et [Figtree](https://github.com/erikdkennedy/figtree), ajoutées à la compilation | SIL Open Font 1.1 |
