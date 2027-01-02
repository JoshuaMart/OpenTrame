<p align="center">
  <img src="docs/assets/logo.svg" width="96" alt="">
</p>

<h1 align="center">LibreAnglais</h1>

<p align="center">
  <strong>Apprendre l’anglais en vivant une histoire.</strong><br>
  Une application libre, avec des leçons que chacun peut lire et corriger.
</p>

<p align="center">
  <a href="#installer-et-mettre-à-jour">Installer</a> ·
  <a href="#corriger-ou-ajouter-une-leçon">Corriger ou ajouter une leçon</a> ·
  <a href="#en-savoir-plus">En savoir plus</a> ·
  <a href="docs/humain/index.md">Documentation</a>
</p>

<p align="center">
  <img src="docs/assets/ecrans.webp" width="900" alt="Trois écrans. À gauche, Nora vous demande votre nom dans un aéroport. Au centre, Tom s’étonne après « I’m a dog », et l’application explique l’erreur. À droite, les horaires d’une pharmacie, avec une question sur ce qu’ils disent.">
</p>

## Installer et mettre à jour

Il faut un téléphone Android 8 ou plus récent. L’iPhone est prévu, mais pas encore construit.

1. Sur le téléphone, télécharger le fichier `.apk` de la [dernière version](https://github.com/JoshuaMart/LibreAnglais/releases/latest).
2. L’ouvrir, puis autoriser l’installation depuis cette source quand Android le demande.

**Pour mettre à jour,** ouvrir « Réglages » dans l’application et toucher « Télécharger ». Un point apparaît sur « Réglages » quand une nouvelle version existe. Elle s’installe par-dessus l’ancienne, et la progression est gardée.

> [!NOTE]
> Jusqu’à la version 0.3.0, l’application ne voit plus les mises à jour. Il faut refaire une fois les deux étapes ci-dessus, sans désinstaller l’ancienne version.

## Corriger ou ajouter une leçon

Les leçons sont écrites avec l’IA, et **aucune personne ne les a encore relues**. Une relecture par un professeur d’anglais est l’aide la plus utile aujourd’hui.

| Pour | Comment faire |
| --- | --- |
| **Signaler une erreur** | Dans une leçon, toucher le badge « IA », ou ouvrir une [issue](https://github.com/JoshuaMart/LibreAnglais/issues) |
| **Corriger une leçon** | Ouvrir son fichier dans [`lessons`](content/courses/english-fr/lessons) et toucher le crayon. Tout se fait sur GitHub, sans rien installer |
| **Ajouter une leçon** | Copier une leçon existante, comme [*Since ou for ?*](content/courses/english-fr/lessons/since-or-for.yaml), puis l’ajouter à [`course.yaml`](content/courses/english-fr/course.yaml) |

Une leçon est un simple fichier texte, où chaque mauvaise réponse a sa propre explication. Les étapes sont dans [Relecture](docs/humain/relecture.md), et tous les types d’exercices dans [Format des cours](docs/agents/format-cours.md).

## En savoir plus

### L’application

| Question | Réponse courte | Détail |
| --- | --- | --- |
| Pourquoi ce projet ? | Pour progresser : ni pièces, ni classement, ni série quotidienne | [Vision](docs/humain/index.md) |
| Que contient-elle ? | 443 leçons en 28 épisodes, de A1 à B1 : règles, vocabulaire, dialogues, écoute, lecture et parole | [Application](docs/humain/application.md), [Anglais](docs/humain/anglais.md) |
| Par où commencer ? | Au début, à un niveau choisi, ou après un test rapide | [Premier lancement](docs/humain/premier-lancement.md) |
| Comment se font les révisions ? | Ce qui est fragile revient au bon moment | [Progression](docs/humain/progression.md) |
| Les niveaux sont-ils fiables ? | Ce sont des estimations, qu’aucun professeur n’a vérifiées | [Niveaux](docs/humain/application.md#les-niveaux-et-les-révisions) |
| Où vont mes données ? | Elles restent sur le téléphone, sans compte. L’application demande seulement à GitHub s’il y a une nouvelle version, et on peut le couper | [Mises à jour](docs/humain/application.md#les-mises-à-jour) |
| Et l’IA ? | Facultative, avec sa propre clé OpenAI, pour la prononciation et la conversation. La voix est alors envoyée à OpenAI | [IA](docs/humain/ia.md) |
| Quelle est la suite ? | C’est une première version, encore peu essayée sur de vrais téléphones | [Étapes](docs/humain/etapes.md) |

### Le code

| Pour | Page |
| --- | --- |
| Lancer l’application dans un navigateur ou sur un téléphone | [Technique](docs/humain/technique.md#lancer-depuis-le-code) |
| Comprendre comment le code est rangé | [Architecture](docs/agents/architecture.md) |
| Connaître les règles avant de modifier quelque chose | [Mode d’emploi](docs/agents/index.md) |
| Savoir pourquoi un choix a été fait | [Décisions](docs/agents/decisions.md) |

La documentation se lit mieux en local, avec sa recherche et tous ses liens : `pnpm install`, puis `pnpm run docs:dev`.

## Licences et sources

Le code est sous [AGPL-3.0](LICENSE) et les cours sous [CC BY-SA 4.0](content/LICENSE).

| Élément repris | Licence |
| --- | --- |
| Icônes [Phosphor](https://phosphoricons.com), dans `packages/ui/src/icons.ts` | [MIT](packages/ui/src/icons.LICENSE) |
| Polices [Newsreader](https://github.com/productiontype/Newsreader) et [Figtree](https://github.com/erikdkennedy/figtree), ajoutées à la compilation | SIL Open Font 1.1 |

Les niveaux de la liste de notions d’anglais s’appuient sur *The CEFR-J Grammar Profile Version 20180315*, compiled by Yukio Tono, Tokyo University of Foreign Studies, retrieved from http://www.cefr-j.org/download.html on 26/12/2026.
