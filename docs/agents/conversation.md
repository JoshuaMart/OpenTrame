# Conversation

**Proposé.** Analyse du 28 décembre 2026, à la demande du mainteneur : « Est-ce qu’il ne faudrait pas plus de conversation ? » Les 181 leçons du parcours d’anglais ont été comptées avec le code (`chaptersOf`), et leurs dialogues, écoutes et lectures relus. Aucune IA payante n’a été appelée, aucune leçon n’a changé. **Les nombres datent d’avant les lots 2 et 4 :** depuis, le cours a 191 leçons en 19 épisodes, 53 scènes et 199 répliques. Les anciens épisodes 18 à 21 n’en font plus que deux, 18 et 19. Les conversations avec une IA, elles, sont maintenant dans tous les épisodes (P80), avec des personnages parfois différents de ceux du tableau : `conversations.ts` fait foi.

## La réponse

**Oui, mais pas d’abord avec une IA.** On parle déjà beaucoup : 283 phrases à dire, dont 107 de mémoire. C’est **l’échange** qui manque, c’est-à-dire répondre à quelqu’un.

1. **Les scènes écrites servent trop peu.** Le cours en a 45, avec 167 répliques. Pour en rejouer une à voix haute, il faut d’abord choisir de nouveau toutes ses répliques, en refaisant la leçon ou quand une révision la ramène. « S’entraîner » n’a aucune entrée pour cela. Seule exception : la scène de repli du café.
2. **Les épisodes 3 à 6 ont une seule scène chacun**, vers la fin : 16 répliques sur 315 questions, soit 5 %. C’est là que le débutant attend le plus.
3. **L’IA apporte ce qu’une scène écrite ne peut pas donner** : parler de soi et être compris. Elle a du sens dès l’épisode 2, en plus court, si l’essai est bon.

## Les 21 épisodes

- **Répliques** : à choisir parmi trois. Leur part est calculée sur toutes les questions de l’épisode.
- **À dire** : phrases des étapes `speaking`. Entre parenthèses, celles de mémoire.
- **Règles, mots, sons** : part des questions de ces trois types.
- **Avant** : leçons de l’épisode à faire avant sa première scène.

Chaque mot d’une liste compte pour une question. L’entraînement (`practice`) n’est pas compté.

| N° | Épisode | Leçons | Scènes | Répliques | À dire | Écoutes | Règles, mots, sons | Avant |
|---|---|---|---|---|---|---|---|---|
| 1 | Dire bonjour, dire son nom | 5 | 3 | 11 (31 %) | 4 (0) | 3 | 49 % | 0 |
| 2 | Se présenter, parler de soi | 12 | 4 | 15 (17 %) | 19 (7) | 5 | 56 % | 7 |
| 3 | Présenter sa famille | 12 | **1** | **4 (5 %)** | 23 (9) | 4 | 63 % | **10** |
| 4 | Dire ce que l’on aime | 10 | **1** | **4 (6 %)** | 19 (7) | 4 | 58 % | 7 |
| 5 | Raconter sa journée | 12 | **1** | **4 (4 %)** | 21 (8) | 4 | 65 % | **10** |
| 6 | Visiter un logement | 11 | **1** | **4 (5 %)** | 19 (7) | 4 | 58 % | 9 |
| 7 | Commander dans un café | 11 | 2 | 8 (11 %) | 17 (6) | 4 | 54 % | 7 |
| 8 | Dire ce qui ne va pas | 10 | 2 | 8 (11 %) | 15 (5) | 4 | 57 % | 7 |
| 9 | Demander son chemin, prendre le train | 11 | 4 | 14 (18 %) | 15 (5) | 5 | 51 % | 6 |
| 10 | À l’hôtel, à l’aéroport | 8 | 4 | 15 (37 %) | 10 (4) | 4 | 20 % | 3 |
| 11 | Raconter son week-end, ses projets | 13 | 4 | 16 (20 %) | 19 (8) | 4 | 44 % | 7 |
| 12 | Conseiller un ami | 9 | 2 | 9 (17 %) | 14 (5) | 4 | 49 % | 5 |
| 13 | Au café et au restaurant | 6 | 5 | 14 (48 %) | 8 (3) | 4 | 10 % | 1 |
| 14 | Faire des achats | 13 | 4 | 16 (21 %) | 18 (8) | 5 | 45 % | 7 |
| 15 | Faire visiter sa ville | 8 | 2 | 8 (20 %) | 12 (4) | 4 | 41 % | 4 |
| 16 | Retrouver un objet perdu | 11 | 2 | 8 (11 %) | 16 (6) | 4 | 56 % | 7 |
| 17 | Préparer une fête | 9 | 3 | 9 (15 %) | 14 (5) | 4 | 54 % | 5 |
| 18 | Le passé relié à maintenant | 2 | **0** | **0** | 4 (2) | 0 | 56 % | – |
| 19 | Adverbes | 4 | **0** | **0** | 8 (4) | 0 | 62 % | – |
| 20 | Since, for, ago | 2 | **0** | **0** | 4 (2) | 0 | 50 % | – |
| 21 | Still, already, yet | 2 | **0** | **0** | 4 (2) | 0 | 56 % | – |

