# Mode d’emploi

Cette section s’adresse aux agents qui écrivent le code. Elle contient ce qui ne se devine pas en lisant le dépôt. Ce que fait le produit est décrit dans la [section humaine](/humain/).

## État du projet

**Au 27 décembre 2026 : première application mobile (`apps/mobile`) installée sur le téléphone du mainteneur. Son parcours et son design ont été refaits (P26 à P36, D26 à D32). L’échiquier en bois (P36), les échecs de 0 à 800 (D33), les problèmes (D34), les exercices d’écoute (P43), les phrases à voix haute (D40) et leur correction par une IA (D47) y sont installés depuis le 27 décembre, mais testés dans Chrome seulement. L’onglet « S’entraîner » (P59) y est installé aussi depuis le 27 décembre : l’application s’ouvre avec lui, mais ses écrans n’ont été testés que dans Chrome. Les sons des réponses (P60) y sont installés depuis le même jour, sans avoir encore été entendus sur le téléphone. La proposition de correction dans la leçon (P61) y est installée aussi, mais testée dans Chrome seulement. Les écrans d’échecs plus clairs (P62) y sont installés aussi, sans avoir encore été essayés sur le téléphone.** Le nouvel ordre des cours d’anglais (D48, 28 décembre) y est installé depuis le 28 décembre, mais essayé dans le navigateur seulement. La [relecture complète](./recherche-anglais#relecture-complete) des leçons d’anglais par des IA y est installée depuis le 28 décembre : l’application s’ouvre avec elle, mais les textes corrigés n’ont pas été regardés à l’écran. Les leçons de [prononciation](./recherche-anglais#prononciation), « parler sans lire » et les phrases à dire dans les anciennes leçons (D50, D51, 28 décembre) y sont installés depuis le 28 décembre : l’application s’ouvre avec eux, mais ils n’ont été essayés que dans le navigateur, avec un faux micro, sans juger la voix. La nouvelle icône et l’écran de démarrage (D49) y sont installés et vérifiés depuis le 28 décembre. Le micro sans filtre (P66) et la correction après une réinstallation (P67) y sont installés et essayés. La question plus tolérante de la correction (P68) y est installée et essayée : *th* encore signalé à chaque phrase, et silence validé. La règle qui corrige les deux (P69) et « maintenir pour parler » (P70) y sont installés et essayés. Le conseil pour un mot pas compris (P71) y est installé et essayé. L’analyse de la phrase dite de mémoire et la leçon sur le *r* (P72) y sont installées ; le mainteneur trouve l’ensemble meilleur, sans avoir parlé de la leçon. Le bouton qui se maintient toujours (P73) y est installé, sans avoir encore été essayé. L’entrée « Grammaire » (P74) et la conversation à l’essai (P75) sont installées depuis le 28 décembre : l’application s’ouvre avec elles, mais elles n’ont été essayées que dans le navigateur, la seconde avec de fausses réponses. Les phrases d’entraînement des 34 règles de grammaire qui n’en avaient pas (P56, 28 décembre) y sont installées aussi, sans avoir encore été essayées. « Conversation » dans « S’entraîner » (P76) y est installée depuis le même jour, essayée dans le navigateur seulement. Les quatre scènes où l’élève pose les questions (P77, épisodes 3 à 6) y sont installées aussi depuis le 28 décembre : l’application s’ouvre avec elles, mais elles n’ont été essayées que dans le navigateur. Les scènes de la fin du cours (P78), l’écran de dialogue sans défilement (P79) et une conversation avec une IA par épisode (P80) y sont installés aussi depuis le 28 décembre : l’application s’ouvre avec eux, mais ils n’ont été essayés que dans le navigateur, avec de fausses réponses pour l’IA. Une voix par personnage (P81) y est installée aussi depuis le 28 décembre : l’application s’ouvre avec elle, mais les voix n’ont pas encore été écoutées sur le téléphone. Les exercices où rien ne bouge à la correction, et le parcours d’un épisode aligné (P82), y sont installés depuis le 29 décembre : l’application s’ouvre avec eux, mais ils n’ont été essayés que dans le navigateur. L’échiquier qui ne bouge plus à la correction (P83) y est installé depuis le 30 décembre : l’application s’ouvre avec lui, mais il n’a été essayé que dans le navigateur. Le bouton pour parler qui ne bouge plus (P84) y est installé depuis le 30 décembre : l’application s’ouvre avec lui, mais il n’a été essayé que dans le navigateur, avec un faux micro. Le bouton de l’accueil toujours entier (P85) y est installé depuis le 30 décembre. La version 0.1.0 est publiée dans les releases GitHub depuis le 30 décembre (P89), et le mainteneur l’a installée sur son téléphone. Elle est bloquée en vertical (P88) et a un cours à part sur les ouvertures (P86, P87). La 0.1.1, qui le range dans « Échecs » (P90) et prévient des mises à jour (P91), est publiée depuis le même jour, sans avoir été essayée sur un téléphone. Les 499 mots de P92, P95 et P97, le suivi de chaque mot (P94), les évaluations des niveaux A1 (P96) et A2 (P98) et les épisodes B1 20 à 28 et leurs 432 mots (P101 à P104), du 1er janvier 2027, sont dans la 0.2.0, publiée le même jour : essayés dans le navigateur seulement, pas encore sur un téléphone. Les 384 mots B1 de P105 et l’évaluation B1 (P106), du même jour, sont dans la 0.3.0, publiée le même jour : essayés dans le navigateur seulement, pas encore sur un téléphone. **Depuis le 2 janvier 2027, l’anglais est le seul cours (D56) : les cours, les problèmes et l’échiquier sont retirés du code, sur la branche `anglais-seul`, essayée dans le navigateur seulement. Sur la même branche, le projet s’appelle LibreAnglais (D58) ; l’ancien nom reste à quelques [endroits](./publier#ce-qui-garde-l-ancien-nom). Elle accepte aussi les mises à jour de la future adresse du dépôt (P110), essayé dans le navigateur avec une fausse réponse de GitHub. Ce qui est dit plus haut des échecs (P36, P62, P83, P86, P90) ne vaut que pour les versions jusqu’à la 0.3.0.** Manquent : tests de niveau et erreurs répétées (P21, P22), les leçons d’anglais B2 (chaque notion A1, A2 et B1 de la liste en a, D36, D44 et D54), voir les creux classés dans [Audit des cours](./audit-cours), réglages, mémoire. Mettre cette ligne à jour à chaque étape franchie.

## Avant de coder

1. Lire [Décisions](./decisions).
2. Lire la page de la brique concernée, humaine puis technique.
3. Vérifier que le choix dont dépend la tâche est « Décidé ». S’il est « Ouvert », demander.

## Statuts

| Statut | Sens | Ce que l’agent peut faire |
|---|---|---|
| **Décidé** | Validé par le mainteneur | Construire dessus. Le changer demande son accord |
| **Proposé** | Recommandé par un agent, sans accord explicite | Le suivre si la tâche l’exige, et le signaler |
| **Ouvert** | Sans réponse | Demander avant de s’engager |

Seul le mainteneur fait passer un choix à « Décidé ». L’absence d’objection ne suffit pas.

## Où écrire quoi

Une information a une seule place. Les autres pages font un lien.

| Information | Page |
|---|---|
| Ce que voit l’utilisateur, et pourquoi | `docs/humain/` |
| Un choix, sa date et sa raison | [Décisions](./decisions) |
| Dossiers, dépendances, stockage | [Architecture](./architecture) |
| Technique mobile : comparaison, risques, essai | [Choix mobile](./choix-mobile) |
| Clé de signature, numéro de version, étapes d’une release | [Publier une version](./publier) |
| Structure des fichiers de cours, commandes de contrôle | [Format des cours](./format-cours) |
| Calcul des états et des révisions | [Modèle de progression](./progression) |
| Calcul du point de départ | [Modèle de progression](./progression#evaluation-de-depart) |
| Évaluation entre deux niveaux : calcul, puis forme des questions | [Modèle de progression](./progression#evaluation-de-niveau) et [Format des cours](./format-cours#questions-d-evaluation) |
| Test de niveau et lacunes en anglais (proposé) | [Niveau et lacunes](./niveau-et-lacunes) |
| Creux des cours, par utilité, et exercice de parole | [Audit des cours](./audit-cours) |
| Comment les vrais cours d’anglais sont construits, nouvel ordre proposé | [Recherche anglais](./recherche-anglais) |
| Part des mots des examens A2 et B1 couverte par le cours, et sources du niveau B1 | [Recherche anglais](./recherche-anglais#les-mots-couverts) |
| Où ajouter de la conversation, avec ou sans IA (proposé) | [Conversation](./conversation) |
| Présentation du projet pour un visiteur, avec son logo et ses écrans (`docs/assets`) | `README.md`, à la racine |
| Scènes, traits, couleurs, géométrie | [Design et tracé](./design-trace) |

En cas de contradiction, `decisions.md` l’emporte. Corriger l’autre page dans la même modification.

Quand du code existe pour un format ou un calcul, **le code devient la référence**. Remplacer alors le détail par un lien vers le fichier.

## Règles du produit à ne pas casser

- Toute fonction d’apprentissage marche sans IA et sans réseau.
- Un seul cours, l’anglais (D56) : pas d’écran pour choisir un cours.
- Retirer un cours ou une leçon ne supprime aucune réponse. Seule la remise à zéro efface, après confirmation.
- Une réponse fausse affiche une explication, jamais seulement « faux ».
- Pas de coffre, de gemme, de classement ni de série quotidienne.
- Un contenu non relu ou généré par IA est signalé comme tel. Dans une leçon, un badge « IA » suffit, et il ouvre le détail (D28).
- Ne jamais afficher un niveau (B1) que rien ne justifie.

## Langue

- Interface et documentation : français.
- Code, identifiants, clés de fichiers : anglais.

| Français (interface) | Code |
|---|---|
| Cours | `course` |
| Notion | `skill` |
| Chapitre, « épisode » à l’écran | `chapter` |
| Séance | `session` |
| Leçon | `lesson` |
| Étape | `step` |
| Acquis, fragile, à voir | `mastered`, `fragile`, `unseen` |
| Relecteur reconnu | `trustedReviewer` |
| Tracé | `trace` |
