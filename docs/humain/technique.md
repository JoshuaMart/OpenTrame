# Technique

**Proposé**, sauf l’application avec React et Capacitor, qui est **décidée**. L’essentiel, sans entrer dans le code. Le détail est dans l’[architecture](/agents/architecture).

## Vue d’ensemble

| Partie | Rôle | Outil proposé |
|---|---|---|
| **Cours** | Fichiers texte dans le dépôt | YAML |
| **Application** | iPhone et Android avec le même code | React et Capacitor |
| **Éditeur** | Site web | React |
| **Documentation** | Ce site | VitePress |
| **Serveur** | Aucun dans la première version | À choisir plus tard |

Tout est écrit en TypeScript et rangé dans un seul dépôt.

## Pourquoi Capacitor

Capacitor transforme une application web en application iPhone et Android.

- **Un seul code** pour l’application et l’aperçu de l’éditeur : l’auteur voit exactement ce que verra l’apprenant.
- **La maquette D est déjà en technologies web.** On en reprend l’aspect sans tout redessiner.
- **Une version web** devient possible sans repartir de zéro.
- **Plus de contributeurs possibles**, car ces outils sont très répandus.

Le point faible : l’affichage passe par un navigateur intégré, donc un peu moins fluide qu’une application native. Un [essai](#faire-l-essai) sur un Galaxy S23 Ultra a été concluant. Il faudra le refaire sur un téléphone plus modeste avant de publier.

### Les autres pistes

| Outil | Pourquoi pas |
|---|---|
| **Wails** | Très bon pour un logiciel de bureau en Go. Le mobile vient de sortir de l’expérimental, le 23 décembre 2026, avec encore des bugs sur Android |
| **Flutter** | Le plus sûr pour la fluidité, et choisi par Lichess. Mais il faudrait réécrire la maquette et une partie de la logique. C’était la solution de repli |
| **Expo** | Solide et plus fluide, mais l’aperçu de l’éditeur serait une traduction de l’application, avec des écarts à vérifier |

La comparaison complète est dans [Choix mobile](/agents/choix-mobile).

## Tester sur téléphone

**Décidé :** un téléphone Android réel, plus des simulateurs pour Android et iPhone.

Les [outils Android en ligne de commande](#installer-les-outils-android) suffisent pour un vrai téléphone. Android Studio facilite les simulateurs Android, et Xcode est nécessaire pour l’iPhone. Un simulateur ne remplace pas un vrai téléphone pour juger la fluidité, le toucher et le micro.

## Faire l’essai

Une petite application mesure la fluidité d’une ligne animée. Elle a servi à choisir la technique. Elle mesurait aussi un échiquier, retiré avec le cours d’échecs.

Pour la voir dans un navigateur :

```bash
pnpm run trial:dev
```

### Installer les outils Android

À faire une seule fois, avec Java 21 déjà installé. La deuxième commande demande d’accepter la licence de Google.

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
export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools && export PATH="$ANDROID_HOME/platform-tools:$PATH" && pnpm run trial:apk && pnpm run trial:install
```

### Que faire sur le téléphone

1. Désactiver l’économie d’énergie, puis lancer « Ligne animée ».
2. Regarder si la ligne avance sans saccade. L’impression compte autant que le chiffre.
3. Activer TalkBack, choisir « TalkBack » dans l’application et recommencer. Terminer aussi un exercice.
4. Désactiver TalkBack. Avec un gestionnaire de mots de passe actif, choisir cette situation et recommencer.
5. Ouvrir l’exercice avec le texte du téléphone au plus grand.
6. Toucher « Copier les résultats ».

## Pourquoi sans serveur au début

- Rien à payer ni à surveiller.
- L’application fonctionne sans connexion.
- La progression reste sur le téléphone.

En contrepartie, changer de téléphone fait perdre la progression. On peut donc en garder une copie dans un fichier, et la reprendre sur un autre téléphone.

## Ce qui coûtera de l’argent

- La publication sur l’App Store et Google Play demande un compte développeur payant.
- Un serveur sera nécessaire pour les comptes et l’abonnement IA.

## Lancer la documentation

```bash
pnpm install
```

```bash
pnpm run docs:dev
```