- **Plus long passage sans scène :** 12 leçons, de `class-favourites` (épisode 4) à `voice-messages` (épisode 5). La fin du cours en compte 11, depuis `party-aloud`.
- **L’élève répond plus qu’il ne demande.** 53 répliques sur 167 sont des questions, et aucune dans les épisodes 3 et 5. Il ne parle en premier que dans 4 scènes sur 45.
- **Un échange plus petit existe déjà :** 17 écoutes sur 70 demandent de choisir quoi répondre (`reply`).

## Les deux formes

| | Scène écrite (`dialogue`, puis `Replay`) | Conversation avec une IA (`conversations.ts`) |
|---|---|---|
| Sans IA, sans réseau, gratuite | Oui | Non |
| Ce qu’elle apporte | Des phrases justes, une explication par erreur, un rythme choisi | Dire ce que l’on veut, être compris ou non, réagir |
| Compte dans la progression | Le choix des répliques, oui. Le rejeu à voix haute, non | Non (P25) |
| Ce qui lui manque | On suit le texte : jamais sa propre réponse. Une fois la leçon finie, rien ne mène au rejeu directement | Un essai réel : qualité, attente et prix inconnus. Un seul épisode |

**La scène écrite reste la base.** L’IA vient en plus, et chaque conversation garde une scène de repli.

## Où une conversation avec une IA a du sens

Lieux, prix et faits relevés dans les leçons. Personnages et visages dans `stories.ts`. « D’abord » : on y parle de soi, ce que la scène écrite ne permet pas. « Ensuite » : utile, mais la scène écrite en fait déjà une bonne partie.

