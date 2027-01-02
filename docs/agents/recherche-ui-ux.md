# Recherche UI/UX

::: info Document de référence
Recherche menée avant le choix de la maquette. « Vous » désigne le mainteneur. Seule la maquette D a été retenue.
:::

Recherche faite le 25 décembre 2026. Les numéros (règle 1, règle 2…) sont repris dans les notes affichées à côté des maquettes.

## L'essentiel

- **Ce qui fait consensus est peu spectaculaire** : une action évidente par écran, des libellés écrits, des contrastes suffisants, de grandes zones à toucher.
- **Pour apprendre, l'explication après une erreur compte plus que le score.** C'est le point le mieux étayé de cette recherche.
- **La gamification a des effets partagés.** Elle doit rester facultative et ne jamais punir une absence.
- **Les effets de mode de 2025-2026 (verre translucide, IA partout) sont à prendre avec prudence.** Leur coût en lisibilité ou en confiance est signalé par plusieurs sources.

## Règles établies

« Solide » : norme officielle ou méta-analyse. « Moyen » : étude d'éditeur ou recommandation d'experts. « Fragile » : petite étude ou source unique.

| N° | Règle | Pourquoi | Dans cette app | Appui |
|---|---|---|---|---|
| 1 | Une seule action principale par écran, le reste à la demande | Google mesure que les éléments clés sont repérés jusqu'à 4 fois plus vite quand la mise en page les met en avant [1]. Au-delà de deux niveaux de détails cachés, on se perd [2] | L'accueil propose une étape à faire. Le détail des notions s'ouvre ensuite | Moyen |
| 2 | Des mots avec les icônes | Dans l'étude de Google, retirer les libellés a fait baisser l'utilisabilité [1] | Navigation et boutons toujours écrits | Moyen |
| 3 | Des zones à toucher d'au moins 44 à 48 px | La norme impose 24 px minimum [3], Android recommande 48 dp [4] | Réponses et boutons à 48 px ou plus. Cases de l'échiquier autour de 44 px | Solide |
| 4 | Glisser n'est jamais obligatoire | WCAG 2.5.7 : il faut une solution en touchant simplement [5] | Échecs : toucher la pièce, puis la case. Éditeur : boutons monter et descendre | Solide |
| 5 | Contraste de 4,5:1 pour le texte, 3:1 pour les pièces et contrôles | WCAG 1.4.3 et 1.4.11 [6][7] | Pas de texte sur image ni sur fond translucide | Solide |
| 6 | Jamais la couleur seule | WCAG 1.4.1 : rouge contre vert ne suffit pas [8] | Juste ou faux : un mot et un signe. Échiquier : points, cadres et anneaux | Solide |
| 7 | Après une erreur, expliquer pourquoi, tout de suite | Une méta-analyse (104 comparaisons, 6 124 personnes) trouve un effet positif du feedback (g = 0,35). Juste après l'exercice, donner la réponse ou l'expliquer fait mieux que « juste / faux » [9] | L'explication part de l'erreur précise, compare avec le français, puis fait réessayer | Solide |
| 8 | Montrer la maîtrise notion par notion, et laisser choisir | Des élèves utilisent ces estimations pour cibler leurs faiblesses. Ils préfèrent choisir la notion et laisser le système choisir l'exercice [10] | « Acquis », « fragile », « à voir » pour chaque notion, plutôt que des points | Fragile (6 élèves) |
| 9 | Le jeu est facultatif, sans série quotidienne | 15 entretiens et plus de 30 000 messages d'utilisateurs de Duolingo décrivent stress et abandon, surtout avec les classements [11]. Une enquête auprès de 307 utilisateurs trouve des effets mitigés et une possible fatigue [12] | Pas de coffre, de gemme ni de classement. Repères hebdomadaires désactivables | Moyen |
| 10 | Espacer les révisions | Une méta-analyse (48 expériences, 3 411 personnes) trouve un effet moyen à fort en langue seconde [a] | Une notion ratée revient quelques jours plus tard, et la date est affichée | Solide, lu en extrait |
| 11 | L'IA dit ce qu'elle sait et se laisse corriger | NN/g lie la confiance à la transparence, au contrôle et à la constance [13] | « Pourquoi cet exercice ? » et une mémoire que l'on peut lire et effacer. Tout le parcours marche sans IA | Moyen |
| 12 | Les panneaux du bas restent courts | Bouton Fermer visible, jamais empilés, jamais pour enchaîner des pages [14]. L'article cite une app de musique où un geste accidentel fait quitter la leçon | Réservés au signalement d'erreur et au détail d'une notion | Moyen |
| 13 | L'échiquier d'abord (sans objet depuis D56) | Pleine largeur et carré [15]. Placé bas pour jouer d'une main [16]. Coordonnées, dernier coup et coups légaux réglables chez Chess.com [17] | Plateau sur toute la largeur, consigne au-dessus, commandes en dessous | Moyen |
| 14 | L'éditeur montre ce que verra l'apprenant | Easygenerator vise des auteurs sans bagage technique : blocs fréquents à portée, rendu fidèle [18]. LibreLingo demandait des fichiers YAML et des outils de développeur [19] | Édition visuelle par défaut, vue code en option, aperçu toujours visible | Moyen |
| 15 | Une relecture à états simples | GitHub : commenter, approuver, demander une modification [20]. Weblate : nombre d'accords requis [21]. Google Docs : suggestions acceptées une à une [22] | Deux accords, dont un d'un relecteur reconnu. Le bouton Publier dit ce qui manque | Moyen |
| 16 | Un français simple | Le service public britannique conseille de couper les phrases de plus de 25 mots et d'expliquer les termes techniques [23] | Consignes courtes, « present perfect » expliqué à la première apparition | Moyen |

