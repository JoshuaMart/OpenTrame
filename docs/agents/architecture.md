# Architecture

**Proposé** (P1, P2, P4 et P5), sauf l’application mobile, **décidée** (D16). Tout existe, sauf `apps/editor`.

## Arborescence visée

```text
apps/
  trial/       application d’essai, gardée pour mesurer la fluidité sur d’autres téléphones
  mobile/      React, Vite et Capacitor, application de l’apprenant
  editor/      React et Vite, après la première version
packages/
  ui/          composants React partagés : étapes d’exercice, échiquier, tracés
  schema/      types et validation des fichiers de cours
  progress/    calcul des états et des révisions
  trace/       géométrie des traits, sans affichage
  chess/       règles et exercices d’échecs
tools/
  check-courses/  contrôle des cours, seul endroit où tourne Stockfish
content/
  courses/     les cours, en YAML
docs/          ce site
```

## Sens des dépendances

```text
apps  →  ui  →  progress, trace, chess  →  schema  ←  content (validé par)
```

- Un paquet n’importe jamais une application.
- `schema`, `progress`, `trace` et `chess` n’importent ni React, ni API du navigateur, ni Capacitor. Ils se testent seuls.
- `trace` renvoie des données (chemins SVG, points, libellés). `ui` les dessine.
- `ui` n’appelle jamais Capacitor. L’aperçu de l’éditeur affiche les mêmes composants dans un navigateur ordinaire.
- Dans `apps/mobile`, les accès à l’appareil passent par des interfaces (`storage`, `secrets`, `speech`). Une version navigateur de chacune permet de développer sans simulateur, et de remplacer une extension défaillante.

## Ajouter un type d’exercice

Un type d’exercice comprend quatre éléments :

1. un schéma dans `packages/schema` ;
2. si la correction n’est pas évidente, une fonction pure dans le paquet de la matière, comme `judge` dans `packages/chess` ;
3. un composant dans `packages/ui/src/steps.tsx`, ajouté au registre `VIEWS` ;
4. un formulaire dans l’éditeur, quand il existera.

Un nouveau type demande une mise à jour de l’application : il ne se télécharge pas avec un cours (règle Apple 2.5.2).

Les types sont inscrits dans un registre. Le code partagé ne contient pas de `if (course === 'chess')`.

## Données

| Donnée | Emplacement (première version) |
|---|---|
| Cours | Validés, convertis en JSON et inclus à la compilation (`apps/mobile/vite.config.ts`). Un cours invalide arrête la compilation |
| Réponses, cours suivis, réglages | SQLite sur l’appareil (`apps/mobile/src/storage.ts`, tables dans `migrations.ts`). `localStorage` dans un navigateur, pour développer seulement |
| Clé IA, plus tard | Stockage sécurisé du système (`@aparajita/capacitor-secure-storage`), jamais SQLite, journaux ou export |

Ne pas utiliser `localStorage` ni IndexedDB pour la progression : le système peut vider le stockage d’une WebView.

**Remise à zéro** (D27) : `RESET` dans `migrations.ts` vide les tables et garde leur version, puis `storage.ts` vérifie qu’il ne reste rien. Une nouvelle table doit y être ajoutée : un test le contrôle.

Sans compte, la seule copie est le [fichier de sauvegarde](./progression#sauvegarde).

## Réseau

L’application n’appelle que deux services : OpenAI, avec la clé de l’utilisateur, et GitHub, une fois par jour, pour [les mises à jour](./publier#prevenir-les-telephones). Le réglage `updates` du profil coupe le second. Un échec ne s’affiche que si l’on a demandé la recherche.

## IA

Deux fonctions : [la correction de la prononciation](./choix-mobile#la-correction-de-la-prononciation) et [la conversation](./choix-mobile#la-conversation), à l’essai.

- Avec la clé de l’utilisateur, l’appel part de l’appareil vers le fournisseur. La clé ne passe pas par un serveur OpenTrame.
- **La clé ne va ni dans la base, ni dans la sauvegarde, ni dans les journaux.** `secret.ts` la confie à `SecretPlugin.java`, qui la chiffre avec Android Keystore. La remise à zéro l’efface aussi.
- L’abonnement demande un serveur qui garde la clé d’OpenTrame et limite l’usage.
- Une sortie d’IA est validée par le même schéma que les cours avant affichage.

## Pourquoi pas Wails

Examiné le 25 décembre 2026, à la demande du mainteneur. Version 3.2.0.

- iOS et Android ne sont plus « expérimentaux » depuis la [version 3.2.0](https://github.com/wailsapp/wails/releases/tag/v3.2.0), parue le 23 décembre 2026. Le README disait encore le contraire ([ticket 6781](https://github.com/wailsapp/wails/issues/6781)).
- Sur Android, l’heure locale peut être celle d’UTC ([ticket 6189](https://github.com/wailsapp/wails/issues/6189), ouvert). Notre calcul dépend du jour local.
- La logique en Go devrait être réécrite en TypeScript pour l’éditeur web, ou compilée en WebAssembly.
- L’affichage passe aussi par une WebView : Wails n’apporte pas de rendu natif en échange.

À réexaminer si le projet veut une application de bureau.

## Pièges connus

Relevés le 25 décembre 2026.

- **Capacitor 9.** Demande Node 24, Xcode 27 et Android Studio 2026.1.4 au minimum. Garder la même version majeure pour `@capacitor/*` et les extensions.
- **Poste du mainteneur.** Au 26 décembre 2026 : outils Android en ligne de commande dans `/opt/homebrew/share/android-commandlinetools` (plateforme 37.0, build-tools 37.0.0) et Java 21. Ni Android Studio, ni émulateur, ni Xcode. `ANDROID_HOME` n’est pas défini par défaut.
- **Stockage.** Si la lecture échoue, l’application affiche un message et ne démarre pas vide : une progression absente ressemblerait à une progression perdue.
- **Styles.** Les classes de `packages/ui` et de `apps/mobile` sont globales. Un nom repris (`.file`) a déformé l’échiquier sans qu’aucun test ne le voie. Préfixer les classes d’un composant par son conteneur (`.board .file`), et regarder les écrans après un changement de style.
- **pnpm.** Les scripts d’installation sont bloqués par défaut. Autoriser au cas par cas avec `pnpm approve-builds <paquet>`, qui écrit dans `pnpm-workspace.yaml`. Seul `esbuild` est autorisé.
- **VitePress.** Version 1.6.4 fixée. La 2.0 est encore en alpha.
- **Maquette.** `docs/public/maquette/d-trace.html` est un fichier autonome généré. Ne pas le modifier ni en copier le code tel quel. Y accéder avec une balise `<a target="_blank">` : un lien Markdown vers ce fichier est vu comme un lien mort.
