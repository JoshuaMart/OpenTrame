# Choix de la technique mobile

**Décidé** (D16), après l’[essai sur téléphone](#resultats-sur-telephone). Comparaison faite le 25 décembre 2026 par un agent indépendant, puis vérifiée en partie.

## Conclusion

Capacitor, car l’aperçu de l’éditeur et l’application affichent les mêmes composants. Confiance d’environ 75 %. **Solution de repli : Flutter.**

Changer d’avis si l’essai échoue, ou si l’aperçu fidèle n’est plus une exigence.

## Comparaison

| | Capacitor 9 | Expo | Flutter |
|---|---|---|---|
| Aperçu dans l’éditeur | Mêmes composants | Traduit par `react-native-web`, écarts à vérifier | Même rendu, à intégrer dans la page |
| `chess.js`, `ts-fsrs`, `zod` | Directs | Directs | À remplacer par des équivalents Dart |
| Glisser et tracés sur Android | **Risque principal** | Rendu natif | Le plus sûr |
| Reconnaissance vocale | Extension fragile | Module actif | Paquet actif |
| Accessibilité | Sémantique HTML | Native | Native sur mobile, à activer sur le web |
| Mises à jour en 2026 | Une version majeure | Quatre SDK | Quatre versions stables |

Écartés : Wails (voir [Architecture](./architecture#pourquoi-pas-wails)), Tauri 2 (parole et trousseau absents des extensions officielles), application web seule (stockage que le navigateur peut effacer), Compose Multiplatform (web encore en bêta).

## Contre ce choix

- **Lichess a quitté Capacitor.** L’[ancienne application](https://github.com/lichess-org/lichobile) l’utilisait et est archivée. La [nouvelle](https://github.com/lichess-org/mobile) est en Flutter. Aucune déclaration trouvée n’accuse la WebView.
- **Ralentissements sur Android** quand un service d’accessibilité est actif, y compris certains gestionnaires de mots de passe. Rapportés de 2020 à 2024 ([discussion 3899](https://github.com/ionic-team/capacitor/discussions/3899)). Pas de correction confirmée.
- **Reconnaissance vocale.** Des tickets ouverts signalent que `stop()` ne répond pas sur Android. Prévoir une petite extension maison.
- **SQLite.** En 2026, une seule personne signe presque toutes les modifications de l’extension.

En faveur : [Voyager](https://github.com/aeharding/voyager), application libre en AGPL-3.0, utilise Capacitor 9 et est présente sur l’App Store.

## Essai avant engagement

Sur un vrai téléphone Android, avec une version de production. Les seuils sont des propositions.

| N° | Essai | Réussi si |
|---|---|---|
| 1 | Animer le tracé, puis déplacer des pièces pendant 30 s | 95 % des images à temps, aucun retard visible sur le doigt |
| 2 | Même essai avec TalkBack, puis avec un gestionnaire de mots de passe actif | Aucun blocage de plus de 100 ms. Un exercice peut être terminé avec TalkBack seul |
| 3 | Enregistrer la progression, forcer l’arrêt, redémarrer, mettre à jour | Rien n’est perdu |
| 4 | Afficher les exercices dans un navigateur et sur le téléphone, texte à 100 % et 200 % | Mêmes retours à la ligne, rien de coupé |

**Les essais 1 et 2 décident.** S’ils échouent, ne pas empiler les contournements : revenir au mainteneur avec Flutter.

### Application d’essai

`apps/trial` couvre les essais 1, 2 et 4. L’essai 3 (SQLite) viendra si les essais 1 et 2 réussissent. Installation et déroulé : [Technique](/humain/technique#faire-l-essai).

- **« À temps » se compte en images sautées à 60 Hz**, pas en comparant chaque intervalle à 16,7 ms. Un écran parfait varie autour de cette valeur : la moitié des images échouerait. Le critère vaut aussi à 120 Hz. Voir `src/measure.ts`.
- **L’heure vient de `performance.now()`**, pas de l’argument de `requestAnimationFrame`. Cet argument est l’heure prévue : avec des ralentissements provoqués, il annonçait 100 % d’images à temps au lieu de 70 %.
- Sur l’échiquier, seuls les moments de glissement comptent (les touchers avec TalkBack). Sinon, l’attente et les simples touchers donnent une réussite sans rien prouver : c’est arrivé au premier essai réel.
- Les barres du système ont besoin de `SystemBars.style: LIGHT` : l’application n’a pas de mode sombre, et leurs icônes blanches disparaissaient sur le fond blanc.
- L’outil ne voit pas le travail de la puce graphique. **L’œil compte autant que le chiffre.**
- Ne pas mesurer dans le panneau navigateur de Claude : il tourne au ralenti (17 % d’images à temps, contre 100 % dans Chrome).
- `applicationId` est `dev.opentrame.trial`, distinct de la future application. L’APK est signé avec une clé de test : ne jamais le publier.

Mesuré le 26 décembre 2026 dans Chrome sur Mac, avec un processeur ralenti six fois : 100 % d’images à temps sur les deux essais, plus long blocage de 22 ms. **Cela ne prédit pas le résultat sur Android.**

#### Résultats sur téléphone

Galaxy S23 Ultra, 26 décembre 2026. Mesures en situation normale, avec Samsung Pass actif pour le remplissage automatique :

| Essai | Images à temps | Plus long blocage | Conclusion |
|---|---|---|---|
| Ligne animée | 100 % | 17 ms | Réussi. Avis du mainteneur : « ça me semble bien » |
| Échiquier, au toucher | 100 % | 22 ms | Ne compte pas : aucun glissement enregistré |
| Échiquier, en glissant | 100 % | 12 ms | Mesure réussie sur 7,2 s de mouvement, retard de 14,3 ms avant notre code. Avis du mainteneur : « tout semble bon » |

Avis du mainteneur, sans chiffres transmis : TalkBack et texte agrandi, « tout semble bon ».

**Pas couvert :** un gestionnaire de mots de passe qui passe par le service d’accessibilité, un téléphone modeste.

**Essai 3 (SQLite), même téléphone, avec `apps/mobile` :** réussi après une correction. La progression reste après un arrêt forcé et après une mise à jour. Le redémarrage complet du téléphone n’a pas été essayé.

**Réinstallation, 28 décembre 2026, même téléphone (P67).** Application supprimée puis réinstallée : « Votre progression n’a pas pu être lue », écran vide.

- **Cause :** à l’installation, Android remet sa sauvegarde automatique (`restoreAtInstall`), mais les clés du `KeyStore` ont disparu avec l’application. Par défaut, l’extension SQLite crée des préférences chiffrées, même pour une base en clair. Revenues sans leur clé, elles la bloquent.
- **Correction :** `androidIsEncryption: false` dans `capacitor.config.json`. La base n’a jamais été chiffrée. Installée par-dessus l’état en panne, l’application ouvre de nouveau la base, sans erreur dans le journal.
- **Sauvegarde Android :** `data_extraction_rules.xml` et `backup_rules.xml` ne gardent que les bases. Ni la clé OpenAI, illisible ailleurs, ni le stockage de la page, qui dirait à tort que le micro est déjà permis.
- Non vérifié : une restauration avec ces nouvelles règles, et le passage à un autre téléphone.

Cet essai a trouvé des défauts invisibles dans Chrome :

| Défaut | Cause | Règle |
|---|---|---|
| Progression illisible au deuxième lancement | L’extension coupe un script SQL à `;` suivi d’un retour à la ligne, et Android n’exécute que la première instruction de chaque morceau, sans erreur | Une instruction par ligne, voir `migrations.ts` et son test |
| Bouton sous la barre de navigation, qui garde les appuis | L’application s’affiche sous les barres du système | Bandes opaques sous les barres, bouton principal toujours visible en bas |
| Heure et batterie illisibles sur l’accueil | Icônes sombres sur l’en-tête coloré | `LightStatusBar` tant que l’en-tête est affiché |

**Après tout changement de stockage ou de mise en page,** réessayer sur un téléphone : lancer, répondre, forcer l’arrêt, rouvrir, puis réinstaller avec `adb install -r`.

La reconnaissance vocale s’essaiera au moment de la développer : 20 démarrages et arrêts, un refus d’autorisation et un essai hors connexion.

## La voix

D35, P40 et P43. `ui` ne connaît que `SpeechContext` (`packages/ui/src/Speech.tsx`). `Doing` le fournit : l’évaluation, la présentation et les problèmes n’ont donc pas de bouton.

| Fichier | Rôle |
|---|---|
| `apps/mobile/src/voices.ts` | Choix de la voix, testé |
| `apps/mobile/src/speech.ts` | Téléphone, ou `speechSynthesis` dans un navigateur |
| `SpeechPlugin.java` | Voix d’Android |

- **Android liste des voix non téléchargées.** Seul `KEY_FEATURE_NOT_INSTALLED` le dit. Sans ce contrôle, une voix britannique absente serait choisie.
- `<queries>` avec `TTS_SERVICE` dans le manifeste : sans lui, Android cache les moteurs.
- Une voix « en ligne » envoie la phrase à un serveur : jamais utilisée.
- `useSpeech` renvoie `undefined` tant qu’il cherche une voix, puis `null` s’il n’y en a pas, au plus tard après 3 s. Une écoute attend cette réponse : sinon, son texte s’afficherait une fraction de seconde.
- `speak` répond à la fin de la phrase **ou à son arrêt** (`onStop`).
- **Une voix par personnage (P81).** `voice: ['female', 0]` dans `cast` (`stories.ts`) : le genre de voix, puis son numéro. Un nouveau personnage doit en avoir une : un test le vérifie. Elle n’est jamais déduite du visage.
- **Android ne dit pas si une voix est féminine ou masculine.** `KINDS` (`voices.ts`) le note pour les voix anglaises de Google, d’après la [liste du projet Readium](https://github.com/readium/speech/blob/HEAD/json/en.json). Une voix inconnue n’est donnée à personne en particulier.
- La première voix de la liste lit les exemples, les mots et les phrases à répéter. Un personnage ne la prend que s’il n’y en a pas d’autre qui convienne.

Essai du 26 décembre 2026, Galaxy S23 Ultra, application séparée non gardée : neuf voix américaines installées, aucune britannique. Son en moins de 0,1 s le plus souvent, jusqu’à 0,9 s à la première écoute d’une voix. Demander le moteur de Samsung a donné les voix de Google : Samsung n’est donc pas testé. `onRangeStart` signale chaque mot, ce qui permettrait de les surligner.

Non vérifié : les exercices d’écoute sur un téléphone, une lettre dite seule (*B, A, K, E, R*), TalkBack en même temps que la voix, le mode avion, un téléphone sans moteur Google, iPhone (l’extension n’existe que pour Android).

## La parole

D39, D40, P50 et P51. `ui` ne connaît que `MicContext` (`packages/ui/src/Speaking.tsx`). `Doing` le fournit.

| Fichier | Rôle |
|---|---|
| `apps/mobile/src/takes.ts` | Calculs sur le son : fin de phrase, découpe, niveau, fichier WAV. Testé |
| `apps/mobile/src/mic.ts` | Micro, enregistrement, lecture |

**Essai du 26 décembre 2026**, Galaxy S23 Ultra, application séparée non gardée : six prises, toutes bonnes à l’écoute, prêtes en moins de 30 ms. Le micro s’ouvre en 0,2 s, après 2,8 s la première fois avec la fenêtre d’autorisation.

- **Un micro ouvert avec les filtres passe Android en mode « appel »** (`mode=3`), et l’`AudioContext` lié au haut-parleur tombe en erreur. Le niveau lu en direct (`AnalyserNode`) valait alors zéro : **l’arrêt automatique n’a marché sur aucune des six prises.** `mic.ts` décode donc l’enregistrement en cours toutes les 250 ms avec un `OfflineAudioContext`, qui n’a pas besoin du haut-parleur. Ne pas revenir à un `AnalyserNode`.
- Pour la même raison, sa propre voix se joue avec un élément `<audio>` et un fichier WAV en mémoire.
- La fenêtre d’autorisation met l’activité en pause : n’annuler une prise que sur `visibilitychange`, jamais sur `onPause`.
- `getUserMedia` peut ne jamais répondre. Une fois l’accord donné, abandonner après 5 s.
- Android ne redemande pas le micro après deux refus. L’exercice continue alors sans.
- Rien n’est écrit dans un fichier ni dans les réponses. La politique de confidentialité et la fiche Play devront citer le micro et l’envoi facultatif de la voix à OpenAI (O8).

**Micro sans filtre, 28 décembre 2026 (P66).** Le mainteneur trouvait sa voix de mauvaise qualité, et les mots mal compris à vitesse normale.

- **Cause :** `echoCancellation`, `noiseSuppression` et `autoGainControl` étaient demandés. Il suffit d’un seul pour que [Chromium](https://github.com/chromium/chromium/blob/main/media/audio/android/audio_manager_android.cc) passe Android en mode communication. Le journal audio du téléphone le montre : prises en `VOICE_COMMUNICATION`, le micro des appels, et mode « appel » gardé jusqu’à 1,7 s après la prise, donc pendant la réécoute.
- **Mesure, dans Chrome sur Mac :** deux phrases rapides et peu fortes, voix de synthèse. On compare l’énergie de l’original et de la prise, par bande de fréquences. Avec les filtres : 0,86 à 0,97, le pire vers 5,5 à 8 kHz, là où sont *s* et *th*. Sans : 0,98 à 1,00. Les filtres du téléphone s’ajoutaient, et ne sont pas mesurés.
- **Les trois restent à `false`.** Un seul à `true` ramène le mode « appel ». Pas de réduction de bruit après coup non plus : elle retire aussi des consonnes. Seuls restent un filtre sous 80 Hz (`withoutRumble`) et le réglage du volume (`sentenceIn`).
- **Quelqu’un a-t-il parlé ?** Il faut 200 ms au-dessus de 0,008 (`SPOKEN`). Le seuil de découpe, 0,003, sert seulement à trouver les bords : utilisé seul, il prenait le bruit de la pièce pour une phrase, et le silence était validé.
- **Découpe :** sans volume automatique, une voix descend à 0,01. L’ancien seuil (0,008) coupait un bord de 9 ou 10 phrases sur 20 à ce niveau. Avec 0,003, et 250 ms gardées avant et 400 ms après, aucune sur 20, pour trois bruits et trois niveaux simulés.
- **Limite :** dans un bruit fort qui varie, l’arrêt automatique ne vient pas. « J’ai fini » ou les 9 s y mettent fin. C’était déjà le cas.

- **Essayé sur le téléphone, même jour :** trois prises en source `MIC`, 48 kHz, mono, sans mode « appel ». Le mainteneur trouve sa voix plus nette, « sans être super claire », et ses mots encore mal compris. La cause était la question posée à l’IA, trop sévère pour un accent : voir [la mesure](./audit-cours#corriger-les-sons) (P68).

Non vérifié sur un téléphone : cet arrêt automatique refait, un lieu bruyant, 20 ouvertures de suite, un casque Bluetooth, TalkBack (sa voix peut entrer dans l’enregistrement), un appel reçu en pleine prise.

### Maintenir pour parler

P70. On reste appuyé pendant la phrase (`useTalk`, dans `packages/ui/src/talk.ts`, partagé avec [la conversation](#la-conversation)). L’application n’a plus à deviner le début ni la fin : pas d’arrêt automatique pendant l’appui (`held`).

- **Un bouton, un geste** (P73). Un appui de moins de 350 ms (`TAP_MS`) n’enregistre rien : « Restez appuyé pendant que vous parlez. » Le résultat précédent reste affiché.
- **« Parler sans rester appuyé »** apparaît alors (`tapped`), avec l’arrêt automatique et « J’ai fini ». Il reste jusqu’à la prochaine prise réussie : s’il partait à l’appui, tout bougerait sous le doigt. Il sert à ceux qui ne peuvent pas rester appuyés. Le clavier et les lecteurs d’écran n’envoient qu’un clic : il lance la prise directement. Ne retirer ni l’un ni l’autre.
- L’écran change sous le doigt : le clic qui suit le relâchement est bloqué, une seule fois (`swallow`). Sinon il active le bouton arrivé à cette place.
- La prise continue 250 ms après le relâchement (`TAIL_MS`) : le doigt part souvent avant la dernière consonne.
- Relâché avant l’ouverture du micro : comme un appui court.
- Si Android retire le doigt (`pointercancel`), la prise continue et s’arrête seule.
- La toute première fois, seulement la touche : la fenêtre d’autorisation d’Android prendrait le doigt.
- Le relâchement s’écoute sur `window`, car « Maintenir pour réessayer » disparaît quand la prise commence. Le bouton principal, lui, ne doit pas bouger sous le doigt (P84) : ne rien ajouter ni retirer autour de lui pendant la prise. Ce qui est dessous va dans `Under`, qui le cache sans rendre sa place. Un message tient sur une ligne.
- Testé dans Chrome avec un écran tactile simulé. Non vérifié : sur le téléphone, et avec TalkBack.

### La correction de la prononciation

D47 et P58. `ui` ne connaît que `CoachContext` ; il est vide sans clé ou hors de l’anglais, et l’exercice reste alors celui d’avant.

| Fichier | Rôle |
|---|---|
| `apps/mobile/src/coach.ts` | Question à OpenAI, lecture de la réponse, conseils en français. Testé |
| `apps/mobile/src/pronunciation.tsx` | Réglage, et proposition dans la leçon (`CoachOffer`) : ce qui part, la facture, la clé, l’accord |
| `apps/mobile/src/secret.ts`, `SecretPlugin.java` | Clé chiffrée. Dans un navigateur, `sessionStorage` : pour le développement seulement |

- **La question, le modèle et l’effort sont ceux qui ont été mesurés.** Refaire les mesures avant de les changer. Le son part en 16 kHz mono, comme dans les mesures.
- Le modèle ne donne que le mot, le son attendu, le son entendu et `sure`. `adviceFor` en tire le conseil. Le modèle écrit tantôt un son, tantôt le mot entier, tantôt « omitted » : comparer les deux textes, sans supposer un format.
- Une réponse coupée ou refusée est une panne, jamais « rien à reprendre ».
- Pendant l’attente, un seul lien : « Continuer sans attendre ». Quitter la phrase ou refaire une prise annule la demande. En cas de panne, l’exercice redevient celui sans IA.
- **Deux questions en même temps** (P69). `heardFor` demande ce que l’IA entend, **sans lui donner la phrase** : sinon elle l’entendrait dans un silence. `requestFor` demande les sons faux. `verdictFrom` réunit les deux :

| Mot | Un son est faux, à coup sûr | Sinon |
|---|---|---|
| Compris | `work` si une règle donne un conseil, sinon `good` | `good` |
| Pas compris | `again` | `unsure` |

- Moins de la moitié des mots entendus : `recognised: false`. Panneau neutre, « Je n’ai pas reconnu la phrase », et la phrase ne compte pas comme dite.
- **De mémoire** (P72) : deux mots non entendus, ou un seul sans son faux, et la phrase est « dite autrement ». L’application montre ce qui a été compris, sans juger. Une autre phrase partage souvent la moitié des mots : « Can I have a tea? » pour « I’d like a tea, please. »
- « C’est bien dit » demande que **tous** les mots soient entendus. Sinon : « Presque tout est clair ».
- Un même son dans deux mots ne donne qu’un conseil (`remarks[].words`). Tous les *th* comptent comme un seul son.
- **Mot pas compris : dire ce que l’IA a compris**, « On comprend « white » » (`misheardIn`), et seulement si les mots voisins sont reconnus. Tant qu’un mot n’est pas compris, les autres conseils attendent.
- Le « r » n’est expliqué que si le mot n’est pas compris (`aboutR`). Compris, c’est un accent.
- Deux mots qui se disent pareil sont le même mot (`SAME`) : sans la phrase, l’IA peut écrire *write* pour *right*.
- Le résultat reprend le panneau `Verdict` des autres exercices, mais la réponse reste `assisted`.
- Avec une clé, « Répéter » ouvre le micro sans explication : l’accord est donné avec la clé. Sans clé, l’explication « Votre voix reste ici » demeure.
- `api.openai.com` accepte les appels d’une page (CORS) : pas besoin d’extension réseau.
- **Proposée une fois** (P61), à la place du premier exercice `speaking`, s’il y a un micro et pas de clé. Refuser, activer ou effacer la clé met `coachOffered` dans le profil. Quitter la leçon ne compte pas comme un refus. Une sauvegarde ne contient pas la clé : sur un nouveau téléphone, on propose de nouveau.
- La clé est vérifiée par une vraie petite question. Une clé peut exister sans crédit ni accès au modèle.

Testé dans Chrome avec une fausse réponse d’OpenAI. Installé le 27 décembre 2026 sur le Galaxy S23 Ultra du mainteneur, par-dessus la version précédente : l’application s’ouvre, la progression est gardée. Le mainteneur a activé sa clé et dit une phrase avec une erreur exprès : elle est trouvée, et l’attente lui convient. **Non vérifié :** les fausses alertes avec de vraies voix, la clé après un redémarrage, un réseau lent.

### La conversation

P75, puis P80 : une par épisode d’anglais. Adresse : `#talk/<cours>/<notion>`, avec `/scenes` à la fin quand on vient de « S’entraîner ».

| Fichier | Rôle |
|---|---|
| `apps/mobile/src/conversations.ts` | Les scènes : personnage, lieu, rôle de l’IA, première réplique, objectifs, nombre de réponses, dialogue de repli. Un test vérifie qu’il y en a une par chapitre, son visage et son dialogue |
| `apps/mobile/src/partner.ts` | Les deux questions à OpenAI et la lecture des réponses. Testé |
| `apps/mobile/src/conversation.tsx` | Présentation, conversation, bilan |

- **Une question par tour :** le son, plus le texte de ce qui précède. La réponse donne `heard`, `reply`, `translation`, `idea` et `done`. Même modèle et même effort que la correction. Les anciens sons ne repartent pas.
- **L’application décide de la fin**, pas le modèle : tous les objectifs atteints, ou le nombre de réponses de la scène (`turnsOf` : dix, ou `turns`). Un objectif atteint le reste.
- `heard` vide : ni réplique, ni objectif, ni tour compté. Un silence n’est même pas envoyé.
- Après une panne, le même son repart avec « Envoyer de nouveau ».
- **Le bilan** est une deuxième question, sans son. Une correction n’est gardée que si la phrase a vraiment été dite, si elle change quelque chose et si l’IA est `sure`. Pas d’explication de règle (P25) : un lien vers une leçon déjà passée dans le parcours.
- La première réplique est écrite dans l’application : pas d’attente ni de coût pour commencer.
- Les prix et le lieu de la scène viennent des leçons de l’épisode : les vérifier avant d’en écrire une autre.
- **Le niveau :** l’IA reçoit `known`, les 60 dernières phrases des dialogues et des exemples jusqu’à cet épisode, en plus des mots de l’épisode.
- `guided` montre « Une idée » d’office : seulement à l’épisode 1.
- Rien n’est enregistré, donc l’épisode ne montre pas si la conversation a été faite.

Testé dans Chrome avec un faux micro et de fausses réponses : fin normale, silence, phrase non comprise, panne, crédit épuisé, correction inventée. **Non vérifié :** une vraie réponse d’OpenAI, l’attente, le prix d’une conversation, la qualité des répliques et des corrections.

## Boutiques et licences

- **Apple 4.2 :** une application doit apporter plus qu’un site emballé. Le contenu inclus et le fonctionnement hors ligne aident, sans garantie.
- **Apple 2.5.2 :** pas de téléchargement de code qui change les fonctions. Un cours est une **donnée**. Un nouveau type d’exercice passe par une mise à jour de l’application.
- **AGPL et App Store :** compatibilité discutée. Une autorisation supplémentaire pour les boutiques se décide avant d’accepter des contributions extérieures (O9).
- **Chessground est en GPL-3.0 :** on ne pourrait pas ajouter cette autorisation pour son code. Écrire notre propre échiquier.

## Non vérifié

L’application d’essai s’ouvre depuis le 26 décembre 2026 sur le Galaxy S23 Ultra du mainteneur (Android 17, écran 120 Hz, WebView 159). Voir les résultats ci-dessus. **C’est un téléphone haut de gamme :** une réussite ne garantit rien sur un modèle modeste. Les blogs de Lichess ont refusé l’accès, et l’état actuel du problème d’accessibilité dans Chromium n’est pas connu.
