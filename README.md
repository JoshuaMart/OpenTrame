# OpenTrame

Application libre pour apprendre, avec des cours écrits par la communauté. Elle commence par l’anglais et les échecs.

**En cours de développement.** Rien n’est encore publié. Les leçons sont écrites avec l’IA et aucune personne ne les a encore relues.

## Essayer

Avec Node 26 et pnpm :

```bash
pnpm install
pnpm run app:dev
```

Documentation :

```bash
pnpm run docs:dev
```

## Sources

Les niveaux de la liste de notions d’anglais s’appuient sur *The CEFR-J Grammar Profile Version 20180315*, compiled by Yukio Tono, Tokyo University of Foreign Studies, retrieved from http://www.cefr-j.org/download.html on 26/12/2026.

## Licences

| Partie | Licence |
|---|---|
| Cours, dans `content/` | [CC BY-SA 4.0](content/LICENSE) |
| Problèmes d’échecs, dans `content/problems/` | Positions de [Lichess](https://database.lichess.org/#puzzles), [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Icônes [Phosphor](https://phosphoricons.com), dans `packages/ui/src/icons.ts` | [MIT](packages/ui/src/icons.LICENSE) |
| Polices [Newsreader](https://github.com/productiontype/Newsreader) et [Figtree](https://github.com/erikdkennedy/figtree), ajoutées à la compilation | SIL Open Font 1.1 |
| Tout le reste | [AGPL-3.0](LICENSE) |