| N° | Avis | Personnage et situation | Trois objectifs | Faits à donner à l’IA | Repli |
|---|---|---|---|---|---|
| 1 | Ensuite, très court | Pablo, près du tapis à bagages, à Dublin | Dire bonjour et son nom · dire d’où l’on vient · lui demander d’où il vient | Mari de Nora, vient d’Espagne | `where-im-from/at-the-luggage-belt` |
| 2 | **D’abord** | Emma, à la soirée de Dublin | Dire son nom et d’où l’on vient · dire où l’on habite · lui demander son métier | Travaille dans une librairie. Sa sœur est professeure | `first-meeting/at-a-party` |
| 3 | Ensuite | Kenji, au café, avec des photos | Présenter quelqu’un de sa famille · le décrire · demander qui est sur sa photo | Une sœur, deux enfants. Maison des grands-parents : petite, grand jardin | `show-family-photos/photos-on-the-phone` |
| 4 | **D’abord** | Sofia, au cours d’anglais | Dire ce que l’on aime · dire ce que l’on n’aime pas · lui poser une question sur ses goûts | Aime danser, dans sa cuisine. N’aime pas le sport | `what-do-you-like/with-sofia` |
| 5 | **D’abord** | Emma, au téléphone, un soir | Dire ce que l’on fait en ce moment · donner un horaire · demander à quelle heure elle finit | Finit à sept heures. Ne comprend pas son chef non plus | `talk-about-your-day/emma-calls` |
| 6 | Ensuite | La propriétaire, à Manchester | Demander s’il y a un objet · demander à voir une pièce · dire ce que l’on en pense | Une chambre, petite cuisine avec frigo, grand salon, parc à côté, pas de jardin. 700 £ par mois (deuxième annonce de `flat-adverts`), libre | `visit-a-flat/flat-to-rent` |
| 7 | **À l’essai** | Le serveur du café, à Manchester | Commander · demander ce qu’est un gâteau · demander un prix | Voir [l’erreur de prix](#a-corriger-avant-l-essai) | `order-a-tea/first-tea` |
| 8 | Ensuite, avec prudence | La pharmacienne, à Manchester | Dire ce qui ne va pas · dire comment on était hier · demander si l’on peut travailler | Ouvert de 9 h à 18 h en semaine. **Aucun conseil médical en dehors de la leçon** | `at-the-chemists/feeling-ill` |
| 9 | Ensuite | Une passante, à Édimbourg | Demander où est le musée · demander si c’est loin · demander où prendre le bus | Musée : tout droit, puis à gauche aux feux, cinq minutes à pied. Arrêt fermé : aller à Bridge Street | `ask-the-way/find-museum` |
| 10 | Ensuite | Le réceptionniste, à York | Donner sa réservation · demander l’heure du petit-déjeuner · signaler un problème | Au nom de Martin, deux nuits, chambre 12, premier étage, ascenseur. Petit-déjeuner gratuit, de 7 h à 10 h. On paie en partant | `at-the-hotel/check-in` |
| 11 | **D’abord** | Ben, lundi matin, au bureau | Raconter une chose faite · dire comment c’était · lui demander ce qu’il a fait | Est resté chez lui, a cuisiné et beaucoup dormi | `talk-about-the-weekend/monday-morning` |
| 12 | Ensuite | Liam, à l’arrêt de bus | Demander ce qui ne va pas · poser une question sur son travail · donner un conseil | Dort mal, pense au travail, finit tard, s’ennuie | `liam-cant-sleep/at-the-bus-stop` |
| 13 | Ensuite | La serveuse d’un café, à Londres | Commander · dire « sur place » ou « à emporter » · demander à payer par carte | Café et croissant : 6,20 £ **ensemble**. Aucun prix à l’unité dans les leçons. Carte acceptée | `at-the-cafe/order-coffee` |
| 14 | Ensuite | Le marchand de fruits, à Bristol | Demander un prix · comparer deux produits · acheter une quantité | Pommes rouges 2 £ le kilo, vertes 3 £, melons 2 £ pièce | `at-the-market/buy-fruit` |
| 15 | Ensuite | Emma, dans le centre de Manchester | Proposer un lieu · dire pourquoi il vaut la visite · dire comment y aller | La plus vieille bibliothèque de la ville, un bus y va | `emma-comes-to-town/where-first` |
| 16 | Peu utile | L’employé des objets trouvés | Dire ce que l’on a perdu · dire ce que l’on faisait · décrire l’objet | Sac vert, un livre dedans. Pris à midi par un homme à barbe rousse | `bag-on-the-bus/lost-property-office` |
| 17 | Peu utile | Liam, à votre porte | Dire si l’on est libre · dire qui l’on invite · proposer un cadeau | Anniversaire de Grace samedi, chez vous. Elle aime le chocolat. C’est un secret | `liams-idea/birthday-plan` |
| 18 à 21 | **Pas encore** | Grace, Ben ou Sarah | | Aucune scène écrite, donc pas de repli | à écrire |

« Peu utile » : la scène dépend trop de l’histoire, et l’IA pourrait la contredire.

### Une version courte pour les débutants

Aux épisodes 1 à 6, dix réponses seraient trop. **Proposé :** cinq réponses au plus, et l’idée de réponse visible d’office à l’épisode 1. Il faut changer quatre choses dans le code :

- `TURNS` vaut 10 pour toutes les scènes : une scène doit pouvoir donner son propre nombre.
- L’écran montre toujours le personnage de l’épisode. Pablo, à l’épisode 1, demande un personnage par scène.
- L’IA ne reçoit que le niveau et les mots de l’épisode. À l’épisode 1, elle peut donc poser une question jamais apprise. Il faut lui donner aussi les phrases déjà vues.
- **Les épisodes 10, 13 et 15 n’ont aucune liste de mots :** l’IA n’y recevrait aucun vocabulaire. Même remède.

### Dans « S’entraîner »

**Oui, une entrée « Conversation », mais avec les scènes écrites d’abord.** Elle marche sans IA et sert dès la première leçon. Les conversations avec une IA s’y ajouteraient ensuite, puis une conversation libre. La conversation libre vient en dernier : sans objectif ni cadre, un débutant ne sait pas quoi dire (supposé).

## Ce que font les autres

Pages lues le 28 décembre 2026, sauf mention contraire.

| Application | Où | Pour un débutant | Corrections |
|---|---|---|---|
| Busuu [1] [2] | Vers la fin d’un chapitre, et dans un onglet « Speak » | Dès l’A1. Un but affiché. On ne peut pas écrire | Après la conversation |
| Duolingo [3] [4] | Sur le parcours. Le mode guidé doit arriver dans chaque unité | Mode guidé avec Falstaff : phrases proposées, traductions, aide dans sa langue. Avec Lily, une minute environ au début, trois ensuite | Guidé : pendant. Lily : aucune |
| Praktika [5] [6] | Leçons avec un avatar, et une conversation libre | Dès A0, avec sa langue en option | Après chaque réponse |

- **Lu :** Busuu et Duolingo mettent la conversation dans le parcours et dans un espace à part. Duolingo guide les débutants et commence court.
- **Lu, à prendre avec réserve :** Duolingo mesure de meilleurs résultats à l’oral avec ces appels [7]. L’étude vient de l’entreprise, sans nombre de participants, et le test portait sur les phrases travaillées pendant les appels.
- **Lu en extrait seulement :** une méta-analyse de 17 études trouve un effet moyen des dialogues avec une machine (d = 0,58), y compris chez des apprenants peu avancés [8].
- **Supposé :** que cela vaut pour des francophones adultes avec notre application. Rien ne le mesure.

La page d’aide de Busuu refuse la lecture automatique. Ses deux autres pages se contredisent sur les langues et les téléphones concernés.

## Les creux, par utilité

| N° | Creux | Appui | Réponse proposée |
|---|---|---|---|
| 1 | Une scène finie ne se rejoue pas directement | Constaté | Entrée « Conversation » dans « S’entraîner » |
| 2 | Une seule scène dans chacun des épisodes 3 à 6 | Constaté | Une deuxième scène par épisode, où l’élève pose les questions |
| 3 | On ne parle jamais de soi avec ses propres mots | Constaté | IA aux épisodes 2, 4, 5 et 11, si l’essai est bon |
| 4 | Dix leçons de règles avant la première scène (épisodes 3 et 5) | Constaté. La gêne est supposée | De petits échanges au milieu, avec des écoutes `reply` |
| 5 | Aucune scène dans les épisodes 18 à 21 | Constaté | Deux situations, une en A2 et une en B1 |

**Deux pièges pour qui écrira ces scènes :**

- **Une notion qui contient un `dialogue` devient un épisode** (`chaptersOf`). Au milieu d’un épisode, utiliser une écoute `reply`, qui ne change rien au découpage. Ajouter les nouvelles scènes à la dernière notion.
- **Ne pas mettre de scène dans `present-perfect` :** simulé, l’épisode remonte et prend le prétérit au week-end et les verbes irréguliers à l’objet perdu. Avec deux nouvelles notions en fin de liste, les 17 premiers épisodes ne bougent pas, et les quatre derniers sont redécoupés.

## Les limites

- **Charge.** L’élève a déjà fait 62 leçons et 438 questions avant « Le café du coin ». Rien d’obligatoire ne doit s’ajouter, sauf les scènes des lots 2 et 4.
- **Longueur.** Le lot 2 ajoute quatre leçons courtes à 181, et le lot 4 au moins deux. Les conversations restent facultatives.
- **Coût, calculé et non mesuré :** 13 à 27 centimes de dollar pour dix réponses, 7 à 15 pour cinq, bilan compris. Hypothèses : le texte réellement envoyé par `partner.ts`, 4 caractères par jeton, 100 à 400 jetons par réponse de l’IA, les prix notés dans [l’audit](./audit-cours#corriger-les-sons). **Le son envoyé n’est pas compté.**
- **Dépend de l’essai :** toute nouvelle conversation avec une IA. Les scènes écrites n’en dépendent pas.

### À corriger avant l’essai

**Corrigé le 28 décembre 2026** pour le gâteau au chocolat. Le prix des biscuits reste inventé : aucune leçon ne le contredit.

La scène de l’essai annonçait **deux gâteaux à quatre livres**. Dans `busy-cafe`, le serveur dit que le gâteau au chocolat coûte **trois livres** ; quatre, c’est le gâteau aux carottes. Le prix des biscuits (une livre) n’est dans aucune leçon. À corriger dans `conversations.ts`.

### Ce que l’essai doit dire

Il n’y a pas besoin d’attendre l’épisode 7 : d’après le code, tous les épisodes s’ouvrent depuis le parcours, et la conversation est en bas du sien. Trois conversations suffisent pour une première idée. Les seuils sont proposés par l’agent.

| À noter | On continue si |
|---|---|
| Attente avant chaque réponse | Moins de quatre secondes en général |
| Prix, sur le compte OpenAI | Moins de 20 centimes par conversation |
| Répliques du serveur | Comprises sans « Traduire » la plupart du temps |
| Objectifs cochés | Jamais cochés à tort |
| Corrections du bilan | Aucune fausse |

## Le plan

| Lot | Contenu | Attend l’essai ? |
|---|---|---|
| **1. Rejouer les scènes. Fait** (P76) | « Conversation » dans « S’entraîner » : les scènes des leçons déjà faites, rejouées à voix haute avec `Replay`, qui existe. Aucun texte à écrire. À la fin de l’épisode 1, trois scènes et 11 répliques seraient prêtes. Avec la correction du prix | **Non** |
| **2. Des scènes au début. Fait** (P77) | Une deuxième scène dans chacun des épisodes 3 à 6 : `ask-about-a-photo`, `ask-about-hobbies`, `lunch-with-ben` et `meet-the-neighbour`. L’élève y pose quatre questions. Relues par une autre IA, comme les autres leçons | Non |
| **3. L’IA, en court. Fait** (P80) | Nombre de réponses, personnage et phrases connues par scène, puis tous les épisodes d’un coup | **Oui** : le mainteneur a préféré ces réponses libres aux scènes écrites |
| **4. La fin du cours. Fait** (P78) | Une situation pour les épisodes 18 et 19 (`share-experiences`), une pour les épisodes 20 et 21 (`catch-up`). Deux scènes et une leçon à voix haute dans chacune | Non |
| **5. La suite de l’IA** | Les conversations sont dans « S’entraîner » (P80). Reste la conversation sans objectif | Oui, et le lot 3 |

Si l’essai est mauvais, les lots 1, 2 et 4 gardent toute leur valeur.

## À trancher par le mainteneur

1. **Commencer par le lot 1 ?** Accepté par le mainteneur le 28 décembre 2026, et fait (P76).
2. **Ajouter une scène aux épisodes 3 à 6 ?** Accepté par le mainteneur le 28 décembre 2026, et fait (P77).
3. **Une conversation avec une IA dès l’épisode 2, ou seulement à partir du café ?** Après son essai, le mainteneur en veut plus (28 décembre 2026) : une par épisode, dès le premier, en six réponses jusqu’à l’épisode 6 (P80).

## Refaire le compte

`checkCourse`, puis `published` et `chaptersOf`, sur les fichiers de `content/courses/english-fr`. Une question vaut : une phrase à compléter, un mot d’une liste, une réplique à choisir, une écoute, un son, une phrase à dire, ou une question de lecture.

## Sources

1. [Busuu, lancement des conversations](https://blog.busuu.com/new-conversations-release/), octobre 2024.
2. [Busuu, présentation](https://www.busuu.com/en/languages/speak-fluently-with-busuu-conversations).
3. [Duolingo, appel guidé avec Falstaff](https://blog.duolingo.com/beginner-video-call-with-falstaff), janvier 2026.
4. [Duolingo, appel avec Lily](https://blog.duolingo.com/video-call), septembre 2024.
5. [Praktika, déroulement](https://intercom.help/praktika-ai/en/articles/10707916-learning-process), juillet 2026.
6. [Praktika, retours](https://intercom.help/praktika-ai/en/articles/11684894-feedback-features), juillet 2026.
7. [Duolingo, étude sur Falstaff](https://blog.duolingo.com/falstaff-calls-research), mars 2026.
8. Bibauw et al., 2022, [méta-analyse](https://research.dial.uclouvain.be/bitstreams/d2ffb17c-4548-4202-8567-8d3a15aadc22/download). Extrait de recherche seulement.
