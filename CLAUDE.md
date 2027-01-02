# LibreAnglais

Application libre pour apprendre l'anglais, avec des leçons que chacun peut lire et corriger. L'anglais est le seul cours (D56).

Avant toute modification, lire `docs/agents/index.md` (règles, statuts, carte des pages) puis `docs/agents/decisions.md`. Ne pas traiter un choix marqué « Proposé » ou « Ouvert » comme acquis.

Toute modification qui change une règle, un format ou un choix met à jour la documentation dans le même commit.

Documentation : `pnpm run docs:dev`. Vérification : `pnpm run check` (types, tests, cours) et `pnpm run docs:build` (échoue sur un lien mort).
