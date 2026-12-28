# Décisions

Journal des choix. Ajouter une ligne, ne pas réécrire l’histoire : un choix remplacé garde sa ligne avec la mention « Remplacé par ».

## Décidé

| N° | Date | Choix | Raison |
|---|---|---|---|
| D1 | 2026-12-25 | Projet libre, gratuit et communautaire | Demande de départ |
| D2 | 2026-12-25 | L’IA passe par la clé de l’utilisateur ou un abonnement | Seule partie qui coûte à l’usage |
| D3 | 2026-12-25 | Anglais et échecs, à égalité | Les deux besoins du mainteneur |
| D4 | 2026-12-25 | Apprenant sur mobile, éditeur sur le web | Choix du mainteneur |
| D5 | 2026-12-25 | Contribution par le code ou par une interface | Ouvrir aux non-développeurs |
| D6 | 2026-12-25 | Relecture des cours par des pairs | Éviter les erreurs reprochées à Duolingo |
| D7 | 2026-12-25 | Contributeurs et professeurs mis en avant selon leurs contributions | Donner envie de contribuer |
| D8 | 2026-12-25 | Gamification facultative | Le but est de progresser |
| D9 | 2026-12-25 | Accueil valable pour un ou plusieurs cours | Tout le monde ne suit pas les deux matières |
| D10 | 2026-12-25 | Design : maquette D, « Tracé ». **Ambiance remplacée par D26** | Préférée à A, B et C |
| D11 | 2026-12-25 | Nom : OpenTrame | Évoque la trame d’un cours |
| D12 | 2026-12-25 | Documentation VitePress dans `docs/`, sections humaine et agents | Éviter les écarts entre sessions |
| D13 | 2026-12-25 | Nouveau projet plutôt que contribution à Adaptive Learner ou LibreLingo | Interfaces jugées rédhibitoires |
| D14 | 2026-12-25 | Essais sur un Android réel, simulateurs pour Android et iPhone | Matériel du mainteneur. Répond à O3 |
| D15 | 2026-12-26 | Essayer Capacitor avec une petite application avant de construire le reste | P12 reste proposé : l’essai sur téléphone décide |
| D16 | 2026-12-26 | Application mobile avec React, Vite et Capacitor | [Essai](./choix-mobile#resultats-sur-telephone) concluant sur le téléphone du mainteneur. Remplace P12 |
| D17 | 2026-12-26 | Format des cours : fichiers YAML dans le dépôt, valeurs lues comme du texte, explications propres à chaque coup aux échecs, champ `ai: true` | Validé après l’écriture de sept leçons. Remplace P5, P15, P16 et P17 |
| D18 | 2026-12-26 | **Remplacé par D33.** Cours d’échecs de départ limité à 500–800 Elo | Trois notions ne mènent pas à 1800. L’objectif du projet reste 1800. Remplace P18 |
| D19 | 2026-12-26 | Code sous AGPL-3.0 (`AGPL-3.0-only`) | Une version modifiée proposée en ligne reste libre. Répond à O1 |
| D20 | 2026-12-26 | Cours, dans `content/`, sous CC BY-SA 4.0 | Réutilisables si l’auteur est cité et le partage conservé. Répond à O2 |
| D21 | 2026-12-26 | Elo saisi à la main, avec son site et sa cadence | L’application n’invente aucun chiffre. Répond à O4 |
| D22 | 2026-12-26 | Liste des notions d’anglais de A1 à B2 avant les tests de niveau | Un test sans leçons ne mènerait à rien. Remplace P23 |
| D23 | 2026-12-26 | L’apprenant choisit ses difficultés par thème. Elles passent après les révisions du jour, avant le reste | Première des trois sources de P22. Les deux autres restent proposées |
| D24 | 2026-12-26 | Leçons d’anglais par situations (vie courante, voyage), avec les notions dont elles ont besoin. A1 et A2 d’abord | Choix du mainteneur. Une règle s’apprend mieux quand elle sert tout de suite |
| D25 | 2026-12-26 | Étape `dialogue` : répliques à choisir, sans IA | Première brique des situations. L’écoute pourra s’y ajouter |
| D26 | 2026-12-26 | Design et parcours : maquette « L’histoire ». Personnages, scènes, suite à découvrir. Niveau estimé et correction à la fin du test rapide | Choisie parmi trois. L’essai sur téléphone était jugé « confus et froid », sans « envie de revenir », et le test ne montrait ni le niveau ni les erreurs |
| D27 | 2026-12-26 | Écrans de découverte au premier lancement, et onglet « Réglages » avec une remise à zéro confirmée | Demande du mainteneur, aussi pour ses essais. Remplace P29. Le nombre d’écrans (trois, dont un à essayer) est un choix de l’agent |
| D28 | 2026-12-26 | Textes de l’interface, de l’histoire et des leçons réécrits en suivant le guide [humanizer](https://github.com/blader/humanizer). La mention « écrite avec l’IA » devient un badge « IA » | Demande du mainteneur : textes « vraiment mauvais », et une mention qui cassait l’immersion. Le ton exact et le contenu de la fenêtre du badge sont des choix de l’agent |
| D29 | 2026-12-26 | **Remplacé par D30.** Premier lancement refait : un écran qui dit ce que l’on apprend et fait choisir le cours, puis un vrai exercice à essayer. Remplace les trois écrans de D27 | Demande du mainteneur : « on ne comprend même pas ce que propose l’application ». Le déroulé et les textes sont des choix de l’agent, d’après la [recherche](./recherche-ui-ux#premier-lancement) |
| D30 | 2026-12-26 | La présentation explique l’application en plusieurs écrans avant de demander un cours. Le choix se fait avec deux bannières horizontales, visibles ensemble | Demande du mainteneur, qui a jugé D29 « nul ». Le nombre d’écrans (cinq), leur contenu et « Revoir la présentation » dans Réglages sont des choix de l’agent |
| D31 | 2026-12-26 | Chaque leçon a un niveau, et le parcours suit ces niveaux, avec des révisions | Idée du mainteneur, qui a validé la proposition : étapes A1, A2, B1, une étape « 500 à 800 Elo » aux échecs, une révision par épisode et une par étape, un seul chemin. Il a accepté d’afficher les niveaux avant la relecture d’un professeur, comme estimation. Les règles de calcul sont en P34 |
| D32 | 2026-12-26 | Style « Grand décor » : la scène remplit le haut de l’écran, et le lieu colore l’application. Newsreader et Figtree, icônes Phosphor, réglages réorganisés. Le fond bleu nuit de D26 ne sert plus que sans lieu | Choisi parmi trois, essayés sur les vrais écrans. L’interface était jugée « cheap » et « grossière », avec des icônes « bof » et des réglages « vraiment bof ». Personnages, parcours et leçons de D26 à D31 restent |
| D33 | 2026-12-26 | Le cours d’échecs va de 0 à 800, en quatre étapes, à partir des règles. Remplace D18 | Idée du mainteneur, qui a validé le plan après une recherche. L’objectif du projet reste 1800. Contenu des étapes en P37 |
| D34 | 2026-12-26 | Problèmes d’échecs facultatifs, adaptés au niveau, en plus des leçons et des révisions | Même demande : des problèmes qui font progresser sans frustrer. Règles d’une série en P38 |
| D35 | 2026-12-26 | Bouton « Écouter » dans les leçons d’anglais, avec la voix du téléphone, sans réseau. Pas encore d’exercice d’écoute | Le mainteneur trouvait que l’oral manquait. Il a écouté neuf voix sur son téléphone et les juge « assez naturelles ». Détail en P40 |
| D36 | 2026-12-26 | Anglais : toutes les bases A1 de la liste, puis du vocabulaire par thèmes, avec le son et des révisions. Avant les exercices de parole | Demande du mainteneur : « ça manque de cours sur les bases », « et du vocabulaire ». Format en P41, épisodes en P42 |
| D37 | 2026-12-26 | Un premier café au niveau A1, avant les autres ajouts de l’audit | Choix du mainteneur : on finissait A1 sans savoir commander. Détail en P48 |
| D38 | 2026-12-26 | Les adjectifs de tous les jours au niveau A1, après le premier café | Accord du mainteneur sur le manque suivant de l’audit. Détail en P49 |
| D39 | 2026-12-26 | La parole vient ensuite, d’abord sous la forme « écouter, répéter, comparer ». Un essai à part avant de l’ajouter aux leçons | Choix du mainteneur. Rien n’est noté. Détail en P50 |
| D40 | 2026-12-26 | « Écouter, répéter, comparer » entre dans les leçons d’anglais | Le mainteneur a essayé six prises sur son téléphone : « Ça marche et ça m’aide ». Détail en P50 et P51 |
| D41 | 2026-12-26 | Première suite de l’A2 : *should*, dans une situation où l’on conseille un ami, avec des phrases à voix haute | Accord du mainteneur sur le manque suivant de l’audit. Détail en P52 |
| D42 | 2026-12-26 | Suite de l’A2 : le superlatif et *who / which / that*, avant d’installer | Choix du mainteneur. Détail en P53 |
| D43 | 2026-12-26 | Suite de l’A2 : une partie des neuf notions restantes, avant d’installer | Choix du mainteneur. Détail en P54 |
| D44 | 2026-12-26 | Dernier lot A2 : les cinq notions restantes, autour d’une fête à préparer | Accord du mainteneur. Détail en P55 |
| D45 | 2026-12-26 | De nouvelles phrases pour les 33 notions d’anglais qui n’ont que deux ou trois exercices | Accord du mainteneur : les mêmes phrases reviennent en révision. Détail en P56 |
| D46 | 2026-12-26 | Lire de vrais textes (message, affiche, courriel), et une leçon A1 sur *why*, *who*, *how often* et *its* | Accord du mainteneur. Détail en P57 |
| D47 | 2026-12-26 | Corriger la prononciation avec GPT-6.3 Astra, en option, avec la clé de l’utilisateur | Demande du mainteneur, après les mesures sur des voix de synthèse : « Tu peux implémenter directement sur OpenTrame ». Détail en P58 |
| D48 | 2026-12-28 | Anglais : commencer par dire bonjour, puis suivre le nouvel ordre, en trois lots. Les questions du test rapide changent avec lui | Accord du mainteneur : « Oui, les trois lots ». Détail en P63 |
| D49 | 2026-12-28 | Icône de l’application et écran de démarrage : une bulle qui a la tête d’un personnage. Remplace P35 | Choisie parmi quatre par le mainteneur, qui trouvait l’ancien logo « un peu nul » : la plus proche des personnages de l’histoire. Écartées : une porte ouverte sur un décor, un O traversé par un fil, une bulle tissée. Voir [design](./design-trace#icone-de-l-application-et-demarrage) |
| D50 | 2026-12-28 | Anglais : apprendre à prononcer, en trois lots. Huit leçons de sons, l’oral des quatre situations A2 qui n’en avaient pas, et parler sans lire | Le mainteneur : « ça manque de cours avec du parler […] alors que c’est un élément important », puis « Oui, les trois ». Détail en P64 |
| D51 | 2026-12-28 | Anglais : ajouter de l’oral et de la prononciation dans les leçons déjà écrites | Demande du mainteneur : « revoir les cours déjà existant, pour les modifier ou enrichir avec plus de parler / prononciation ». Détail en P65 |

## Proposé

| N° | Choix | Alternative écartée |
|---|---|---|
| P1 | [Première version](/humain/premiere-version) sans serveur, compte, éditeur ni IA, sauf la correction de la prononciation (D47) | Tout construire d’un coup |
| P2 | Un seul dépôt TypeScript, espaces de travail pnpm | Un dépôt par application |
| P3 | Mobile avec Expo. **Remplacé par P12** | Application web installable. Écartée après D4 |
| P4 | Éditeur avec React et Vite | Autre cadre que l’application : pas de composants partagés |
| P5 | Cours en YAML dans le dépôt. **Décidé, voir D17** | Base de données : pas de relecture par pull request |
| P6 | Deux accords, dont un d’un relecteur reconnu | Un seul accord |
| P7 | Pas de classement au nombre de contributions | Classement : favorise la quantité |
| P8 | Réservation et paiement des cours particuliers hors d’OpenTrame | Paiement intégré |
| P9 | Notion acquise après une série d’au moins 3 réussites, sur au moins 2 jours | Pourcentage de réussite |
| P10 | Révisions espacées avec `ts-fsrs` | Algorithme maison |
| P11 | Moteur d’échecs dans les contrôles seulement, pas dans l’application | L’embarquer dès la première version |
| P12 | Mobile avec React, Vite et Capacitor, si l’essai sur téléphone réussit. Repli : Flutter. **Décidé, voir D16** | Expo, Flutter, Tauri, Wails : voir [Choix mobile](./choix-mobile) |
| P13 | Trois points de départ par cours : débuter, évaluer, choisir | Évaluation imposée, ou niveau déclaré seul |
| P14 | Une notion réussie à l’évaluation reste `fragile` et compte pour 2 réussites sur 3 | La déclarer acquise : trop de place à la chance |
| P15 | Valeurs YAML lues comme du texte. **Décidé, voir D17** | Lecture habituelle : `no` et `2019` changent de sens sans guillemets |
| P16 | Aux échecs, des explications propres à chaque coup de l’élève. **Décidé, voir D17** | Une liste de coups et une seule explication de secours, fausse au deuxième coup |
| P17 | Champ `ai: true` sur une leçon écrite avec l’IA, sans auteur obligatoire. **Décidé, voir D17** | Inscrire le mainteneur comme auteur |
| P18 | Cours d’échecs de départ limité à 500–800 Elo. **Décidé, voir D18** | Annoncer 1800 avec trois notions |
| P19 | Une notion fragile revient le lendemain, une notion acquise à la date de `ts-fsrs` | Laisser `ts-fsrs` seul : une notion fragile attendrait plusieurs jours pour rien |
| P20 | Après trois réussites de suite le même jour, passer à la notion suivante. **Remplacé par P27** | Refaire la même notion sans pouvoir l’acquérir avant le lendemain |
| P21 | Deux tests de niveau en anglais, court (20 questions) et complet (60), selon le CECRL. Voir [Niveau et lacunes](./niveau-et-lacunes) | Dix questions : bon niveau un peu plus d’une fois sur deux |
| P22 | (Première source décidée, voir D23) Lacunes trouvées par trois sources : ce que dit l’apprenant, le test complet, les erreurs répétées | Le test seul : il ne voit pas tout |
| P23 | Carte des notions d’anglais avant les tests. **Décidé, voir D22** | Écrire les questions d’abord |
| P24 | Métiers en deux temps : lots écrits par la communauté, puis dialogues créés par l’IA. Voir [IA](/humain/ia#les-dialogues-sur-son-metier) | L’IA seule : rien pour ceux qui ne paient pas |
| P25 | Un contenu créé par l’IA pour un utilisateur ne rend jamais une notion acquise, et n’explique aucune règle de grammaire | Lui faire confiance : une réponse attendue peut être fausse |
| P26 | Parcours découpé en [chapitres](./progression#chapitres), calculés depuis `requires` et les dialogues | Une liste de 35 notions. Un champ `chapters` dans le format : à écrire et à tenir à jour |
| P27 | Une [séance](./progression#prochaine-seance) mêle au plus quatre révisions et une leçon. Remplace P20 | Les révisions d’abord, seules : à une séance par jour, la simulation donnait 7 notions vues en 30 jours, contre 22 |
| P28 | **Remplacé par P33.** L’accueil montre le chapitre en cours, « Épisodes » montre l’objectif complet | Une ligne vers les 35 notions : une leçon ne la faisait pas bouger |
| P29 | **Remplacé par D27.** Première ouverture sans visite guidée ni questionnaire : un cours, un départ, une leçon. Voir [sources](./recherche-ui-ux#parcours-utilisateur) | Trois écrans de présentation |
| P30 | Le dernier choix de l’apprenant, chapitre ou thèmes prioritaires, passe en premier. Précise D23 | Un ordre fixe : le chapitre que l’on vient de choisir attendrait |
| P31 | L’histoire est dans l’application (`apps/mobile/src/stories.ts`), pas dans les cours | L’ajouter au format : à décider avant l’éditeur, pour que la communauté puisse en écrire |
| P32 | Le test rapide estime le plus haut niveau tenu : 70 % de réussite, deux questions au moins. Voir [Niveau estimé](./progression#niveau-estime) | Attendre la relecture d’un professeur, comme prévu avant D26 |
| P33 | (« Cours » remplacé par P59) Quatre onglets, un rôle chacun : « Apprendre » (où j’en suis, que faire), « Progression » (ce que je sais), « Cours », « Réglages ». Les leçons se comptent dans le premier, les notions dans le deuxième. « Progression » refait ensuite, car le mainteneur la trouvait « mal pensée » : elle ne montre plus que ce qui a été vu, par situation, sans la liste des épisodes. Voir [recherche](./recherche-ui-ux#menus-et-progression) | « Accueil » et « Épisodes » : la progression était cachée en bas de page, et trois comptes se mélangeaient |
| P34 | Niveau d’un épisode : celui de sa notion la plus haute. La révision d’étape remplace celle du dernier épisode. Rien n’est enregistré, tout vient des réponses. Voir [étapes](./progression#etapes-par-niveau) et [révisions](./progression#revisions-du-parcours) | Découper les épisodes pour ne garder qu’un niveau dans chacun : les dialogues perdraient leurs règles. Un champ dans la progression : à migrer et à sauvegarder |
| P35 | **Remplacé par D49.** Icône de l’application et écran de démarrage : une bulle avec un trait qui monte. Voir [design](./design-trace#icone-de-l-application-et-demarrage) | L’icône par défaut de Capacitor, qui était encore là |
| P36 | Échiquier en bois, comme celui du club, avec des pièces pleines et des flèches jaunes. Voir [design](./design-trace#echiquier) | Le plateau bleu pâle à flèches violettes, qui ne ressemblait plus au reste. Un plateau coloré selon le lieu : les cases changeraient d’une leçon à l’autre |
| P37 | Contenu des quatre étapes d’échecs (D33) : 15 notions, 32 leçons. Une étape a un nom, pas un Elo. Voir [parcours](./recherche-echecs#le-parcours) | Nommer les étapes « 0 à 400 », « 400 à 600 » : rien ne le mesure |
| P38 | Règles des problèmes (D34) : séries de six, environ trois réussites sur quatre, un seul « Défi » au-dessus du niveau. Voir [problèmes](./recherche-echecs#les-problemes) | Tout un peu au-dessus du niveau : deux échecs sur trois dans la simulation |
| P39 | Explications des problèmes construites depuis des faits vérifiés par le code. Voir [banque](./echecs#banque-de-problemes) | Des centaines d’explications à écrire, ou l’IA |
| P40 | Extension Android maison pour la voix, choix automatique d’une voix britannique puis américaine, jamais de voix en ligne. Voir [la voix](./choix-mobile#la-voix) | `@capacitor-community/text-to-speech` : il présente comme disponibles des voix non téléchargées, et ne répond pas après un arrêt |
| P41 | Étape `words` : une liste de mots, puis des questions construites par l’application. Voir [Mots](./format-cours#mots) | Écrire chaque question en `gap-choice` : trois fois plus de texte à relire. Un état par mot : le calcul des révisions se fait par notion |
| P42 | Quatre situations A1 (famille, journée, logement, pharmacie), pour se servir des bases et des mots | Sans elles, les bases iraient dans des épisodes A2, qui en ont besoin, ou dans des épisodes sans dialogue |
| P43 | Étape `listening` : une phrase lue par le téléphone, une question, un seul essai. Le texte vient après la réponse, ou avant si l’on ne peut pas écouter, et la réponse est alors `assisted`. Voir [Écoute](./format-cours#ecoute) | Laisser réessayer : le texte et la traduction, affichés pour expliquer, donneraient la réponse. Passer l’exercice sans voix : la leçon ne finirait jamais |
| P44 | L’écoute a ses propres leçons, une par épisode de situation. Aucune écoute dans le test rapide ni « Je connais déjà » | L’ajouter aux leçons existantes : une leçon finie redeviendrait « à faire ». Une notion « Écoute » à part : elle sortirait de sa situation |
| P45 | Dans les `words`, une partie des questions se pose à l’oreille quand il y a une voix. Lire le mot reste un exercice complet | Compter la lecture comme une aide : dans un train, une liste ne serait jamais acquise |
| P46 | Neuf autres leçons d’anglais, choisies par l’[audit](./audit-cours) : nombres et prix, verbes, ville, vêtements, météo, verbes irréguliers (deux), noms que l’on ne compte pas, *I work* ou *I’m working* | Commencer par *should* ou le superlatif : ils ne bloquent aucune autre leçon |
| P47 | Une notion d’échecs de plus, « Enfilades et attaques à la découverte », dans « Gagner du matériel ». Précise P37 : 16 notions, 33 leçons | Deux notions et deux épisodes, pour deux idées proches |
| P48 | Épisode `first-cafe`, après « Visiter un logement » : *some / any* demande les questions et négations avec *do*, *there is* et *can*. Il prend la nourriture, *would like*, *some / any* et *this / that*, qui restent des préalables du restaurant et des achats | Passer `cafe-restaurant` en A1 : il a besoin de *could you*, de niveau A2. Le mettre avant l’appartement : il faudrait y ajouter ces leçons, et l’épisode en aurait dix |
| P49 | Cinq notions d’adjectifs, chacune dans l’épisode où elle sert : les plus simples (premières rencontres), les gens (famille), les lieux (appartement), l’humeur (rhume), *right / wrong* (train). Un dialogue de plus, `emma-is-worried`, dans l’épisode du rhume, le plus court des épisodes de situation | Une seule notion de soixante mots : trop longue à réviser d’un bloc, et loin des situations |
| P50 | Enregistrer avec `getUserMedia`, dans la page : Capacitor sait déjà demander le micro. Le son se mesure **dans l’enregistrement**, pas en direct. Il reste en mémoire et s’efface à la phrase suivante. Voir [la parole](./choix-mobile#la-parole) | Une extension Android de plus, à garder si l’arrêt automatique échoue encore. Mesurer en direct : l’essai a montré que cela casse sur le téléphone |
| P51 | Étape `speaking`, jamais notée : toujours `assisted`, hors des révisions et des évaluations (`isScored`). Une leçon de quatre phrases à la fin de chaque situation A1. Voir [À voix haute](./format-cours#a-voix-haute) | La mettre dans les révisions : rien n’y compte, la même révision reviendrait sans fin. Toutes les situations A2 d’un coup : les quatre dernières en ont (D41 à D44) |
| P52 | Épisode `give-advice`, après le week-end : *should*, *like / love / enjoy + -ing*, *bored / boring*, *if* et *when* au présent, puis Liam, une écoute, Sarah et quatre phrases à voix haute. Quatre à six exercices par règle, et huit pour *should*, pour des révisions moins répétitives | *Should* seul : le dialogue n’aurait servi qu’une règle, et les trois autres auraient fini dans des épisodes sans situation |
| P53 | Épisode `show-around`, après `give-advice` : Emma visite Manchester. Deux leçons par règle, puis deux dialogues, une écoute de guide et quatre phrases à voix haute | Une situation par règle : le superlatif seul ne donne qu’une visite, et *who* seul une présentation. « La plus vieille bibliothèque », « les gens qui y travaillent » vont ensemble |
| P54 | Épisode `lost-property`, après `show-around` : *mine / yours*, *somebody / anything*, *was / were + -ing*, *to / into / from*, autour du sac vert laissé dans le bus. Une leçon de quatre ou cinq exercices par règle, puis deux dialogues, une écoute et quatre phrases à voix haute | Les neuf notions d’un coup : un épisode trop long, et *give me the book* ou *to* pour le but n’y servent pas |
| P55 | Épisode `plan-a-party`, après `lost-property` : *I’m meeting Sarah at six*, l’absence de *the*, *give it to me*, *to* pour le but, *turn it off*, autour de l’anniversaire de Grace. Cinq exercices par règle, six pour les verbes à particule | Deux petits lots : *give* et *to* pour le but n’ont pas assez à dire seuls, et une fête à préparer se sert des cinq |
| P56 | Ces phrases vont dans `practice`, une liste à part sur la notion : quatre par notion, servies **en révision seulement**, une fois la règle apprise. Voir [Révisions](./progression#revisions) | 33 leçons de plus dans le parcours : elles passeraient avant la suite pour qui a déjà fini l’épisode, et feraient répéter une règle le jour même plutôt que plus tard. Des exercices ajoutés aux leçons : une leçon finie redeviendrait à faire |
| P57 | Étape `reading` : un court texte, une à trois questions en français, la phrase qui répond surlignée après chaque réponse, la traduction à la fin. Une leçon par situation, en tête de ses leçons, pour neuf situations A1 et A2. Voir [Lecture](./format-cours#lecture) | De vrais documents recopiés : droits d’auteur, et trop difficiles en A1. Des questions en anglais : elles testeraient la question autant que le texte. La traduction dès le début : on lirait le français |
| P58 | Corriger la prononciation avec GPT-6.3 Astra, en option, avec la clé de l’utilisateur et son accord avant le premier envoi de sa voix. La phrase attendue est donnée, seules les réponses `sure` sont corrigées, avec deux conseils au plus, et rien ne compte comme une faute. Chaque mot se colore, et le bouton principal est « Réessayer » ou « Continuer » (demande du mainteneur, 27 décembre). L’envoi à OpenAI n’est pas expliqué pendant l’exercice : le mainteneur y voit une gêne. Il l’est dans les Réglages et, une fois, avant (P61). Les conseils sont écrits dans l’application, pas par le modèle. Sans clé, l’exercice « écouter, répéter, comparer » reste tel quel. À confirmer avec d’autres vraies voix. Voir [la correction](./choix-mobile#la-correction-de-la-prononciation) et [les mesures](./audit-cours#corriger-les-sons) | La reconnaissance du téléphone : elle invente des mots. Le modèle libre et Voxtral Small : trop d’erreurs manquées. GPT-Live : fait pour des conversations |
| P59 | Onglet « S’entraîner » à la place de « Cours » : révisions du jour, entraînement par exercice et par sujet, leçons d’un sujet en avance. « Travailler un thème » et « Problèmes » quittent « Apprendre ». « Changer », en haut, suffit pour les cours. Les thèmes prioritaires (D23) restent dans les Réglages. Idée du mainteneur, détail de l’agent. Voir [entraînement](./progression#entrainement) | Un cinquième onglet : « Cours » ne sert que rarement. Garder le lien en bas d’« Apprendre » : le mainteneur le trouvait « presque caché » |
| P60 | Un son court à chaque correction, juste ou faux, actif au départ et réglable dans « Réglages ». Joué par `Verdict`, donc par tous les exercices, sauf `quiet` : parole et solution demandée. Idée du mainteneur, détail de l’agent. Voir [interaction](./design-trace#interaction) | Des fichiers audio : une licence à suivre, pour deux notes. Se taire quand le téléphone est en vibreur : il faudrait du code Android, et l’absence de son passerait pour une panne |
| P61 | La correction de la prononciation est proposée une seule fois, avant le premier exercice de parole : « Me faire corriger » ou « Continuer sans ». La clé se colle sur place, sans quitter la leçon. Sans le prix, à sa demande : il n’est dit qu’avec la clé qu’OpenAI facture l’usage. Idée du mainteneur, détail de l’agent. Voir [la correction](./choix-mobile#la-correction-de-la-prononciation) | La laisser dans les Réglages seulement : on ne la trouve pas au moment où elle sert. La proposer à chaque leçon : cela gêne l’immersion. La demander au premier lancement : on ne sait pas encore à quoi elle sert |
| P62 | Échecs : une idée par écran, le texte **au-dessus** du plateau, la consigne en gras avec « Vous avez les Blancs », la pièce concernée encadrée et ses cases marquées d’un point. Tout tient sans défiler, et la notation des coups n’est plus affichée. Les 33 leçons sont réécrites dans ce sens, exercices et réponses inchangés. Le mainteneur trouvait que cela « manque de clarté ». Voir [explications](./echecs#explications) | Garder le texte sous le plateau : le bouton le cachait. Un seul écran avec tout le texte : jusqu’à 314 caractères, pour environ 130 visibles |
| P63 | **Accepté (D48).** Anglais : commencer par « Dire bonjour, dire son nom », avec des phrases entières et sans règle, puis un épisode A1 sur les goûts, et remettre chaque règle dans l’épisode où elle sert. Voir [le plan](./recherche-anglais#le-plan-propose) | Mettre `first-meeting` en tête sans rien écrire : sa scène demande déjà *What do you do?* et *a teacher*. Garder l’ordre : aucun des six cours comparés ne commence ainsi |
| P64 | **Lots acceptés (D50), détail proposé.** Étape `sounds` : un son à reconnaître, deux ou trois réponses, un seul essai, puis les mots à comparer. Huit notions du thème « Prononciation », une par épisode, juste avant les situations. `recall` sur une étape `speaking` : dire la phrase avant de la lire. **Toute phrase déjà dite se redit aussi de mémoire.** Voir [Sons](./format-cours#sons) et [À voix haute](./format-cours#a-voix-haute) | Des étapes `listening` : trois réponses au moins, une scène, et rien pour comparer. Un épisode entier de prononciation : trop loin des mots où chaque son sert. Ajouter des phrases aux anciennes leçons : elles repasseraient « à faire » |
| P65 | Chaque leçon de règles ou de mots finit par deux phrases à dire, une à répéter et une de mémoire (90 leçons, 180 phrases). Un dialogue terminé peut se rejouer à voix haute, sans rien enregistrer. **Une phrase à dire ne retient plus une leçon qui a d’autres exercices** (`neededSteps`) : une leçon déjà faite le reste, et ses nouvelles phrases attendent dans « S’entraîner », « Parler ». Voir [À voix haute](./format-cours#a-voix-haute) | Des phrases obligatoires : toutes les leçons déjà faites repasseraient « à faire ». Une option par étape : l’auteur devrait y penser à chaque fois. Rejouer chaque dialogue d’office : trop long, et impossible dans un lieu public |

P26 à P36 ont été choisis le 26 décembre 2026 par un agent, à la demande du mainteneur (« Prends les décisions ») ou pour réaliser D26, D31 à D34. P36 répond à sa demande de mieux intégrer les cours d’échecs au thème. Ils restent « Proposé » jusqu’à son essai sur téléphone.

## Ouvert

| N° | Question | Recommandation | Bloque |
|---|---|---|---|
| O1 | Licence du code. **Répondu par D19** | | |
| O2 | Licence des cours. **Répondu par D20** | | |
| O3 | Plateforme de test. **Répondu par D14** | | |
| O4 | Source de l’Elo affiché. **Répondu par D21** | | |
| O5 | Critères du relecteur reconnu | Aucune | Éditeur |
| O6 | Aide visuelle pour la prononciation et les situations | Aucune | Leçons concernées |
| O7 | Marque « OpenTrame » à l’INPI | À vérifier par le mainteneur | Nom de domaine, publication |
| O8 | Identifiant de l’application (`dev.opentrame.app` pour l’instant) | Nom de domaine du projet, inversé. **Impossible à changer après publication** | Publication sur les boutiques |
| O9 | Autorisation ajoutée à l’AGPL pour les boutiques d’applications | À étudier | **Première contribution extérieure :** il faudrait ensuite l’accord de chaque auteur |

<style scoped>
table:first-of-type td:nth-child(2) { white-space: nowrap; }
</style>
