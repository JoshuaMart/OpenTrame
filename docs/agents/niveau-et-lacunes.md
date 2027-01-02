# Niveau et lacunes (anglais)

**Les deux tests et les erreurs répétées sont proposés, pas codés** (P21, P22). La liste des notions et le choix des priorités sont faits (D22, D23). Le test actuel (`placement.ts`) cherche un point de départ dans un cours, voir [Progression](./progression#evaluation-de-depart). Il affiche aussi un [niveau estimé](./progression#niveau-estime) (D26, P32).

## Trois tests, trois questions

| Test | Répond à | Questions | Résultat |
|---|---|---|---|
| **Rapide** (existe) | Par où commencer ce cours ? | 10 au plus | Un épisode, un niveau estimé et la correction |
| **Court** | Quel est mon niveau, à peu près ? | 20, environ 8 min | Une fourchette : « entre A2 et B1 » |
| **Complet** | Quel est mon niveau, et où sont mes lacunes ? | 60, environ 30 min, en plusieurs fois | Un niveau estimé, puis un résultat par thème |

Les durées sont des estimations, à mesurer.

Une quatrième évaluation, « suis-je prêt pour le niveau suivant ? », est décidée (D52) et codée, avec des questions pour A1 (P96) et A2 (P98). Voir [Évaluation de niveau](./progression#evaluation-de-niveau).

## Pourquoi pas 10 questions

Simulation du 26 décembre 2026 : test adaptatif, 3 réponses au choix, cinq niveaux de A1 à C1 également répartis, 4 000 personnes par cas.

| Questions | Niveau exact | À un niveau près |
|---|---|---|
| 10 | 57 à 66 % | 95 à 98 % |
| 20 | 66 à 77 % | 99 à 100 % |
| 30 | 73 à 82 % | 99 à 100 % |
| 40 | 79 à 85 % | 100 % |
| 60 | 82 à 87 % | 100 % |

La fourchette va de questions moyennes à bonnes. **C’est un cas favorable :** la difficulté de chaque question y est connue. La nôtre sera d’abord estimée par l’auteur. Ne pas citer ces chiffres comme la précision de LibreAnglais.

Repère : EF SET présente son [test de 20 questions](https://www.efset.org/quick-check/) comme une estimation approximative, et propose un [test de 50 minutes](https://www.efset.org/ef-set-50/) pour un résultat plus fin.

## Règles

- Dire **« niveau estimé en grammaire et vocabulaire »**. Sans écoute, oral ni écriture, ce n’est pas un niveau d’anglais complet. Jamais de certificat.
- Test court : toujours une fourchette, jamais un seul niveau.
- Questions de test **séparées des exercices**. Un exercice déjà vu mesure la mémoire.
- Pas de correction pendant le test. À la fin, chaque erreur mène à sa leçon.
- Le test complet se reprend plus tard, à la question où l’on s’est arrêté.

## Trouver les lacunes

| Source | Exemple | Force | Limite |
|---|---|---|---|
| **L’apprenant le dit** | « Les adverbes » | Immédiat | On ignore ses autres lacunes |
| **Test complet** | 1 sur 4 sur la place des adverbes | Couvre tout | Peu de questions par thème |
| **Erreurs répétées** | *I like very much coffee*, trois fois | S’affine avec le temps | Il faut des réponses |

- **Fait :** un thème déclaré passe en premier, voir [Prochain exercice](./progression#prochain-exercice). Rien ne vérifie encore que c’est une vraie difficulté : « Je connais déjà » permet d’avancer vite.
- Dans le test complet, **au moins 4 questions par thème**, en plusieurs fois si besoin. Avec 2 questions à 3 choix, le hasard suffit une fois sur neuf.
- Trois résultats : « solide », « à travailler », « pas assez de réponses ». Le troisième est normal, ne pas le cacher.
- **Erreurs répétées :** chaque mauvaise réponse d’un exercice nomme la confusion (`mistake: adverb-position`). La même confusion dans plusieurs leçons devient une lacune. Le format des cours est à étendre pour cela.
- L’écran dit toujours d’où vient une lacune : « vous l’avez indiqué », « 1 sur 4 au test », « 3 erreurs cette semaine ».

## Ordre de travail

1. **Fait.** Liste des notions de A1 à B2 : `content/courses/english-fr/course.yaml`, affichée dans [Notions d’anglais](/humain/notions-anglais).
2. **Fait.** Choix des thèmes par l’apprenant, et premières leçons sur les adverbes.
3. Banque de questions, avec le niveau de chacune. Viser au moins 200 pour le test complet.
4. Test court, puis test complet.
5. Difficulté corrigée avec de vraies réponses, si des utilisateurs acceptent de les partager. À décider à ce moment.

Une relecture par un professeur est nécessaire avant de donner un niveau sans réserve. Le test rapide en affiche un depuis D26 : l’écran dit que c’est une estimation, sur combien de questions, et que les niveaux du cours ne sont pas relus.

## Sources pour les niveaux

| Source | Utilisable ? |
|---|---|
| [CEFR-J Grammar Profile](https://github.com/openlanguageprofiles/olp-en-cefrj) | Oui, y compris commercialement, en citant la source selon son README. Pensé pour des apprenants japonais |
| English Grammar Profile (Cambridge) | **Non vérifié** : conditions introuvables le 26 décembre 2026. Ne pas copier ses textes |
| Descripteurs du CECRL (Conseil de l’Europe) | **Non vérifié** : page refusée. Ne pas copier ses textes |
