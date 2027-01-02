# Publier une version

L’application Android se publie dans les [releases GitHub](https://github.com/JoshuaMart/OpenTrame/releases), sous la forme d’un APK. Une version n’est publiée que si le mainteneur le demande.

## La clé de signature

Android n’accepte une mise à jour que si elle porte la même signature que la version installée. **Une clé perdue oblige tout le monde à désinstaller l’application, donc à perdre sa progression sans copie.**

Le mainteneur la crée une seule fois, lui-même :

```bash
tools/android-key.sh
```

Le script écrit `opentrame-release.keystore` et `opentrame-release.properties` dans `~/.android`. Ces deux fichiers ne vont jamais dans le dépôt. En garder une copie ailleurs que sur l’ordinateur.

Sans eux, `pnpm run app:apk` signe avec une clé de test, propre à chaque ordinateur. Cet APK s’installe à la main, mais ne se publie pas.

::: warning Passer de la clé de test à la vraie clé
Un téléphone qui a la version de test refuse la version publiée. Enregistrer une copie dans « Réglages », « Sauvegarder », désinstaller, installer la version publiée, puis reprendre la copie. La clé OpenAI n’est pas dans la copie : il faut la saisir de nouveau.
:::

## Le numéro de version

Il est seulement dans `apps/mobile/package.json`, sous la forme `0.1.0`. `build.gradle` en tire le nom et le code Android : `0.1.0` donne 100. Le code doit augmenter à chaque version.

## Les étapes

1. Changer le numéro, puis lancer `pnpm run check` et `pnpm run docs:build`.
2. Lancer `pnpm run app:apk`.
3. Vérifier la signature. La commande doit afficher `CN=OpenTrame`, jamais `CN=Android Debug` :

```bash
"$ANDROID_HOME"/build-tools/37.0.0/apksigner verify --print-certs apps/mobile/android/app/build/outputs/apk/release/app-release.apk
```

4. Installer l’APK sur un téléphone et vérifier qu’il s’ouvre.
5. Envoyer `main`, puis créer la release `v0.1.0` sur ce commit, avec l’APK nommé `libreanglais-0.1.0.apk`. Le code source de la version est joint par GitHub, comme le demande l’AGPL.

## Ce qui garde l’ancien nom

Le projet s’appelait OpenTrame jusqu’à la 0.3.0 (D58, P109). Ces noms ne se voient pas dans l’application, et les changer casserait quelque chose :

| Nom | Si on le change |
|---|---|
| `dev.opentrame.app`, l’identifiant Android (O8) | Android installe une deuxième application, vide |
| `opentrame`, la base (`storage.ts`) | La progression semble perdue |
| `opentrame-progress`, le format des sauvegardes (`backup.ts`) | Les anciennes copies sont refusées |
| `opentrame-secret` (`SecretPlugin.java`) | La clé OpenAI enregistrée devient illisible |
| La clé de signature et ses fichiers, `CN=OpenTrame` | Android refuse la mise à jour |
| `JoshuaMart/OpenTrame`, le dépôt | Voir la fin de la partie suivante |

## Prévenir les téléphones

Code : `apps/mobile/src/update.ts`, depuis la 0.1.1. L’application lit la dernière release une fois par jour. Pour qu’elle la propose :

- le tag est `v` suivi du numéro (`v0.2.0`), et ce numéro est plus grand que celui installé ;
- la release a un fichier `.apk` ;
- elle n’est ni un brouillon ni une « pre-release » : GitHub ne les donne pas comme dernière version.

**Le dépôt ne doit pas changer d’adresse sans une version qui connaît la nouvelle.** Seul un fichier de ce dépôt est proposé. Android vérifie ensuite la signature.

**Renommer le dépôt en `LibreAnglais`** (P110), dans cet ordre :

1. **Fait, avec la 0.4.0 (2 janvier 2027).** Publier à l’ancienne adresse une version plus récente que la 0.3.0, qui accepte les fichiers des deux adresses (`ADDRESSES`).
2. Laisser le temps aux téléphones de l’installer. Une version jusqu’à la 0.3.0 ne proposera plus rien après le changement : il faudra installer la suivante à la main.
3. Renommer le dépôt sur GitHub, exactement `LibreAnglais`. La demande continue de partir vers l’ancienne adresse, et GitHub la redirige.
4. Changer `REPOSITORY` et `LATEST` dans `update.ts`, `README.md`, `docs/.vitepress/config.mts`, cette page et l’adresse de `git remote`. Garder l’ancienne adresse dans `ADDRESSES` ne sert alors plus.

**Ne jamais recréer un dépôt à l’ancienne adresse :** GitHub cesserait de rediriger.

## Les licences

L’APK contient `licences.md`. Vite y met la licence des paquets de la page, et `vite.config.ts` ajoute celles des icônes et des bibliothèques Android. Une nouvelle bibliothèque Android s’ajoute à la main dans `licences()`.