## Tendances : que garder ?

| Tendance | Décision | Raison |
|---|---|---|
| Design « expressif » (grandes formes, couleurs fortes, gros titres) | **Oui, avec mesure** | Bons résultats chez Google, mais l'étude vient de l'éditeur. Une forte minorité préfère le calme [1]. La maquette A l'explore, la C prend le contre-pied |
| Verre translucide (« Liquid Glass ») | **Non** | NN/g montre du texte illisible sur du texte et des commandes qui se déplacent [24] |
| Tout passer par un chat IA | **Non** | L'app doit marcher sans IA. L'IA apparaît là où elle aide : explication, choix du prochain exercice |
| Séries quotidiennes et rappels culpabilisants | **Non** | Voir règle 9. C'est aussi votre principal reproche à Duolingo |
| Tableaux de bord remplis de cartes | **Non** | Voir règle 1. L'accueil répond à deux questions : où j'en suis, que faire maintenant |

## Ce que montrent les deux projets écartés

J'ai regardé des captures d'Adaptive Learner et de LibreLingo (le projet d'origine, pas le fork).

- **Adaptive Learner** : gris foncé sur noir, cadres dans des cadres, options et niveaux visibles en permanence. Sa présentation décrit six méthodes et sept modes de leçon [25].
- **LibreLingo** : boutons radio bruts du navigateur, peu de hiérarchie. Le projet est archivé depuis juin 2026 [19].

À éviter donc : l'apparence par défaut, l'accumulation de modes et l'absence d'identité.

## Liste des écrans

La liste proposée est conservée : rien dans la recherche ne justifie de la changer. J'ai seulement ajouté, dans l'accueil, un panneau « ce que l'app a retenu de vous » (règle 11).

## Parcours utilisateur

Recherche du 26 décembre 2026, après un premier essai jugé mauvais dès l’ouverture par le mainteneur. Elle fonde P26 à P30.

| Constat | Ce qu’on en fait | Appui |
|---|---|---|
| Une présentation au lancement n’aide pas : 91 % de tâches réussies avec, 94 % sans (70 personnes, écart non significatif). Les tâches paraissent même plus difficiles [26]. NN/g conseille de s’en passer et de poser seulement les questions utiles [27] | Pas de visite guidée. Deux touchers avant la première leçon | Moyen |
| L’attrait visuel se juge en 50 ms [28] et influence la facilité perçue [29] | Couleurs et tracé dès le premier écran, au lieu d’une liste blanche | Moyen, étudié sur des sites web, lu en extrait |
| Duolingo est passé à un chemin unique, en petites unités, avec les révisions dedans, car des élèves ne savaient pas s’ils l’utilisaient bien [30]. Le principal reproche a été la perte du choix [31] | Un chemin par défaut, et n’importe quel chapitre reste accessible | Moyen, paroles de l’éditeur et réactions d’utilisateurs |
| Un but proche motive mieux au début, le but final ensuite : 57 % de réussite avec les deux, contre 39 % et 34 % [32] | « Apprendre » montre l’épisode en grand et le cours entier en petit | Moyen, hors apprentissage des langues |
| Mélanger les notions aide souvent en grammaire, mais pas toujours [33] | Quelques révisions, puis une seule leçon nouvelle | Fragile, lu en extrait |
| Moins de dix choix par écran de personnalisation [34] | Neuf choix au départ en anglais, dont un seul mis en avant | Fragile, page qui n’est plus tenue à jour |

**Pas mesuré :** aucun débutant n’a essayé ce parcours.

## Premier lancement

Recherche du 26 décembre 2026, après la remarque du mainteneur : « on ne comprend même pas ce que propose l’application ». Elle a fondé D29, remplacé le même jour par D30.

| Constat | Ce qu’on en fait | Appui |
|---|---|---|
| Dire la fonction principale en une phrase dès le premier écran, et vérifier qu’elle est comprise en cinq secondes [35] | Le titre nomme les matières. Une phrase dit comment on apprend | Fragile, conseil d’un éditeur |
| Nommer un résultat concret plutôt qu’une promesse large [36] | « Vous débrouiller en voyage, au restaurant », au lieu de « Apprenez en vivant une histoire » | Fragile, exemples commentés sans mesure |
| Des cartes à faire défiler n’aident pas et font paraître l’application plus difficile [26]. Pour les langues, le choix de la langue et du niveau est justifié [27] | **Non suivi, choix du mainteneur** (D30) : cinq écrans avant le choix. On en limite l’effet : une idée par écran, de vraies images de leçons, « Passer » toujours visible | Moyen |
| Laisser essayer une action sans risque, de façon courte et facultative [37] | Essayé puis retiré avec D30. La première leçon s’ouvre juste après le choix | Moyen, règle d’Apple |
| Duolingo mène à un exercice avant de proposer un compte [38] | Aucun compte à créer | Fragile, analyse d’un tiers |

**À vérifier avec une vraie personne :** montrer le premier écran cinq secondes, puis demander à quoi sert l’application.

## Menus et progression

Recherche du 26 décembre 2026, après la remarque du mainteneur : « on ne comprend pas ce qu’on fait, où on en est, notre progression ». Elle fonde P33.

| Constat | Ce qu’on en fait | Appui |
|---|---|---|
| Une page doit dire où l’on est, pas seulement où l’on peut aller : titre, onglet marqué, position dans une suite [39] | Cours, épisode et leçon sont toujours écrits. « Vous êtes ici » dans le parcours | Moyen, avis d’experts |
| La barre du bas sert à aller dans une partie, pas à lancer une action. Trois à cinq onglets, un mot chacun, toujours visibles [40][41] | Quatre onglets avec icône et mot. Ils restent sur la page d’un épisode et d’un sujet. Changer de cours est une action, en haut (P59) | Moyen, règles d’Apple et d’Android |
| Un nom inventé se comprend moins bien qu’un mot courant [42] | « Épisodes » n’est plus un onglet. « Apprendre » et « Progression » disent ce qu’on y trouve | Moyen, avis d’experts, lu en extrait |
| Un état qui change doit se voir et s’expliquer [43] | La fin d’une leçon montre le point gagné, puis ce qui reviendra | Moyen, avis d’experts |
| Un but proche au début, le but final ensuite : 57 % de réussite, contre 34 % et 39 % [32] | L’épisode en grand, le cours entier en petit | Moyen, hors apprentissage |
| Duolingo met les révisions dans un chemin unique [30]. Khan Academy compte à part les notions maîtrisées [44] | Les deux, sur deux écrans : le chemin, et ce que l’on sait | Fragile, choix d’éditeurs |
| L’effet des jauges sur la motivation reste incertain [45] | Elles servent à se repérer. Aucune ne récompense | Lu en extrait |

**À vérifier avec une vraie personne :** ouvrir « Apprendre » et demander « où en êtes-vous ? », puis « comment le savez-vous ? ».

## Limites

- Aucune étude indépendante trouvée sur l'ergonomie des échiquiers sur téléphone, ni sur les éditeurs de cours pour non-techniciens. Les règles 13 et 14 s'appuient sur des produits existants.
- Les études sur la gamification portent sur des témoignages et des enquêtes. Elles ne mesurent pas ce qui est réellement appris.
- Seul un test avec de vrais apprenants dira si ces choix fonctionnent ici.

## Sources lues

1. Google Design, [recherche sur Material 3 Expressive](https://design.google/library/expressive-material-design-google-research) (46 études, plus de 18 000 participants, étude de l'éditeur)
2. NN/g, [Progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/), 2006
3. W3C, [WCAG 2.2, taille des cibles](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), mis à jour en novembre 2026
4. Android, [accessibilité par défaut de Compose](https://developer.android.com/develop/ui/compose/accessibility/api-defaults)
5. W3C, [WCAG 2.2, mouvements de glissement](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), mis à jour en août 2026
6. W3C, [contraste du texte](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
7. W3C, [contraste des éléments non textuels](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (lu en partie)
8. W3C, [usage de la couleur](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
9. Swart, Nielen et Sikkema-de Jong, [méta-analyse sur le feedback](https://scholarlypublications.universiteitleiden.nl/access/item%3A2983255/view), 2019 (résumé seul, porte sur l'apprentissage à partir de textes)
10. Borchers, Ooge, Peng et Aleven, [contrôle de l'apprenant et maîtrise](https://arxiv.org/html/2412.10568v1), LAK 2025 (6 collégiens, entretiens)
11. Hadi Mogavi et al., [When Gamification Spoils Your Learning](https://ar5iv.labs.arxiv.org/html/2203.16175), 2022
12. Li, Luo, Lowry et Zhang, [effets de la couche de jeu](https://vtechworks.lib.vt.edu/items/b755d7af-84d5-4450-9604-fa6fb8fff82f), 2025 (résumé seul)
13. NN/g, [State of UX 2026](https://www.nngroup.com/articles/state-of-ux-2026/), janvier 2026 (analyse d'experts, sans mesure)
14. NN/g, [Bottom sheets](https://www.nngroup.com/articles/bottom-sheet/), 2023
15. Webdesignhot, [description de l'interface de Chess.com](https://www.webdesignhot.com/api/design-md/chess-com/claude.md), 2026 (site tiers, non officiel)
16. World Chess, [nouvelle app mobile](https://worldchess.com/news/new-on-ios-and-android-a-redesigned-interface-and-a-new-analysis-system), décembre 2025
17. Chess.com, [réglages de l'échiquier](https://support.chess.com/article/2004-live-chess-settings), décembre 2025
18. Easygenerator, [nouvel éditeur](https://www.easygenerator.com/en/blog/product-update/meet-the-new-editor-of-easygenerator/), 2025 (page commerciale)
19. [LibreLingo](https://github.com/LibreLingo/LibreLingo)
20. GitHub, [relecture des pull requests](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews)
21. Weblate, [circuits de relecture](https://docs.weblate.org/en/latest/workflows.html)
22. Google Docs, [mode suggestion](https://support.google.com/docs/answer/6033474?hl=en)
23. GOV.UK, [langage clair](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/clear-language/)
24. NN/g, [Liquid Glass](https://nngroup.com/articles/liquid-glass), octobre 2025 (critique d'experts, sans mesure)
25. [Adaptive Learner](https://github.com/astrapi69/adaptive-learner)
26. NN/g, [Mobile tutorials](https://www.nngroup.com/articles/mobile-tutorials/), 2020 (quatre applications iOS seulement)
27. NN/g, [Mobile-app onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/), 2020
28. Lindgaard et al., [50 millisecondes pour une première impression](https://tandfonline.com/doi/abs/10.1080/01449290500330448), 2006 (extrait)
29. Lindgaard et al., [attrait, confiance et facilité perçue](https://doi.org/10.1145/1959022.1959023), 2011 (extrait)
30. Duolingo, [nouvel écran d’accueil](https://blog.duolingo.com/new-duolingo-home-screen-design/), 2022
31. NBC News, [réactions à la refonte de Duolingo](https://www.nbcnews.com/tech/tech-news/duolingos-update-redesign-luis-von-ahn-interview-rcna44655), 2022
32. Stanford GSB, [petites étapes puis grand but](https://www.gsb.stanford.edu/insights/focus-small-steps-first-then-shift-larger-goal), 2017
33. Pan et al., [pratique mêlée et conjugaison](https://sc-pan.github.io/pdf/PLPR_2019.pdf), 2019 (extrait)
34. Material Design 1, [Onboarding](https://m1.material.io/growth-communications/onboarding.html)
35. Clutch, [cinq conseils pour l’onboarding mobile](https://clutch.co/resources/5-ways-to-improve-the-user-experience-of-mobile-app-onboarding), 2026 (contenu commercial, enquête auprès de 501 personnes aux États-Unis)
36. ScreensDesign, [textes d’écrans d’accueil](https://screensdesign.com/articles/onboarding-welcome-screen-copy-examples/) (la page dit que ses exemples ne prouvent pas un effet)
37. Apple, [Human Interface Guidelines, Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding), 2024
38. Appcues, [premier lancement de Duolingo](https://goodux.appcues.com/blog/duolingo-user-onboarding) (non daté)
39. NN/g, [Navigation: You Are Here](https://www.nngroup.com/articles/navigation-you-are-here/), 2015
40. Apple, [Human Interface Guidelines, Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars), 2026
41. Android, [navigation](https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns)
42. NN/g, [Category names suck](https://www.nngroup.com/articles/category-names-suck/) (extrait)
43. NN/g, [Visibility of system status](https://www.nngroup.com/articles/visibility-system-status/), 2018
44. Khan Academy, [calcul de la maîtrise](https://support.khanacademy.org/hc/en-us/articles/48411237993357-How-is-my-mastery-percentage-calculated) (extrait)
45. Université de Stuttgart, [thèse sur les visualisations de progression](https://elib.uni-stuttgart.de/server/api/core/bitstreams/5fbf6d68-0ab8-4ed5-a64a-5de68e832c64/content) (extrait)

**Vue seulement en extrait dans les résultats de recherche** (page non lue) :

- [a] Kim et Webb, [effets de la pratique espacée en langue seconde](https://eld.bl.uk/catalog/100152978253_0x000001), 2022
