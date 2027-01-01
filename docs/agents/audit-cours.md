# Audit des cours

Fait le 26 décembre 2026 par un agent, à la demande du mainteneur : « identifier les creux et ajouter ce qu’il manque. Notamment les exercices d’écoute ». Les 108 leçons présentes ont été lues (76 d’anglais, 32 d’échecs) : textes, exemples, dialogues, questions et réponses proposées. **Les explications de chaque mauvaise réponse et les indices n’ont pas été relus.** Aucun professeur ni aucun joueur n’a participé.

Lecteur visé : un adulte francophone qui débute ou reprend l’anglais, et un joueur de 0 à 800.

## Creux, par utilité

« Constaté » : visible dans les fichiers. « Supposé » : avis de l’agent, sans mesure.

| N° | Creux | Appui | Réponse |
|---|---|---|---|
| 1 | **Aucun exercice d’écoute en anglais.** Le bouton « Écouter » lit, mais rien ne demande de comprendre | Constaté | **Fait :** 47 écoutes dans 11 leçons, une par épisode de situation, et des mots à l’oreille |
| 2 | **Nombres incomplets et prix absents.** 14, 16, 17, 19, 60, 70 et les nombres comme 75 manquaient, alors que des dialogues demandent un prix | Constaté | **Fait :** `more-numbers` |
| 3 | **Vocabulaire courant absent.** Des verbes comme *write* ou *put*, dix mois sur douze, le métro, l’avion, la plupart des vêtements. 93 mots en listes | Constaté | **Fait en partie :** 5 notions touchées, 84 entrées. La suite au n° 7, puis 200 mots en 25 leçons (P92), 128 en 16 leçons (P95) et 171 en 22 leçons (P97) |
| 4 | **Notion utilisée avant sa leçon.** Le present perfect demande les participes (*been*, *seen*), et `irregular-verbs` était vide | Constaté | **Fait :** `bought-took-came`, `done-seen-been` |
| 5 | **Même problème pour *much / many*** : `countable-nouns`, sa notion préalable, était vide. *Informations* et *advices* sont des fautes fréquentes de francophones | Constaté, puis supposé | **Fait :** `can-you-count-it` |
| 6 | **Rien sur *I work* ou *I’m working*.** Les deux temps ont une leçon, mais rien ne les oppose | Constaté | **Fait :** `usually-or-now` |
| 7 | **Adjectifs de tous les jours** : *easy, difficult, busy, dirty, full, empty, wrong*. 17 sur les 43 cherchés sont absents | Constaté | **Fait** (D38) : 60 mots dans 5 notions, et un dialogue |
| 8 | **Aucun exercice de parole** | Constaté | **Fait** (D40, D50) : 280 phrases, dont 106 à dire de mémoire, 29 sons à reconnaître dans huit leçons, et 39 leçons de dialogue à rejouer (D51). Voir [ci-dessous](#l-exercice-de-parole) |
| 9 | ***Should***, puis *like + -ing*, le superlatif, *who / which / that* : prévus, sans leçon. 15 notions A2 dans ce cas | Constaté. L’ordre est supposé | **Fait** : *should*, *like + -ing*, *bored / boring*, *if / when* (`give-advice`, D41), le superlatif et *who / which / that* (`show-around`, D42), *mine / yours*, *somebody / anything*, *was / were + -ing* et *to / into / from* (`lost-property`, D43), puis les cinq dernières (`plan-a-party`, D44). Chaque notion A2 de la liste a une leçon |
| 10 | **Peu d’exercices par règle.** Trois en général : les mêmes phrases reviennent en révision, et on peut les retenir sans comprendre | Constaté. L’effet est supposé | **Fait** (D45) : 132 phrases d’entraînement pour les 33 notions qui en avaient deux ou trois. Chacune en a maintenant six ou sept. Le 28 décembre 2026, quatre phrases de plus pour chacune des 34 règles de grammaire qui n’en avaient pas, soit 268 en tout. L’effet reste à voir à l’usage |
| 11 | **Pas de lecture d’un vrai texte** : message, affiche, courriel. Aucune question de compréhension écrite | Constaté | **Fait** (D46) : 18 textes dans neuf situations. Il en manque pour « café et restaurant », « conseiller un ami », « faire visiter sa ville », « préparer une fête » et « se présenter » |
| 12 | **Pas d’écriture libre** | Constaté | Demande de corriger une réponse ouverte (O6). Hors de portée sans IA, sauf réponses très courtes |
| 13 | **Urgences et formalités** : accident, police, adresse, courriel, mot de passe | Constaté | Une situation A2 |
| 14 | ***I’d like*, *this / that* et la nourriture arrivent en A2**, car leur épisode est A2. On finit donc A1 sans savoir commander | Constaté | **Fait** (D37) : épisode `first-cafe`, cinquième du niveau A1 |
| 15 | **B1 et B2 presque vides** : 2 notions prêtes sur 43, puis 0 sur 20 | Constaté | Après A2 (D24). Neuf épisodes B1 décidés (D54), tous écrits (P101 à P104) : les 108 notions B1 ont une leçon, et toujours aucune en B2. Suite dans `PLAN.md` |
| 16 | ***Why*, *who* dans une question, *how often* et *its* n’ont pas de leçon** : `where-when-how` et `his-or-her` les laissent de côté | Constaté, en relisant les phrases d’entraînement | **Fait** (D46) : `who-and-why` et `its-or-it-is` |

Le niveau des notions n’a pas été revu : il demande un professeur.

### Marches trop hautes

- L’épisode 1 demande d’épeler son nom sans avoir appris les lettres. `waiting-room` en explique cinq. **Corrigé** (D48) : l’alphabet vient dans le premier épisode, `spell-it`.
- *What do you do?* et *Do you have any pets?* viennent avant les leçons sur *do* et *any*. L’élève n’a qu’à les reconnaître, et une explication précède la première. Rien changé.
- La gare de King’s Cross vendait un billet pour Cambridge, puis le train partait pour York. La suite racontée relie maintenant les deux voyages.

## Échecs

Le parcours est cohérent jusqu’à 800, et chaque règle précède son usage. Creux trouvés :

| N° | Creux | Appui | Réponse |
|---|---|---|---|
| 1 | **Enfilade et attaque à la découverte absentes**, alors que clouage et fourchette y sont | Constaté. Leur utilité avant 800 est supposée | **Fait :** `skewer-and-discovery`, 3 exercices |
| 2 | **Mater avec dame et roi depuis le milieu du plateau.** `lone-king` ne montre que la fin, à un ou deux coups | Constaté | À écrire. Presque tous les coups gagnent : ni `mate` ni `safe` ne convient, il faut un nouvel objectif |
| 3 | **Autres parties nulles** : répétition, cinquante coups, matériel insuffisant | Constaté | À écrire. Se dit en une explication, mais aucun exercice actuel ne le vérifie |
| 4 | **Peu d’exercices pour « Supprimer un défenseur »** (4) et « Roi et pion » (4) | Constaté | Les problèmes compensent en partie |
| 5 | **Pas de partie à jouer, ni à analyser** | Constaté | Hors du cours, voir [Recherche échecs](./recherche-echecs#ordre-suivi) |

La notion « Enfilades et attaques à la découverte » n’a pas de [problèmes](./echecs#banque-de-problemes) dans la banque : il faudrait la refaire avec le réseau.

## L’exercice de parole

La forme 1 est dans les leçons (D40, voir [la parole](./choix-mobile#la-parole)). La forme 2 n’est pas construite. Deux formes, de la plus simple à la plus risquée :

1. **Répéter et se réécouter.** Le modèle, puis sa propre voix, l’un après l’autre. Il faut l’autorisation du micro et un enregistrement gardé seulement le temps de l’exercice. Rien n’est noté : la réponse serait `assisted`.
2. **Dire une réponse, et vérifier les mots reconnus.** Il faut la reconnaissance vocale d’Android, donc une extension maison (voir [Contre ce choix](./choix-mobile#contre-ce-choix)).

Pour la deuxième, à vérifier sur un téléphone avant de s’engager :

- la reconnaissance marche **sans réseau** et sans envoyer la voix à un serveur ;
- elle comprend un accent français, sinon une bonne phrase est refusée. Une phrase non reconnue ne doit jamais compter comme une faute ;
- 20 démarrages et arrêts, un refus d’autorisation, un lieu bruyant.

**L’essai est fait, et la réponse est non** (voir plus bas) : `apps/trial-speech`, une application séparée, « Essai reconnaissance ». Elle n’utilise que `createOnDeviceSpeechRecognizer` (Android 13 et plus dans l’essai), jamais la version en ligne. Les mesures sont notées ici, et l’application a été supprimée le 28 décembre 2026. Pour la retrouver : `git checkout 14f9b34 -- apps/trial-speech`.

- Douze phrases : huit normales, puis quatre avec une erreur faite exprès (*leave* pour *live*, *angry* pour *hungry*, *tree* pour *three*, *work* pour *works*). La reconnaissance peut deviner le bon mot : c’est ce que mesurent ces quatre-là.
- « Contrôle sans parler » donne à la reconnaissance la voix du téléphone, dans un fichier, sans bruit. S’il échoue, le problème n’est pas l’accent.
- Un même enregistrement sert à se réécouter **et** à être reconnu (`EXTRA_AUDIO_SOURCE`). La case « Laisser Android ouvrir le micro lui-même » permet de comparer.
- L’application n’a pas l’accès à Internet, mais la reconnaissance tourne dans une autre, qui l’a. La documentation d’Android ne promet pas que le son reste sur le téléphone : **seul un essai en mode avion, Wi-Fi coupé, montre qu’elle s’en passe.**
- « 9:30 » vaut *half past nine*, et *tee* vaut *tea* : voir `match.js` et son test, dans l’essai.
- `createOnDeviceSpeechRecognizer` est annoncé comme déprécié pour une version future d’Android. À revoir avant de l’utiliser dans les leçons.

**Contrôle du 26 décembre 2026**, Galaxy S23 Ultra, Android 17, avec réseau, voix du téléphone donnée par un fichier : 8 phrases comprises sur 8, et 3 erreurs remarquées sur 4. *Tree* est entendu *three* : la reconnaissance devine, elle ne dira donc rien d’un *th* raté. À retenir pour les leçons :

- L’anglais n’est pas installé au départ. `triggerModelDownload` l’a téléchargé en quelques secondes.
- Avec `EXTRA_AUDIO_SOURCE`, le texte arrive dans `onPartialResults` et **`onResults` est vide** : garder le dernier texte reçu. Le son doit arriver à la vitesse d’une voix : envoyé d’un coup, la réponse était vide. Ces deux points ont été corrigés à la suite, sans être séparés.
- **Ne pas laisser Android ouvrir le micro lui-même.** Quatre prises du mainteneur, aucune comprise. L’essai enregistre donc lui-même, puis donne le son.
- **Ne pas croire `onEndOfSpeech`.** Le bruit du doigt sur le bouton passe pour une phrase, finie une demi-seconde plus tard : trois prises coupées après 0,8 s, avant que le mainteneur ait parlé. `Ending.java` décide, avec la règle de `takes.ts` : 1,5 s de silence après de la voix, ou 8 s sans voix. Les 300 premières millisecondes sont effacées.
- La reconnaissance découpe une phrase à chaque pause. `whole()` recolle les morceaux.
- Accepter une phrase si **une** des propositions convient : même la voix du téléphone donne « free », puis « three ».
- Dans une classe exposée à la page, une méthode de même nom masque celle de l’activité : `cancel()` annulait la phrase qui démarrait, et l’écran restait sur « Le micro s’ouvre… ».

**Voix du mainteneur, même jour, avec réseau : 3 phrases normales comprises sur 8.** Le micro et la fin de phrase marchent (prises de 2,5 à 4,9 s). *Works* devient « walks », *hungry* « angry », *train* « twin », *three children* « free freedom ». Pour les erreurs faites exprès, *leave* reste compris comme *live*, et le 3 sur 4 affiché flatte l’outil : *tree children* a donné « We have », ce qui n’est pas une erreur trouvée. Avis du mainteneur : l’outil trouve mal les erreurs et entend des mots faux, alors qu’il faut corriger la prononciation. Le mode avion n’a pas été essayé.

**Conclusion : ne pas noter la prononciation avec une reconnaissance de mots.** Elle cherche le mot le plus probable, pas le son prononcé, et ne dit pas quel son a manqué. Elle peut encore servir plus tard à vérifier qu’une réponse libre est comprise.

### Corriger les sons

**Décidé** (D47). Recherche du 26 décembre 2026. Une autre famille d’outils connaît la phrase attendue, aligne l’enregistrement dessus et note **chaque son**.

| Outil | Ce qu’il fait | Pour OpenTrame |
|---|---|---|
| Duolingo | Selon un de ses articles, vu seulement en extrait et aujourd’hui retiré : la reconnaissance du téléphone, puis une comparaison de texte. Aucune note par son trouvée dans une source officielle | Même limite que notre essai |
| ELSA | Note par son, modèle privé entraîné sur des accents non natifs | Fermé |
| [Azure](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment) | Note par son, et le son entendu à la place, en anglais américain | Payant, service de Microsoft : contraire à « la voix reste dans le téléphone » |
| [OpenAI, GPT-6.3 Astra](https://developers.openai.com/api/docs/guides/audio-understanding) | Écoute un enregistrement et répond par du texte. La documentation cite la prononciation d’un élève, sans mesure de fiabilité | Possible avec la clé de l’utilisateur (D2) et son accord : la voix part chez OpenAI. 8 $ par million de jetons en entrée, 40 $ en sortie |
| Claude | [Texte et images](https://platform.claude.com/docs/en/models/overview), pas de son | Peut expliquer une erreur déjà trouvée, pas l’entendre |
| [OpenPronounce](https://github.com/Halleck45/OpenPronounce) | Note par son, AGPL-3.0, sans réseau | Python, 2,4 Go de modèles, mesuré sur des locuteurs du mandarin |
| [buddy-pronunciation-onnx](https://huggingface.co/asingingbird/buddy-pronunciation-onnx) | Reconnaît les sons de l’anglais, Apache-2.0 | 357 Mo, exécutable par ONNX Runtime. Précision annoncée par l’auteur, sans le nombre d’enregistrements |

- Un modèle général n’est pas forcément bon pour les sons. Dans [une étude](https://arxiv.org/abs/2503.11229) sur GPT-4o, plus ancien, l’accord avec des experts est de 0,24 par son, contre 0,61 à 0,69 pour des outils spécialisés. Rien trouvé sur GPT-6.3 Astra : à mesurer.
- Le modèle libre tournerait **dans** le téléphone, avec [ONNX Runtime](https://onnxruntime.ai/docs/tutorials/mobile/). Vitesse et mémoire non mesurées sur un téléphone. À proposer en téléchargement facultatif, pas dans l’application.
- **Le risque est la fausse alerte.** L’auteur d’OpenPronounce écrit que son modèle se trompe sur [environ un son sur dix](https://github.com/Halleck45/OpenPronounce/blob/main/docs/limits.md) chez un natif. Noter tous les sons d’une phrase donnerait donc souvent une fausse erreur.
- Piste à mesurer : **un seul son par phrase**, choisi par l’auteur, avec l’erreur française attendue (*th* → s, z, t ou d ; *h* oublié ; *live* / *leave* ; -s ou -ed final). On compare deux sons au lieu de quarante, et l’outil se tait quand il hésite.
- Aucune mesure trouvée pour des francophones et ces sons. Il faut la faire : d’abord sur ordinateur, avec des voix de synthèse anglaises et une voix française qui lit l’anglais, puis avec de vraies voix.
- Seuil proposé avant toute leçon : moins d’une fausse alerte sur vingt phrases bien dites.

**Mesure du modèle libre, 26 décembre 2026, sur Mac.** `buddy-pronunciation-onnx`, fichier anglais `en/v1`, tiré de `nrshoudi/speech_ocean_wav2vec_mdd`, entraîné sur des locuteurs du mandarin. Phrases courtes dites par 8 voix anglaises naturelles de macOS, une fois juste, une fois avec le mot fautif (*three* / *tree*). On compare la probabilité des deux suites de sons. Pour les cinq premières lignes, plus de la moitié des phrases ont été écrites après le premier résultat, pour le vérifier. Les deux dernières n’ont que la première série.

| Erreur | Fausses alertes | Erreurs trouvées | Fausses alertes, bruit léger |
|---|---|---|---|
| *h* oublié | 1 sur 88 | 84 sur 88 | 4 sur 48 |
| *-s* final oublié | 5 sur 80 | 79 sur 80 | 9 sur 48 |
| *-ed* final oublié | 5 sur 72 | 55 sur 72 | 6 sur 48 |
| *live* dit *leave* | 19 sur 72 | 51 sur 72 | 13 sur 40 |
| *th* dit *t* | 16 sur 48 | 47 sur 48 | 6 sur 32 |
| *th* dit *s* | 3 sur 24 | 8 sur 24 | non mesuré |
| *th* dit *d* | 1 sur 16 | 6 sur 16 | non mesuré |

- **Seul le *h* oublié passe le seuil, et seulement sans bruit.** Le *-s* et le *-ed* en sont proches.
- **Le *th* dit *s* ou *z* n’est presque jamais trouvé au début d’un mot.** « I sink » est lu *think* pour les 8 voix. Trois voix françaises qui disent « sink », « zis » et « zey » passent aussi pour justes, 9 fois sur 9. C’est l’erreur française la plus connue.
- Noter toute la phrase est exclu : 14 % des sons d’une phrase juste sont lus autrement (accents britannique et américain compris).
- Avec les voix françaises, un *-s* ou un *-ed* bien dit est souvent refusé (7 fois sur 18). Leur texte est écrit à la française, donc ce chiffre est fragile.
- Vitesse sur Mac : environ 45 ms pour 1,5 s de son. Rien mesuré sur téléphone.
- Les voix robotiques de macOS (Eddy, Flo, Fred…) donnent bien plus de fausses alertes : ne pas les utiliser pour régler un outil.
- **Aucune vraie voix testée.** Des voix de synthèse sont nettes et sans accent : le résultat réel sera sans doute moins bon.

**Conclusion : ne pas mettre ce modèle dans les leçons en l’état.** À essayer avec les mêmes phrases : le modèle d’origine de Facebook (`wav2vec2-xlsr-53-espeak-cv-ft`), puis OpenAI.

**Services payants comparés dans leurs documentations, 26 décembre 2026.** Le mainteneur préfère essayer OpenAI avant un deuxième modèle libre. Aucun service général ne publie de fiabilité par son.

| Modèle | Écoute une phrase enregistrée ? | Avis |
|---|---|---|
| [GPT-Live](https://developers.openai.com/api/docs/guides/live) | Non documenté : conversation en direct, 0,05 $ la minute active. Pour la prononciation, [le guide](https://developers.openai.com/api/docs/guides/live-delegation?delegation-mode=client) envoie un extrait à GPT-6.3 Astra | Pour une future conversation orale, pas pour cet exercice |
| [GPT-6.3 Astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra) | Oui, API Responses. Seul modèle d’OpenAI pour cet usage | À tester en premier |
| [gpt-audio-1.5](https://developers.openai.com/api/docs/models/gpt-audio-1.5) | Oui, API Chat Completions. Sortie JSON garantie non annoncée | Plus ancien ; en réserve |
| [Voxtral Small](https://docs.mistral.ai/studio/audio/audio-in-chat) (Mistral) | Oui, avec une question. 0,004 $ la minute, plus 0,3 $ par million de jetons en sortie. Date de juillet 2025 | À tester à côté : presque gratuit |
| Autres Voxtral | Transcription ou synthèse seulement | Même limite que la reconnaissance du téléphone |

OpenAI n’entraîne pas ses modèles avec les données de l’API par défaut, et garde des journaux [jusqu’à 30 jours](https://developers.openai.com/api/docs/guides/your-data). Règles de Mistral pour l’API : page non lue.

**Mesure d’Astra et de Voxtral, 26 décembre 2026.** 16 phrases, justes et fausses, dites par 4 voix anglaises de macOS : 128 enregistrements. Question neutre : deux mots possibles, sans dire lequel était attendu, dans un ordre qui change. Coût de tous les essais : 1,09 $.

| Outil | Fausses alertes | Erreurs trouvées | Attente médiane | Prix par phrase |
|---|---|---|---|---|
| GPT-6.3 Astra, effort `low` | 1 sur 64 | 64 sur 64 | 1,8 s | 0,2 centime |
| Voxtral Small | 5 sur 64 | 45 sur 64 | 0,4 s | presque rien |
| Modèle libre | 3 sur 64 | 49 sur 64 | 45 ms (Mac) | gratuit |

Astra seul, mis en difficulté :

- **Sans indice** (la phrase attendue, et « quels mots sont mal prononcés ? ») : le mot fautif est trouvé 64 fois sur 64. Une fausse erreur dans 4 phrases justes sur 64, mais **1 sur 64 en ne gardant que ses réponses `sure`**. 0,3 centime, 1,7 s.
- **Bruit fort (10 dB)** : 3 fausses alertes sur 64, 56 erreurs trouvées sur 64. Les oublis touchent surtout le *th*.
- **Voix françaises lisant l’anglais** : 75 bonnes réponses sur 84, et 27 sur 27 pour le *th* et le *h*. Les erreurs viennent surtout de *live* / *leave* et *sit* / *seat*, où le « i » français est entre les deux.
- Une sortie JSON contrainte (`text.format`, `json_schema`) marche avec du son dans l’API Responses.

**Conclusion : seul Astra passe le seuil, avec des voix de synthèse.** Le mainteneur a demandé de l’ajouter directement à l’application, en option (D47). Premier essai avec sa voix, le 27 décembre : l’erreur faite exprès est trouvée. Restent à compter les fausses alertes, avec sa voix et d’autres.

**Mesure avec une vraie voix, 28 décembre 2026.** Le mainteneur, francophone, sur son Galaxy S23 Ultra, micro sans filtre (P66) : dix phrases à vitesse normale, dont trois avec une erreur faite exprès. Chaque question est posée deux fois. Page d’essai non gardée.

| Question | Phrases normales avec un mot `sure` à reprendre | Mots à reprendre | Erreurs faites exprès, trouvées |
|---|---|---|---|
| « Tous les sons faux » (jusqu’ici) | 12 sur 14 | 22 | 5 sur 5 |
| « Écoute patiente » (P68) | 7 sur 13 | 11 | 6 sur 6 |

- **Il est compris :** sans connaître la phrase, l’IA a écrit les sept phrases normales. Un seul mot en trop, « walk at to work ».
- **L’ancienne question corrigeait l’accent :** *work* avec un « r » français, *evening*, *people*, le *h* de *have* que l’on n’accentue pas.
- **Ce qui reste est toujours la même chose :** *the*, *there* et *this* dits avec « z » ou « t », et *live* dit *leave*. Les deux questions le trouvent à chaque réponse valable. Vérifié sur le son : au-dessus de 4 kHz, ses *the* sifflent autant que ses « z » (26 à 32 dB, contre 29 à 33). Chez trois voix anglaises de macOS, sur les mêmes phrases, *the* donne 7 dB en médiane et « z » 42. Le « ze » est donc réel. Le modèle libre y entend un vrai *th*, mais il se trompe sur ce son (voir plus haut).
- **Le son n’est plus en cause :** voix 45 à 63 dB au-dessus du bruit, consonnes présentes au-delà de 8 kHz.
- **Deux appels sur 50 ont échoué** (503, `audio_processing_unavailable`). `coach.ts` repose maintenant la question une fois.
- **Le « r » :** devant une voyelle, le modèle libre lit un « w » dans *train* et *bedrooms*, et un « r » dans *three*, *from* et *brother*. Chez les trois voix anglaises, il lit toujours un « r ». Le même jour, dans l’application, *right* n’était pas compris dans « Is this the right key? ». Le conseil P71 l’a confirmé ensuite : l’IA y comprend *white*.
- **Être compris passe avant** (P69). Avec les réponses de ces dix phrases, la règle à deux questions valide les sept phrases normales, dont cinq avec un son à travailler, et met à reprendre *watched* et *liked* dits sans *-ed*. *Sink* et *ouse*, faits exprès, sont compris par l’IA : ils donnent un conseil, pas une faute.
- **Limite :** une seule voix, dix phrases, trois erreurs. Deux consignes ajoutées ensuite à la première question (nombres en lettres, texte vide si personne ne parle) n’ont pas été mesurées. La nouvelle question n’a pas été reposée aux voix de synthèse.

Une fois l’essai retrouvé, relancer son contrôle sans toucher l’écran : `adb shell am start -n dev.opentrame.hear/.Main --ez self true`, résultats dans le journal `OTHEAR`.

Construire : `cd apps/trial-speech && ./gradlew assembleDebug`, avec `ANDROID_HOME`. Tester la comparaison : `node --test apps/trial-speech/test/*.mjs`.

Elle dirait si l’on est **compris**, pas si l’on prononce bien. L’application ne devrait pas promettre plus.

## Comment refaire cet audit

Le vocabulaire a été cherché dans tous les textes anglais du cours, à partir d’une liste d’environ 315 mots courants écrite par l’agent. **Ce n’est pas une liste officielle.** Chaque écoute a été comparée aux mots vus avant elle dans le parcours : il ne reste que des noms propres et quelques mots transparents ou très courants, comme *sorry*.
