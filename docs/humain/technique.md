# Technique

**Proposé**, sauf l’application avec React et Capacitor, qui est **décidée**. L’essentiel, sans entrer dans le code. Le détail est dans l’[architecture](/agents/architecture).

## Vue d’ensemble

| Partie | Rôle | Outil proposé |
|---|---|---|
| **Cours** | Fichiers texte dans le dépôt | YAML |
| **Application** | iPhone et Android avec le même code | React et Capacitor |
| **Documentation** | Ce site | VitePress |
| **Serveur** | Aucun dans la première version | À choisir plus tard |

Tout est écrit en TypeScript et rangé dans un seul dépôt.

## Pourquoi Capacitor

Capacitor transforme une application web en application iPhone et Android.

- **Un seul code** pour le téléphone et le navigateur : on essaie chaque écran sur l’ordinateur.
- **La maquette D est déjà en technologies web.** On en reprend l’aspect sans tout redessiner.
- **Une version web** devient possible sans repartir de zéro.
- **Plus de contributeurs possibles**, car ces outils sont très répandus.

Le point faible : l’affichage passe par un navigateur intégré, donc un peu moins fluide qu’une application native. Un [essai](/agents/choix-mobile#resultats-sur-telephone) sur un Galaxy S23 Ultra a été concluant. Il reste à regarder l’application sur un téléphone plus modeste.

### Les autres pistes

| Outil | Pourquoi pas |
|---|---|
| **Wails** | Très bon pour un logiciel de bureau en Go. Le mobile vient de sortir de l’expérimental, le 23 décembre 2026, avec encore des bugs sur Android |
| **Flutter** | Le plus sûr pour la fluidité, et choisi par Lichess. Mais il faudrait réécrire la maquette et une partie de la logique. C’était la solution de repli |
| **Expo** | Solide et plus fluide, mais la version dans un navigateur serait une traduction de l’application, avec des écarts à vérifier |

La comparaison complète est dans [Choix mobile](/agents/choix-mobile).

## Tester sur téléphone

**Décidé :** un téléphone Android réel, plus des simulateurs pour Android et iPhone.

Les [outils Android en ligne de commande](#installer-les-outils-android) suffisent pour un vrai téléphone. Android Studio facilite les simulateurs Android, et Xcode est nécessaire pour l’iPhone. Un simulateur ne remplace pas un vrai téléphone pour juger la fluidité, le toucher et le micro.

## Lancer depuis le code

Il faut Node.js 26 et pnpm.

```bash
git clone https://github.com/JoshuaMart/LibreAnglais.git && cd LibreAnglais
```

```bash
pnpm install
```

### Essayer dans un navigateur

```bash
pnpm run app:dev
```

Ouvrir ensuite `http://localhost:5190`, de préférence dans une fenêtre étroite : l’application est faite pour un téléphone.

### Installer les outils Android

Seulement pour essayer l’application sur un téléphone. À faire une seule fois, avec Java 21 déjà installé. La deuxième commande demande d’accepter la licence de Google.

```bash
brew install --cask android-commandlinetools
```

```bash
sdkmanager "platform-tools" "platforms;android-37.0" "build-tools;37.0.0"
```

### Mettre l’application sur le téléphone

1. Sur le téléphone, toucher sept fois « Numéro de build » dans « À propos du téléphone ».
2. Activer « Débogage USB » dans les options pour développeurs.
3. Brancher le téléphone, accepter la connexion, puis lancer :

```bash
export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools && export PATH="$ANDROID_HOME/platform-tools:$PATH" && pnpm run app:apk && pnpm run app:install
```

## Pourquoi sans serveur au début

- Rien à payer ni à surveiller.
- L’application fonctionne sans connexion.
- La progression reste sur le téléphone.

En contrepartie, changer de téléphone fait perdre la progression. On peut donc en garder une copie dans un fichier, et la reprendre sur un autre téléphone.

## Ce qui coûtera de l’argent

- La publication sur l’App Store et Google Play demande un compte développeur payant.
- Un serveur sera nécessaire pour les comptes et l’abonnement IA.

## Lancer la documentation

Après `pnpm install` :

```bash
pnpm run docs:dev
```
