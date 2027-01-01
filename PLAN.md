# Plan : vocabulaire, évaluation et niveau B1 (anglais)

**Validé par le mainteneur le 1er janvier 2027** (D52 et D53 dans `docs/agents/decisions.md`) : les mots, 80 % pour réussir l’évaluation, les minimums par partie, et aucun blocage. Le reste du détail de l’évaluation est proposé (P93). **Fait : la première série de mots, le suivi de chaque mot, les deux séries de mots en entier et les deux évaluations.** **Validé aussi, le même jour** (D54) : les neuf épisodes B1, leur ordre, la première série de mots avant la deuxième, et la règle *both, either, neither*. Les épisodes 20 à 28 sont écrits. La suite est [plus bas](#niveau-b1).

But : **A1 → évaluation → A2 → évaluation → B1**, avec assez de mots pour que l’évaluation ait un sens.

## Où on en est

Comparaison avec la [liste de l’examen A2 Key](https://www.cambridgeenglish.org/tr/Images/506886-a2-key-2020-vocabulary-list.pdf) de Cambridge, version 2025, environ 1 720 entrées comptées :

| | Entrées couvertes |
|---|---|
| Avant ce plan, niveaux A1 et A2 | 711, soit 41 % |
| Avec la première série (200 mots) | 922, soit 54 % |
| Avec la deuxième série A1 (328 mots) | 1 061, soit 62 % |
| Avec les deux séries (499 mots) | 1 237, soit 72 % |
| **Aujourd’hui, avec toutes les leçons B1** | **1 358, soit 79 %** |

- Comptage automatique, à quelques points près. « Couvert » veut dire présent dans une liste ou une phrase juste, pas appris.
- Il reste environ 360 entrées, volontairement laissées de côté : *kangaroo*, *octopus*, *CD player*, doublons américains (*elevator*, *movie*), variantes, mots que l’on devine.

## Étapes

- [x] **1. Première série :** V1 à V25, en 25 leçons courtes, une par liste. Le plan en prévoyait 17, une par épisode, mais une leçon n’appartient qu’à une notion : deux listes sur des thèmes différents se révisent mieux à part.
- [x] **2. Suivre chaque mot.** Une erreur ne compte plus pour toute la liste : seul le mot raté revient. Règles dans `docs/agents/progression.md`, choix en P94.
- [x] **3. Deuxième série, A1 :** V26 à V41, en 16 leçons courtes, dont huit avec une lecture, une par épisode (P95).
- [x] **4. Évaluation A1 → A2 :** 82 questions, le calcul et l’écran (P96). Questions relues par une IA, par aucune personne. La durée et le seuil restent à vérifier avec de vrais élèves.
- [x] **5. Deuxième série, A2 :** V42 à V63, en 22 leçons courtes, dont neuf avec une lecture, une par épisode (P97).
- [x] **6. Évaluation A2 → B1 :** 96 questions, avec le même calcul et le même écran (P98). Relues par une IA, par aucune personne.
- [x] **7. Leçons B1.** Les dix épisodes existent : « Quoi de neuf ? » (19) et les neuf prévus, avec les deux séries de mots (D54, P101 à P104). Détail dans [l’ordre de travail](#l-ordre-de-travail).

À chaque série, réutiliser les mots dans les dialogues et les lectures de l’épisode : un mot vu une seule fois se retient mal.

## Évaluation de niveau

### Ce qui existe déjà

| | Sert à | Pourquoi cela ne suffit pas |
|---|---|---|
| **Test rapide** | Trouver par où commencer | 10 questions au plus, pas faites pour mesurer un niveau |
| **Révision du niveau**, après la dernière leçon | Revoir dix notions | Les exercices sont déjà connus, avec la correction. Elle ne conclut rien |

### La forme

Après la révision du niveau, une évaluation de **40 questions, environ 20 minutes** (durée à mesurer) :

| Partie | Questions | Minimum |
|---|---|---|
| Grammaire | 14 | 10 |
| Mots | 14 | 10 |
| Comprendre : écoute et lecture | 12 | 8 |
| **Total** | **40** | **32, soit 80 %** |

- **Pourquoi 40 :** avec 80 % demandés, quelqu’un qui sait répondre à 60 % des questions passerait 17 fois sur 100 avec 10 questions, et moins d’une fois sur 100 avec 40.
- **80 % est exigeant :** il faut en savoir un peu plus. Avec ces minimums, celui qui sait 80 % des réponses passe environ 54 fois sur 100, celui qui en sait 85 %, 82 fois, et celui qui en sait 90 %, 97 fois. C’est un calcul, avec des questions de même difficulté.
- **Pourquoi un minimum par partie :** une bonne grammaire ne doit pas cacher un manque de mots. Avec 80 % au total, la moitié par partie ne suffit plus à l’empêcher : quelqu’un à 60 % sur les mots et 95 % ailleurs passerait 75 fois sur 100. Avec 10, 10 et 8, c’est 28 fois.
- **Questions jamais vues dans les leçons.** Sinon, on mesure la mémoire. Il en faut au moins 80 par niveau, pour deux essais différents.
- **Pas de correction pendant l’évaluation.** À la fin, chaque erreur mène à sa leçon.
- **L’oral n’est pas noté**, et l’écran le dit.
- **Sans voix sur le téléphone,** ou si l’on ne peut pas écouter, toute l’écoute est retirée. Les mêmes proportions sont demandées sur le reste, et le résultat le signale.

### Le résultat

| Résultat | Condition | Ce que l’application propose |
|---|---|---|
| **« Vous pouvez commencer le niveau A2 »** | 32 sur 40, et le minimum partout | Commencer A2 |
| **Presque** | 28 à 31, ou une partie sous le minimum | Les leçons à revoir, puis un nouvel essai |
| **Pas encore** | Moins de 28 | Les épisodes à reprendre |

- **L’évaluation ne bloque jamais (décidé).** « Presque » et « Pas encore » proposent aussi « Continuer quand même ». Elle reste disponible plus tard.
- On dit que l’on peut commencer A2, jamais « vous avez le niveau A1 » : aucun professeur n’a relu les niveaux.
- Un nouvel essai est possible dès le lendemain, avec d’autres questions.
- On peut la passer sans avoir fait les leçons, si l’on connaît déjà le niveau.
- Une erreur rend la notion « à retravailler » : elle revient en révision.

### Côté code

**Fait.** Règles du calcul dans `docs/agents/progression.md`, forme des questions dans `docs/agents/format-cours.md`, choix en P96.

- Rien ne nomme la matière : les échecs pourront s’en servir, avec un fichier de questions par étape.
- Les questions sont dans `content/courses/english-fr/questions/` : `a1.yaml` et `a2.yaml`.
- Cette banque servira aussi au test court et au test complet déjà prévus (P21).

**Le seuil de 80 % est à vérifier après les premiers essais** : si des élèves à l’aise échouent souvent, les questions sont peut-être trop dures.

## Les 500 mots

Tous sont dans la liste de Cambridge, et aucun n’apparaissait avant ce plan dans une liste ou une phrase juste du cours. Leur utilité est l’avis de l’agent : pas de mesure de fréquence, pas de relecture par un professeur. Les mots les plus utiles sont dans la première série.

« Notion » dit où va la liste : une notion existante du cours, ou une nouvelle. L’épisode A1 1 ne reçoit rien : on y apprend des phrases entières.

### Première série, A1 (88 mots, 11 listes)

| N° | Épisode | Liste | Mots | Notion | À signaler |
|---|---|---|---|---|---|
| V1 | 2 · Se présenter, parler de soi | **Apprendre** | *lesson* la leçon · *sentence* la phrase · *mean* vouloir dire · *homework* les devoirs · *pencil* le crayon · *notebook* le cahier · *classroom* la salle de classe · *dictionary* le dictionnaire | nouvelle | *Homework* reste au singulier |
| V2 | 3 · Présenter sa famille | **Les proches** | *boy* le garçon · *baby* le bébé · *teenager* l’adolescent · *boyfriend* le petit ami · *girlfriend* la petite amie · *grandfather* le grand-père · *mum* maman · *dad* papa | `words-family` | *Grandmother* est déjà enseigné, pas *grandfather* |
| V3 | 4 · Dire ce que l’on aime | **Loisirs et sport** | *hobby* le loisir · *picture* l’image · *drawing* le dessin · *story* l’histoire · *team* l’équipe · *player* le joueur · *ball* le ballon · *win* gagner | `words-free-time` | *Story* est une histoire racontée, pas *history* |
| V4 | 4 · Dire ce que l’on aime | **Encore des verbes** | *begin* commencer · *choose* choisir · *remember* se souvenir · *practise* s’entraîner · *get dressed* s’habiller · *sit down* s’asseoir · *laugh* rire · *cry* pleurer | nouvelle | *Practise* le verbe, *practice* le nom |
| V5 | 5 · Raconter sa journée | **Petits mots, 1** | *sometimes* parfois · *also* aussi · *almost* presque · *soon* bientôt · *another* un autre · *during* pendant · *finally* enfin · *quickly* vite | nouvelle | *During* est suivi d’un nom : *during lunch* |
| V6 | 5 · Raconter sa journée | **Au bureau** | *computer* l’ordinateur · *desk* le bureau (le meuble) · *screen* l’écran · *website* le site web · *customer* le client · *manager* le responsable · *paper* le papier · *list* la liste | `words-work` | *Desk* est le meuble, *office* le lieu |
| V7 | 6 · Visiter un logement | **Meubles et pièces** | *cupboard* le placard · *shelf* l’étagère · *sofa* le canapé · *mirror* le miroir · *oven* le four · *washing machine* le lave-linge · *toilet* les toilettes · *rubbish* les ordures | `words-home` | Le *p* de *cupboard* ne se dit pas |
| V8 | 7 · Commander dans un café | **À manger** | *salt* le sel · *pepper* le poivre · *rice* le riz · *pasta* les pâtes · *onion* l’oignon · *mushroom* le champignon · *strawberry* la fraise · *jam* la confiture | `words-food` | *Pasta* est au singulier |
| V9 | 8 · Dire ce qui ne va pas | **Le corps** | *hand* la main · *arm* le bras · *leg* la jambe · *eye* l’œil · *ear* l’oreille · *nose* le nez · *face* le visage · *finger* le doigt | `words-body` | En anglais, on dit *my hand*, pas *the hand* |
| V10 | 8 · Dire ce qui ne va pas | **La santé** | *body* le corps · *heart* le cœur · *neck* le cou · *medicine* le médicament · *pain* la douleur · *nurse* l’infirmier · *dentist* le dentiste · *rest* se reposer | `words-body` | Faux amis : *pain* et *medicine* |
| V11 | 9 · Demander son chemin, prendre le train | **En ville** | *corner* le coin · *city centre* le centre-ville · *square* la place · *entrance* l’entrée · *exit* la sortie · *roundabout* le rond-point · *along* le long de · *through* à travers | `words-town` | *Place* ne veut pas dire « une place » de ville |

### Première série, A2 (112 mots, 14 listes)

| N° | Épisode | Liste | Mots | Notion | À signaler |
|---|---|---|---|---|---|
| V12 | 1 · À l’hôtel, à l’aéroport | **Le voyage** | *guest* le client (d’un hôtel) · *passenger* le passager · *journey* le trajet · *swimming pool* la piscine · *pillow* l’oreiller · *view* la vue · *tourist* le touriste · *available* disponible | nouvelle | Faux ami : *journey* n’est pas la journée |
| V13 | 2 · Raconter son week-end, ses projets | **La fin de l’année** | *September* septembre · *October* octobre · *November* novembre · *December* décembre · *spring* le printemps · *autumn* l’automne · *date* la date · *holiday* les vacances | `words-weather` | Les huit autres mois sont déjà enseignés |
| V14 | 2 · Raconter son week-end, ses projets | **La nature** | *tree* l’arbre · *mountain* la montagne · *lake* le lac · *forest* la forêt · *hill* la colline · *island* l’île · *countryside* la campagne · *horse* le cheval | nouvelle | Le *s* de *island* ne se dit pas |
| V15 | 3 · Conseiller un ami | **Penser et décider** | *believe* croire · *agree* être d’accord · *decide* décider · *hope* espérer · *happen* se passer · *improve* améliorer · *save* économiser · *share* partager | nouvelle | *I agree*, jamais *I am agree* |
| V16 | 3 · Conseiller un ami | **Petits mots, 2** | *perhaps* peut-être · *probably* probablement · *instead* à la place · *however* cependant · *while* pendant que · *quite* assez · *especially* surtout · *exactly* exactement | nouvelle | *While* est suivi d’une phrase, *during* d’un nom |
| V17 | 4 · Au café et au restaurant | **À table** | *plate* l’assiette · *bowl* le bol · *spoon* la cuillère · *waiter* le serveur · *slice* la tranche · *fresh* frais · *sweet* sucré · *fried* frit | nouvelle | *Plate* n’est pas le plat (*dish*) |
| V18 | 5 · Faire des achats | **Vêtements et accessoires** | *skirt* la jupe · *boots* les bottes · *belt* la ceinture · *scarf* l’écharpe · *pocket* la poche · *sunglasses* les lunettes de soleil · *suit* le costume · *wallet* le portefeuille | `words-clothes` | Ne pas mettre *skirt* avec *shirt* |
| V19 | 5 · Faire des achats | **L’argent** | *cash* les espèces · *credit card* la carte de crédit · *cost* coûter · *spend* dépenser · *borrow* emprunter · *lend* prêter · *pair* la paire · *gift* le cadeau | nouvelle | *Borrow* et *lend* se confondent souvent |
| V20 | 6 · Faire visiter sa ville | **Visiter** | *castle* le château · *famous* célèbre · *village* le village · *century* le siècle · *north* le nord · *south* le sud · *east* l’est · *west* l’ouest | nouvelle | Le *t* de *castle* ne se dit pas |
| V21 | 7 · Retrouver un objet perdu | **Décrire un objet** | *handbag* le sac à main · *camera* l’appareil photo · *laptop* l’ordinateur portable · *leather* en cuir · *wooden* en bois · *gold* en or · *silver* en argent · *round* rond | nouvelle | Faux ami : *camera* est surtout un appareil photo |
| V22 | 7 · Retrouver un objet perdu | **Un problème urgent** | *accident* l’accident · *fire* le feu · *police station* le commissariat · *steal* voler (dérober) · *hit* heurter · *break down* tomber en panne · *shout* crier · *hurry* se dépêcher | nouvelle | *Steal* est « dérober », *fly* est « voler » dans les airs |
| V23 | 8 · Préparer une fête | **La fête** | *invitation* l’invitation · *celebrate* fêter · *join* rejoindre · *prepare* préparer · *offer* proposer · *loud* fort (un son) · *fun* amusant · *singer* le chanteur | nouvelle | *Fun* est « amusant », *funny* est « drôle » |
| V24 | 9 · Raconter ses expériences | **Donner son impression** | *amazing* incroyable · *awful* affreux · *strange* étrange · *frightened* effrayé · *rich* riche · *poor* pauvre · *warm* chaud (agréable) · *high* haut | nouvelle | *High* pour une montagne, *tall* pour une personne |
| V25 | 9 · Raconter ses expériences | **La vie, les aventures** | *be born* naître · *grow up* grandir · *become* devenir · *discover* découvrir · *foreign* étranger · *climb* grimper · *catch* attraper · *dream* rêver | nouvelle | *I was born*, jamais *I am born* |

### Deuxième série, A1 (128 mots, 16 listes)

Écrites. Cinq listes ont une notion à part au lieu de la notion existante prévue d’abord : V27, V31, V36, V37 et V38 (P95).

| N° | Épisode | Liste | Mots | Notion | À signaler |
|---|---|---|---|---|---|
| V26 | 2 · Se présenter | **Informations personnelles** | *age* l’âge · *nationality* la nationalité · *single* célibataire · *partner* le conjoint · *area* le quartier · *password* le mot de passe · *ID card* la carte d’identité · *text message* le SMS | nouvelle | *I am thirty*, jamais *I have thirty* |
| V27 | 2 · Se présenter | **Les métiers** | *cleaner* l’agent d’entretien · *mechanic* le mécanicien · *farmer* l’agriculteur · *pilot* le pilote · *scientist* le scientifique · *artist* l’artiste · *journalist* le journaliste · *chef* le chef cuisinier | `words-jobs` | *I’m a pilot*, avec *a* |
| V28 | 3 · Famille | **Décrire quelqu’un** | *slim* mince · *pretty* joli, mignon · *blond* aux cheveux blonds · *brave* courageux · *good-looking* beau (une personne) · *popular* apprécié · *helpful* serviable · *pleasant* agréable | `words-people` | Faux ami : *brave* |
| V29 | 3 · Famille | **Les animaux** | *rabbit* le lapin · *mouse* la souris · *puppy* le chiot · *kitten* le chaton · *sheep* le mouton · *duck* le canard · *lion* le lion · *snake* le serpent | nouvelle | *Mouse, mice* ; *sheep* ne change pas au pluriel |
| V30 | 4 · Ce que l’on aime | **Les sports** | *cycling* le vélo · *running* la course à pied · *fishing* la pêche · *skiing* le ski · *sailing* la voile · *skating* le patin · *riding* l’équitation · *gym* la salle de sport | `words-free-time` | *Go cycling, go fishing* |
| V31 | 4 · Ce que l’on aime | **Musique et écrans** | *band* le groupe de musique · *radio* la radio · *television* la télévision · *news* les informations · *cartoon* le dessin animé · *magazine* le magazine · *comic* la bande dessinée · *cinema* le cinéma | `words-media` | *The news is*, au singulier |
| V32 | 5 · Sa journée | **Les gestes** | *brush* brosser · *cut* couper · *dry* sécher · *pull* tirer · *push* pousser · *throw* lancer · *relax* se détendre · *stand* être debout | `words-verbs` | *Cut* ne change pas au passé |
| V33 | 5 · Sa journée | **L’emploi du temps** | *midday* midi · *midnight* minuit · *weekday* le jour de semaine · *beginning* le début · *end* la fin · *diary* l’agenda · *calendar* le calendrier (au mur) · *timetable* l’horaire | `words-time` | *Agenda* existe en anglais : l’ordre du jour |
| V34 | 5 · Sa journée | **L’entreprise** | *business* les affaires · *staff* le personnel · *project* le projet · *earn* gagner (de l’argent) · *uniform* l’uniforme · *career* la carrière · *factory* l’usine · *worker* l’ouvrier | `words-work` | *Earn* de l’argent, *win* un match |
| V35 | 6 · Logement | **Les parties de la maison** | *roof* le toit · *ceiling* le plafond · *carpet* la moquette · *curtain* le rideau · *hall* l’entrée · *garage* le garage · *dining room* la salle à manger · *armchair* le fauteuil | `words-home` |  |
| V36 | 6 · Logement | **Objets de la maison** | *blanket* la couverture · *clock* l’horloge · *drawer* le tiroir · *bin* la poubelle · *heating* le chauffage · *wardrobe* l’armoire · *cooker* la cuisinière (l’appareil) · *soap* le savon | `words-household` | *Cooker* est l’appareil, *cook* la personne |
| V37 | 7 · Café | **À manger, 2** | *garlic* l’ail · *honey* le miel · *cereal* les céréales · *grapes* le raisin · *bean* le haricot · *toast* le pain grillé · *banana* la banane · *steak* le steak | `words-more-food` | Faux ami : *raisin* est le raisin sec |
| V38 | 8 · Ce qui ne va pas | **Le corps et les soins** | *brain* le cerveau · *blood* le sang · *toe* l’orteil · *toothache* le mal de dents · *toothbrush* la brosse à dents · *temperature* la température · *healthy* en bonne santé · *sick* malade | `words-care` |  |
| V39 | 8 · Ce qui ne va pas | **Humeur, 2** | *afraid* effrayé · *unhappy* malheureux · *pleased* satisfait · *upset* contrarié · *serious* sérieux · *mad* fou · *hate* détester · *feelings* les sentiments | `words-feelings` | *I am afraid*, « j’ai peur » |
| V40 | 9 · Son chemin, le train | **Les transports** | *tram* le tramway · *motorbike* la moto · *bicycle* le vélo · *lorry* le camion · *coach* le car · *helicopter* l’hélicoptère · *railway* le chemin de fer · *motorway* l’autoroute | `words-town` | *Coach* est un car, *car* une voiture |
| V41 | 9 · Son chemin, le train | **Où est-ce ?** | *under* sous · *above* au-dessus de · *between* entre · *beside* à côté de · *in front of* devant · *against* contre · *downstairs* en bas · *top* le haut | nouvelle | Après `place-prepositions` |

### Deuxième série, A2 (171 mots, 22 listes)

Écrites. Chaque liste a sa notion, même V44, V51 et V55, prévues d’abord dans une notion existante (P97). *Storm* est sorti de V44 : il se dit aussi d’un orage, et une question le refusait à tort. Une phrase de la leçon l’emploie.

| N° | Épisode | Liste | Mots | Notion | À signaler |
|---|---|---|---|---|---|
| V42 | 1 · Hôtel, aéroport | **Préparer son voyage** | *pack* faire sa valise · *fly* prendre l’avion · *guidebook* le guide (le livre) · *accommodation* l’hébergement · *sightseeing* le tourisme · *postcard* la carte postale · *tour* la visite guidée · *licence* le permis | nouvelle | Deux *c* et deux *m* à *accommodation* |
| V43 | 1 · Hôtel, aéroport | **La chambre d’hôtel** | *sheet* le drap · *shampoo* le shampoing · *alarm clock* le réveil · *receptionist* le réceptionniste · *repair* réparer · *extra* supplémentaire · *double* double · *electricity* l’électricité | nouvelle |  |
| V44 | 2 · Week-end | **Le ciel et la météo** | *fog* le brouillard · *thunderstorm* l’orage · *cloudy* nuageux · *season* la saison · *moon* la lune · *star* l’étoile · *air* l’air | `words-sky` |  |
| V45 | 2 · Week-end | **Dehors** | *camping* le camping (l’activité) · *tent* la tente · *picnic* le pique-nique · *field* le champ · *grass* l’herbe · *path* le sentier · *farm* la ferme · *ground* le sol | nouvelle | *Campsite* est le lieu, *camping* l’activité |
| V46 | 2 · Week-end | **La compétition** | *competition* la compétition · *race* la course · *goal* le but · *score* le score · *fan* le supporter · *stadium* le stade · *prize* le prix (gagné) · *training* l’entraînement | nouvelle | *Prize* se gagne, *price* se paie |
| V47 | 3 · Conseiller un ami | **Dire et supposer** | *suggest* suggérer · *allow* permettre · *continue* continuer · *discuss* discuter de · *describe* décrire · *guess* deviner · *suppose* supposer · *receive* recevoir | nouvelle | *Discuss a problem*, sans *about* |
| V48 | 3 · Conseiller un ami | **Les études** | *exam* l’examen · *subject* la matière · *mark* la note · *history* l’histoire (la matière) · *science* les sciences · *maths* les maths · *textbook* le manuel · *fail* échouer | nouvelle | *Pass an exam* veut dire « réussir » |
| V49 | 4 · Restaurant | **Cuisiner** | *recipe* la recette · *ingredient* l’ingrédient · *boil* faire bouillir · *bake* cuire au four · *mix* mélanger · *roast* rôti · *grilled* grillé · *sauce* la sauce | nouvelle |  |
| V50 | 4 · Restaurant | **Au restaurant, 2** | *waitress* la serveuse · *snack* l’en-cas · *tasty* savoureux · *oil* l’huile · *mineral water* l’eau minérale · *lemonade* la limonade · *mug* la grande tasse · *serve* servir | nouvelle |  |
| V51 | 5 · Achats | **Vêtements, 2** | *sweater* le pull · *shorts* le short · *tights* les collants · *trainers* les baskets · *raincoat* l’imperméable · *cap* la casquette · *ring* la bague · *necklace* le collier | `words-outfits` | *Shorts* et *tights* sont au pluriel |
| V52 | 5 · Achats | **Au magasin** | *shopping* les courses · *shop assistant* le vendeur · *discount* la remise · *department store* le grand magasin · *purse* le porte-monnaie · *try on* essayer (un vêtement) · *for sale* à vendre · *cheque* le chèque | nouvelle | *For sale* : à vendre ; *in the sale* : en solde |
| V53 | 6 · Visiter sa ville | **La culture** | *theatre* le théâtre · *gallery* la galerie · *exhibition* l’exposition · *painting* le tableau · *art* l’art · *capital* la capitale · *harbour* le port · *playground* l’aire de jeux | nouvelle |  |
| V54 | 6 · Visiter sa ville | **La nature, 2** | *coast* la côte · *ocean* l’océan · *desert* le désert · *wood* le bois · *nature* la nature · *environment* l’environnement · *insect* l’insecte · *wildlife* la faune | nouvelle | *Desert* et *dessert* ne se disent pas pareil |
| V55 | 6 · Visiter sa ville | **Décrire un endroit** | *crowded* bondé · *modern* moderne · *local* local · *unusual* inhabituel · *huge* immense · *international* international | `words-places-more` |  |
| V56 | 7 · Objet perdu | **Matière et aspect** | *wool* la laine · *metal* le métal · *plastic* le plastique · *striped* à rayures · *pale* pâle · *soft* doux · *thin* fin · *wide* large | nouvelle | Faux ami : *large* veut dire « grand » |
| V57 | 7 · Objet perdu | **Petits objets** | *scissors* les ciseaux · *envelope* l’enveloppe · *stamp* le timbre · *headphones* le casque audio · *battery* la batterie · *toy* le jouet · *comb* le peigne · *keyboard* le clavier | nouvelle | Le *b* de *comb* ne se dit pas |
| V58 | 7 · Objet perdu | **Ennuis et voiture** | *danger* le danger · *ambulance* l’ambulance · *trouble* les ennuis · *missing* disparu · *drop* laisser tomber · *petrol* l’essence · *tyre* le pneu · *engine* le moteur | nouvelle |  |
| V59 | 8 · Fête | **La fête, 2** | *event* l’événement · *group* le groupe · *balloon* le ballon de baudruche · *costume* le déguisement · *poster* l’affiche · *dancer* le danseur · *wish* le souhait · *kiss* le baiser | nouvelle | Faux ami : un costume d’homme est un *suit* |
| V60 | 8 · Fête | **En ligne** | *online* en ligne · *app* l’application · *download* télécharger · *click* cliquer · *link* le lien · *video* la vidéo · *social media* les réseaux sociaux · *print* imprimer | nouvelle |  |
| V61 | 9 · Expériences | **Donner son impression, 2** | *scary* effrayant · *fantastic* fantastique · *surprising* surprenant · *real* réel · *deep* profond · *dead* mort | nouvelle | *Scary* fait peur, *scared* a peur |
| V62 | 9 · Expériences | **Verbes pour raconter** | *die* mourir · *draw* dessiner · *invent* inventer · *explore* explorer · *complete* terminer · *enter* entrer dans · *ride* monter à (cheval, vélo) · *collect* collectionner | nouvelle | *Enter the room*, sans *in* |
| V63 | 9 · Expériences | **Petits mots, 3** | *actually* en fait · *recently* récemment · *suddenly* soudain · *unfortunately* malheureusement · *luckily* heureusement · *immediately* immédiatement · *except* sauf · *several* plusieurs | nouvelle | Faux ami : *actually* n’est pas « actuellement » |

## Niveau B1

**Décidé** (D54) le 1er janvier 2027, sur la proposition P100 : neuf épisodes après « Quoi de neuf ? » (épisode 19), **comme en A1 et en A2**. Les histoires et les mots peuvent encore changer au moment d’écrire.

| | Leçons |
|---|---|
| Règles : les 41 notions B1 alors sans leçon, et une nouvelle | 42 |
| Scènes : par épisode, une lecture, une écoute, deux dialogues et une leçon à voix haute | 45 |
| Mots, première série : trois listes par épisode, 216 mots | 27 |
| Mots, deuxième série : trois autres listes par épisode, 216 mots | 27 |
| **Total** | **141** |

Pour comparer, les notions A1 ont 129 leçons, et celles de A2 en ont 118.

### Les épisodes

La personne habite toujours Manchester, avec les mêmes voisins et collègues. L’ordre suit les règles : aucune n’arrive avant celles dont elle a besoin.

| Épisode | Titre | Situation | L’histoire |
|---|---|---|---|
| 20 | **Le poste de Sarah** | Parler de son parcours | Sarah part pour Londres, et son poste est libre. Vous vous présentez : ce que vous avez fait, depuis quand, et pourquoi vous. |
| 21 | **Un week-end à Londres** | Organiser un voyage, se renseigner | Sarah vous invite. Il faut choisir un train, demander poliment, et changer de plan quand la ligne est fermée. |
| 22 | **Le nouveau voisin** | Faire connaissance, trouver des points communs | Daniel s’installe dans l’appartement 5. Grace veut tout savoir, et c’est vous qui faites sa connaissance. |
| 23 | **De l’eau au plafond** | Signaler un problème, réclamer | Une tache grandit dans votre salon. D’où vient l’eau ? Il faut appeler, expliquer, puis réclamer. |
| 24 | **La vieille photo** | Raconter un souvenir | Derrière un placard, vous trouvez une photo de 1971. Rose, la vieille dame de l’appartement 1, se souvient de tout. |
| 25 | **Une bonne résolution** | Parler de sa santé et de ses habitudes | Liam vous inscrit à une course. Le médecin, lui, voudrait d’abord que vous dormiez. |
| 26 | **Le film de Ben** | Défendre son avis | Ben a tourné un petit film, et il veut un avis honnête. Tout le bureau en a un, et personne n’a le même. |
| 27 | **On m’a dit que…** | Rapporter ce que quelqu’un a dit | Une rumeur circule au bureau. Qui a dit quoi, et à qui ? Vous remontez jusqu’à la source. |
| 28 | **Et si vous partiez ?** | Peser une décision | On vous propose un poste à Dublin, près d’Emma. Il reste une semaine pour répondre. |

### Les règles et les scènes

| Épisode | Règles | Scènes |
|---|---|---|
| 20 | Present perfect ou prétérit · *have been + -ing* · *good at* et les autres petits mots · *without asking* | Lire une offre d’emploi · écouter des collègues parler de leur parcours · expliquer à Ben pourquoi ce poste · passer l’entretien |
| 21 | Questions indirectes · Must et mustn’t · Might et may · Be going to ou will · *much better, a bit older* | Lire un avis de travaux · écouter des annonces de gare · se renseigner au guichet · changer le plan avec Sarah |
| 22 | So do I, neither do I · Isn’t it, don’t you · Who called? Questions sans do ni did · Myself, yourself · Each other · Both, either, neither | Lire le mot du voisin dans l’entrée · écouter Grace et ses questions · le rencontrer dans l’escalier · dîner à trois |
| 23 | Passif au présent et au prétérit · *so* et *such* · *must be* et *can’t be* · *throw it away* | Lire le contrat d’entretien · écouter le répondeur du plombier · appeler la propriétaire · réclamer, parce que personne n’est venu |
| 24 | Used to · Could et was able to · Had + participe passé · For, during, while | Lire le dos de la photo et un vieil article · écouter la voisine raconter · lui poser des questions · raconter l’histoire à Emma |
| 25 | To ou -ing après un verbe · Make et let · Vouloir ou demander que quelqu’un fasse · Few, a few, little, a little · As … as | Lire le programme de la course · écouter les conseils du club · voir le médecin · convaincre Liam de ralentir |
| 26 | Although, however, despite · Fortunately, clearly, apparently · Actually, eventually · Probably et definitely avec une négation · As ou like | Lire l’invitation et quatre avis · écouter ceux du bureau · répondre à Ben, avec honnêteté · se mettre d’accord sur un film |
| 27 | Discours indirect · He asked where I was, told me to wait · Quand supprimer who, which, that · The person I talked to, préposition à la fin · What, whose, where pour relier | Lire le message de Steve et le mot de Helen · écouter trois versions de la même histoire · demander qui a dit quoi · rapporter la réunion à Sarah, au téléphone |
| 28 | When et as soon as pour le futur · If + présent, will · If + prétérit, would · Know, want, believe sans -ing | Lire l’offre de Dublin · écouter les avis de chacun · peser le pour et le contre avec Grace · annoncer votre choix, quel qu’il soit |

- **Une règle nouvelle :** *both, either, neither*. Elle manquait au cours, et une des sources la place en B1.
- **Quatre règles déjà aperçues en A2**, à traiter plus vite : *who, which, that* supprimés (« the photos you took »), la place de la particule (*turn it off*), *fortunately* et les mots proches, *actually*.
- **Restent en B2 :** le troisième conditionnel, *should have*, *must have* et *will be + -ing*. Une des sources les met en B1, le cours les a déjà classés en B2.

### Les mots

Comparaison avec la [liste de l’examen B1 Preliminary](https://www.cambridgeenglish.org/pl/Images/506887-b1-preliminary-vocabulary-list.pdf) de Cambridge, version d’août 2025, environ 3 100 entrées comptées. Elle reprend plus de 90 % de celle de A2.

| | Entrées couvertes |
|---|---|
| Avant les leçons B1 | 1 267, soit 41 % |
| Avec la première série B1 (216 mots) | 1 549, soit 50 % |
| **Aujourd’hui, avec les deux séries B1** (432 mots) | **1 769, soit 57 %** |

- **57 %, ce n’est pas assez pour dire « prêt pour B2 ».** Pour arriver à 70 %, il faudrait environ 400 entrées de plus. Une [étude](https://www.enl.auth.gr/gala/14th/Papers/English%20papers/Milton&Alexiou.pdf) place le niveau B1 entre 2 750 et 3 250 mots connus en anglais, sur un test de 5 000 mots : le cours en aurait environ 1 700.
- Les 432 mots sont tous dans la liste de Cambridge, et aucun n’est dans une liste ou une phrase juste du cours. Un script l’a vérifié, et chacun n’apparaît qu’une fois. 76 manquaient aussi pour A2.
- Le choix et les traductions sont de l’agent : pas de mesure de fréquence, pas de relecture par un professeur.
- Une liste, une notion, une leçon courte, comme pour les séries précédentes. Une lecture par épisode et par série.

#### Première série, B1 (216 mots, 27 listes)

| N° | Épisode | Liste | Mots | À signaler |
|---|---|---|---|---|
| V64 | 20 | **Chercher un emploi** | *apply* postuler · *interview* l’entretien · *employer* l’employeur · *contact* contacter · *salary* le salaire · *skill* la compétence · *qualification* le diplôme · *experience* l’expérience | *Apply for a job* |
| V65 | 20 | **Réussir** | *achieve* atteindre (un but) · *succeed* réussir (à faire) · *success* la réussite · *progress* les progrès · *ability* la capacité · *responsible* responsable · *reliable* fiable · *confident* sûr de soi | *Progress* n’a pas de pluriel |
| V66 | 20 | **Dans l’entreprise** | *organise* organiser · *deal with* s’occuper de · *attend* assister à · *employee* le salarié · *produce* produire · *product* le produit · *industry* l’industrie · *presentation* la présentation | Faux ami : *attend* n’est pas « attendre » |
| V67 | 21 | **Avant le départ** | *abroad* à l’étranger · *arrange* prévoir (un rendez-vous) · *confirm* confirmer · *reserve* réserver · *departure* le départ · *arrival* l’arrivée · *ferry* le ferry · *brochure* la brochure |  |
| V68 | 21 | **Se déplacer** | *public transport* les transports en commun · *traffic jam* l’embouteillage · *crossroads* le carrefour · *pavement* le trottoir · *route* l’itinéraire · *destination* la destination · *fare* le prix du trajet · *vehicle* le véhicule | *Pavement* : *sidewalk* aux États-Unis. Faux ami : *route* |
| V69 | 21 | **Comparer, choisir** | *choice* le choix · *compare* comparer · *avoid* éviter · *include* comprendre (inclure) · *advantage* l’avantage · *disadvantage* l’inconvénient · *convenient* pratique · *necessary* nécessaire | *Avoid* est suivi de *-ing* |
| V70 | 22 | **Les relations** | *relationship* la relation · *friendship* l’amitié · *get on* s’entendre · *trust* faire confiance à · *introduce* présenter (quelqu’un) · *stranger* l’inconnu · *neighbourhood* le quartier · *belong* appartenir | Faux amis : *stranger* n’est pas « étranger », *introduce* n’est pas « introduire » |
| V71 | 22 | **Le caractère** | *generous* généreux · *honest* honnête · *selfish* égoïste · *sensible* raisonnable · *cheerful* joyeux · *strict* strict · *jealous* jaloux · *bossy* qui commande tout le monde | Faux ami : *sensible* |
| V72 | 22 | **Parler ensemble** | *joke* la blague · *opinion* l’avis · *chat* bavarder · *mention* mentionner · *promise* promettre · *apologise* s’excuser · *argue* se disputer · *disagree* ne pas être d’accord | Faux ami : *argue* |
| V73 | 23 | **Ce qui ne marche plus** | *fix* réparer · *replace* remplacer · *damage* abîmer · *pipe* le tuyau · *plug* la prise · *switch* l’interrupteur · *lock* fermer à clé · *hole* le trou | *Repair* est déjà dans V43 : *fix* est plus familier |
| V74 | 23 | **Quand ça ne va pas** | *complain* se plaindre · *delay* le retard · *reply* répondre · *refuse* refuser · *reason* la raison · *fault* la faute · *solve* résoudre · *deliver* livrer | Faux ami : *deliver* n’est pas « délivrer » |
| V75 | 23 | **Une maison propre** | *tidy* ranger · *housework* le ménage · *messy* en désordre · *dust* la poussière · *iron* repasser · *dishwasher* le lave-vaisselle · *throw away* jeter · *waste* gaspiller | *Housework* ne se compte pas ; le *r* de *iron* ne s’entend pas au Royaume-Uni |
| V76 | 24 | **Autrefois** | *memory* le souvenir · *nowadays* de nos jours · *former* ancien (d’avant) · *at first* au début · *traditional* traditionnel · *old-fashioned* démodé · *generation* la génération · *period* la période | *Former* se place avant le nom : *my former boss* |
| V77 | 24 | **Une aventure** | *adventure* l’aventure · *hide* se cacher · *escape* s’échapper · *appear* apparaître · *disappear* disparaître · *rescue* sauver · *realise* comprendre (soudain) · *notice* remarquer | Verbes à part : *hide, hid, hidden* |
| V78 | 24 | **Petits repères** | *previous* précédent · *afterwards* ensuite · *meanwhile* pendant ce temps · *at least* au moins · *in the end* finalement · *anyway* de toute façon · *by mistake* par erreur · *on purpose* exprès | *Eventually* veut aussi dire « finalement » : vu avec la règle des faux amis |
| V79 | 25 | **Ses habitudes** | *habit* l’habitude · *active* actif · *energy* l’énergie · *diet* l’alimentation · *get fit* se remettre en forme · *recommend* recommander · *stressful* stressant · *weak* faible | |
| V80 | 25 | **Chez le médecin** | *appointment* le rendez-vous · *patient* le patient · *illness* la maladie · *fever* la fièvre · *injure* blesser · *prescription* l’ordonnance · *pill* le cachet · *recover* se rétablir | *Appointment* : jamais pour un rendez-vous entre amis |
| V81 | 25 | **Conseiller, essayer** | *advise* conseiller · *give up* arrêter (une habitude) · *persuade* convaincre · *warn* prévenir (d’un danger) · *consider* envisager · *attempt* tenter · *effort* l’effort · *aim* l’objectif | *Advise* avec un *s*, *advice* avec un *c*. *Give up smoking*, avec *-ing* |
| V82 | 26 | **Une soirée au cinéma** | *character* le personnage · *plot* l’intrigue · *scene* la scène · *director* le réalisateur · *audience* le public · *review* la critique · *comedy* la comédie · *documentary* le documentaire | Faux amis : *character*, *audience* |
| V83 | 26 | **Alors, c’était comment ?** | *brilliant* génial · *terrible* horrible · *enjoyable* agréable · *disappointing* décevant · *confusing* déroutant · *clear* clair · *typical* typique · *ordinary* banal | Faux ami : *terrible* est toujours négatif |
| V84 | 26 | **Nuancer** | *completely* complètement · *extremely* extrêmement · *rather* plutôt · *slightly* légèrement · *nearly* presque · *mainly* principalement · *generally* en général · *obviously* évidemment | *Nearly* et *almost* (V5) veulent dire la même chose |
| V85 | 27 | **Faire passer un message** | *announce* annoncer · *inform* informer · *remind* rappeler (faire penser à) · *explanation* l’explication · *note* le mot (écrit) · *translate* traduire · *interrupt* interrompre · *hang up* raccrocher | *Remind me to call*, mais *remember to call* |
| V86 | 27 | **C’est sûr ?** | *fact* le fait · *truth* la vérité · *false* faux · *certain* certain · *doubt* le doute · *example* l’exemple · *detail* le détail · *exact* exact | *In fact* : « en fait » |
| V87 | 27 | **Une réunion** | *report* le compte rendu · *document* le document · *conference* la conférence · *decision* la décision · *option* l’option · *method* la méthode · *result* le résultat · *purpose* le but (à quoi ça sert) | Presque tous ressemblent au français : vite appris, mais à bien prononcer |
| V88 | 28 | **Ce qui pourrait arriver** | *chance* la possibilité · *opportunity* l’occasion · *possible* possible · *impossible* impossible · *likely* probable · *future* l’avenir · *plan* le projet · *challenge* le défi | Faux ami : *chance* n’est pas la chance (*luck*) |
| V89 | 28 | **L’environnement** | *protect* protéger · *destroy* détruire · *recycle* recycler · *climate change* le changement climatique · *planet* la planète · *pollution* la pollution · *litter* les déchets (par terre) · *flood* l’inondation |  |
| V90 | 28 | **Relier ses idées** | *as well* aussi · *therefore* donc · *otherwise* sinon · *whether* si (oui ou non) · *unless* sauf si · *whatever* quoi que · *according to* selon · *within* en moins de | *Whether* ne sert pas pour une condition : *if* |

#### Deuxième série, B1 (216 mots, 27 listes)

| N° | Épisode | Liste | Mots | À signaler |
|---|---|---|---|---|
| V91 | 20 | **Les professions** | *lawyer* l’avocat · *accountant* le comptable · *architect* l’architecte · *hairdresser* le coiffeur · *secretary* le secrétaire · *librarian* le bibliothécaire · *firefighter* le pompier · *soldier* le soldat | *I’m a lawyer*, avec *a* |
| V92 | 20 | **Le temps de travail** | *full-time* à plein temps · *part-time* à temps partiel · *temporary* temporaire · *permanent* permanent · *unemployed* au chômage · *retire* prendre sa retraite · *volunteer* le bénévole · *wages* la paie |  |
| V93 | 20 | **Après le lycée** | *education* les études, l’enseignement · *college* l’établissement d’études supérieures · *degree* le diplôme universitaire · *certificate* le certificat · *graduate* obtenir son diplôme · *lecture* le cours magistral · *essay* la dissertation · *research* la recherche | Faux amis : *college*, *lecture* |
| V94 | 21 | **Passer la frontière** | *border* la frontière · *customs* la douane · *visa* le visa · *boarding pass* la carte d’embarquement · *cabin* la cabine · *land* atterrir · *weigh* peser · *embassy* l’ambassade | Faux ami : *customs*, la douane |
| V95 | 21 | **À visiter** | *palace* le palais · *cathedral* la cathédrale · *tower* la tour · *statue* la statue · *fountain* la fontaine · *attraction* le site touristique · *ancient* antique, très ancien · *historic* historique | Faux ami : *ancient* |
| V96 | 21 | **Combien ?** | *distance* la distance · *mile* le mile (1,6 km) · *length* la longueur · *height* la hauteur, la taille · *weight* le poids · *currency* la monnaie (d’un pays) · *speed* la vitesse · *amount* la quantité |  |
| V97 | 22 | **La famille, suite** | *nephew* le neveu · *niece* la nièce · *grandson* le petit-fils · *granddaughter* la petite-fille · *twin* le jumeau · *marriage* le mariage · *childhood* l’enfance · *elderly* âgé | *Marriage* est l’union, *wedding* la fête |
| V98 | 22 | **L’apparence** | *attractive* attirant · *handsome* beau (un homme) · *cute* mignon · *ugly* laid · *curly* bouclé · *bald* chauve · *moustache* la moustache · *middle-aged* d’âge moyen |  |
| V99 | 22 | **Ses loisirs, suite** | *take up* se mettre à (une activité) · *chess* les échecs · *board game* le jeu de société · *puzzle* le casse-tête · *instrument* l’instrument · *knit* tricoter · *hike* faire une randonnée · *photography* la photographie | *Knit* : le *k* ne s’entend pas |
| V100 | 23 | **Dans l’appartement** | *balcony* le balcon · *rug* le tapis · *cushion* le coussin · *duvet* la couette · *kettle* la bouilloire · *freezer* le congélateur · *ladder* l’échelle · *bulb* l’ampoule | Faux ami : *duvet* |
| V101 | 23 | **Sur l’ordinateur** | *file* le fichier · *software* le logiciel · *search* chercher (sur un site) · *connect* connecter · *install* installer · *update* mettre à jour · *delete* supprimer · *record* enregistrer (un son) |  |
| V102 | 23 | **Au toucher, à l’œil** | *sharp* coupant · *thick* épais · *narrow* étroit · *loose* ample, mal fixé · *smooth* lisse · *rough* rugueux · *steep* raide (une pente) · *tiny* minuscule | *Loose* n’est pas *lose* |
| V103 | 24 | **Le temps des châteaux** | *king* le roi · *queen* la reine · *army* l’armée · *enemy* l’ennemi · *battle* la bataille · *war* la guerre · *peace* la paix · *flag* le drapeau | Le roi et la reine des échecs : même mot |
| V104 | 24 | **Une enquête** | *crime* la criminalité, le délit · *thief* le voleur · *rob* voler, braquer · *arrest* arrêter · *judge* le juge · *prison* la prison · *guilty* coupable · *prove* prouver | *Rob* une banque, *steal* de l’argent |
| V105 | 24 | **Des gestes** | *touch* toucher · *knock* frapper (à la porte) · *shake* secouer · *pour* verser · *fold* plier · *hang* accrocher · *kick* donner un coup de pied · *slip* glisser | *Shake, shook, shaken* |
| V106 | 25 | **Le corps, suite** | *shoulder* l’épaule · *lip* la lèvre · *knee* le genou · *ankle* la cheville · *thumb* le pouce · *elbow* le coude · *bone* l’os · *skin* la peau | Le *k* de *knee* et le *b* de *thumb* ne s’entendent pas |
| V107 | 25 | **Le sport, suite** | *athlete* l’athlète · *compete* participer à une compétition · *league* le championnat · *beat* battre · *point* le point · *pitch* le terrain (de football) · *court* le court (de tennis) · *helmet* le casque | *Beat* une équipe, *win* un match |
| V108 | 25 | **Au marché, encore** | *cabbage* le chou · *cucumber* le concombre · *pea* le petit pois · *flour* la farine · *lamb* l’agneau · *salmon* le saumon · *spicy* épicé · *bitter* amer | Le *l* de *salmon* ne s’entend pas |
| V109 | 26 | **Les médias** | *article* l’article · *headline* le gros titre · *author* l’auteur · *publish* publier · *channel* la chaîne · *programme* l’émission · *advertisement* la publicité · *celebrity* la célébrité | *Advertisement* : souvent *ad* ou *advert* |
| V110 | 26 | **Musique et spectacle** | *stage* la scène (le lieu) · *musician* le musicien · *drum* le tambour · *tune* l’air (la mélodie) · *festival* le festival · *poem* le poème · *sculpture* la sculpture · *entertainment* le divertissement | Faux ami : *stage* |
| V111 | 26 | **Ce que l’on ressent** | *annoyed* agacé · *embarrassed* gêné · *ashamed* honteux · *disappointed* déçu · *anxious* anxieux · *exhausted* épuisé · *relieved* soulagé · *delighted* ravi | *Embarrassed* est « gêné », pas « embarrassant » |
| V112 | 27 | **Vivre ensemble** | *society* la société · *government* le gouvernement · *politician* le politicien · *election* l’élection · *public* public · *population* la population · *tax* l’impôt · *affect* avoir un effet sur | Faux ami : *society* n’est pas l’entreprise |
| V113 | 27 | **L’argent, suite** | *bank account* le compte en banque · *coin* la pièce (de monnaie) · *afford* avoir les moyens de · *worth* qui vaut · *bargain* la bonne affaire · *accept* accepter · *owe* devoir (de l’argent) · *loan* le prêt | Faux ami : *coin* |
| V114 | 27 | **S’engager** | *reduce* réduire · *admit* admettre · *expect* s’attendre à · *intend* avoir l’intention de · *depend* dépendre · *duty* le devoir · *deserve* mériter · *exist* exister | *It depends on*, pas *of* |
| V115 | 28 | **Les paysages** | *valley* la vallée · *cliff* la falaise · *cave* la grotte · *waterfall* la cascade · *stream* le ruisseau · *wave* la vague · *stone* la pierre · *sand* le sable | Faux ami : *cave* |
| V116 | 28 | **Les animaux, suite** | *bear* l’ours · *monkey* le singe · *goat* la chèvre · *frog* la grenouille · *bee* l’abeille · *butterfly* le papillon · *whale* la baleine · *shark* le requin |  |
| V117 | 28 | **Le temps qu’il fera** | *forecast* les prévisions · *sunshine* le soleil (la lumière) · *shade* l’ombre · *breeze* la brise · *mild* doux (le temps) · *freezing* glacial · *thunder* le tonnerre · *lightning* les éclairs | *Lightning* ne se compte pas |

### L’ordre de travail

Trois épisodes à la fois : règles, première série de mots et scènes ensemble, avec relecture par une IA et essai à chaque lot.

- [x] **7a.** Épisodes 20 à 22 : 15 règles, 9 listes, 15 scènes, soit 39 leçons (P101). Relues par une IA, par aucune personne.
- [x] **7b.** Épisodes 23 à 25 : 13 règles, 9 listes, 15 scènes, soit 37 leçons (P102). Relues par une IA, par aucune personne.
- [x] **7c.** Épisodes 26 à 28 : 14 règles, 9 listes, 15 scènes, soit 38 leçons (P103). Relues par une IA, par aucune personne.
- [x] **7d.** Deuxième série de mots : 27 leçons (P104). Relues par une IA, par aucune personne.

À chaque lot, quatre phrases d’entraînement par règle, comme en A1 et A2 (P56). **Pas d’évaluation B1 pour l’instant :** elle ouvrirait un niveau B2 vide, avec trop peu de mots pour avoir un sens.

Sources des règles : [examenglish](https://www.examenglish.com/grammar/b1_grammar.html), [programme B1 de l’université Ca’ Foscari](https://www.unive.it/pag/fileadmin/user_upload/centri/CLA/documenti/Sillabi/Inglese/B1_syllabus.pdf) et la liste CEFR-J déjà suivie par le cours. Situations : [British Council](https://learnenglish.britishcouncil.org/level/understand-your-level/b1-intermediate), qui cite les voyages, les projets, les souvenirs, le travail et le fait de justifier un avis.
