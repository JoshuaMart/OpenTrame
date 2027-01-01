# Plan : vocabulaire et évaluation de niveau (anglais)

**Validé par le mainteneur le 1er janvier 2027** (D52 et D53 dans `docs/agents/decisions.md`) : les mots, 80 % pour réussir l’évaluation, les minimums par partie, et aucun blocage. Le reste du détail de l’évaluation est proposé (P93). **Fait : la première série de mots, le suivi de chaque mot, les deux séries de mots en entier et les deux évaluations.** Restent les leçons B1.

But : **A1 → évaluation → A2 → évaluation → B1**, avec assez de mots pour que l’évaluation ait un sens.

## Où on en est

Comparaison avec la [liste de l’examen A2 Key](https://www.cambridgeenglish.org/tr/Images/506886-a2-key-2020-vocabulary-list.pdf) de Cambridge, version 2025, environ 1 720 entrées comptées :

| | Entrées couvertes |
|---|---|
| Avant ce plan, niveaux A1 et A2 | 711, soit 41 % |
| Avec la première série (200 mots) | 922, soit 54 % |
| Avec la deuxième série A1 (328 mots) | 1 061, soit 62 % |
| **Aujourd’hui, avec les deux séries** (499 mots) | **1 237, soit 72 %** |

- Comptage automatique, à quelques points près. « Couvert » veut dire présent dans une liste ou une phrase juste, pas appris.
- Il reste environ 490 entrées, volontairement laissées de côté : *kangaroo*, *octopus*, *CD player*, doublons américains (*elevator*, *movie*), variantes, mots que l’on devine.

## Étapes

- [x] **1. Première série :** V1 à V25, en 25 leçons courtes, une par liste. Le plan en prévoyait 17, une par épisode, mais une leçon n’appartient qu’à une notion : deux listes sur des thèmes différents se révisent mieux à part.
- [x] **2. Suivre chaque mot.** Une erreur ne compte plus pour toute la liste : seul le mot raté revient. Règles dans `docs/agents/progression.md`, choix en P94.
- [x] **3. Deuxième série, A1 :** V26 à V41, en 16 leçons courtes, dont huit avec une lecture, une par épisode (P95).
- [x] **4. Évaluation A1 → A2 :** 82 questions, le calcul et l’écran (P96). Questions relues par une IA, par aucune personne. La durée et le seuil restent à vérifier avec de vrais élèves.
- [x] **5. Deuxième série, A2 :** V42 à V63, en 22 leçons courtes, dont neuf avec une lecture, une par épisode (P97).
- [x] **6. Évaluation A2 → B1 :** 96 questions, avec le même calcul et le même écran (P98). Relues par une IA, par aucune personne.
- [ ] **7. Leçons B1.** Un seul épisode existe. Avant cela, réussir l’évaluation A2 ne mène presque nulle part.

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
