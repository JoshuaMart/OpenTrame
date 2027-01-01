import { defineConfig } from 'vitepress'

const humain = [
  {
    text: 'Le projet',
    items: [
      { text: 'Vision', link: '/humain/' },
      { text: 'Première version', link: '/humain/premiere-version' },
      { text: 'Étapes et choix à faire', link: '/humain/etapes' },
    ],
  },
  {
    text: 'Apprendre',
    items: [
      { text: 'Application mobile', link: '/humain/application' },
      { text: 'Premier lancement', link: '/humain/premier-lancement' },
      { text: 'Niveau et lacunes', link: '/humain/niveau' },
      { text: 'Cours', link: '/humain/cours' },
      { text: 'Anglais', link: '/humain/anglais' },
      { text: 'Notions d’anglais', link: '/humain/notions-anglais' },
      { text: 'Échecs', link: '/humain/echecs' },
      { text: 'Progression et révisions', link: '/humain/progression' },
      { text: 'IA', link: '/humain/ia' },
    ],
  },
  {
    text: 'Contribuer',
    items: [
      { text: 'Éditeur et relecture', link: '/humain/editeur' },
      { text: 'Communauté et professeurs', link: '/humain/communaute' },
    ],
  },
  {
    text: 'Fabriquer',
    items: [
      { text: 'Design', link: '/humain/design' },
      { text: 'Technique', link: '/humain/technique' },
    ],
  },
]

const agents = [
  {
    text: 'Commencer ici',
    items: [
      { text: 'Mode d’emploi', link: '/agents/' },
      { text: 'Décisions', link: '/agents/decisions' },
    ],
  },
  {
    text: 'Référence',
    items: [
      { text: 'Architecture', link: '/agents/architecture' },
      { text: 'Choix mobile', link: '/agents/choix-mobile' },
      { text: 'Publier une version', link: '/agents/publier' },
      { text: 'Format des cours', link: '/agents/format-cours' },
      { text: 'Audit des cours', link: '/agents/audit-cours' },
      { text: 'Conversation', link: '/agents/conversation' },
      { text: 'Modèle de progression', link: '/agents/progression' },
      { text: 'Niveau et lacunes', link: '/agents/niveau-et-lacunes' },
      { text: 'Échecs', link: '/agents/echecs' },
      { text: 'Design et tracé', link: '/agents/design-trace' },
      { text: 'Recherche UI/UX', link: '/agents/recherche-ui-ux' },
      { text: 'Recherche anglais', link: '/agents/recherche-anglais' },
      { text: 'Vocabulaire anglais', link: '/agents/vocabulaire-anglais' },
      { text: 'Recherche échecs', link: '/agents/recherche-echecs' },
    ],
  },
]

export default defineConfig({
  lang: 'fr-FR',
  title: 'OpenTrame',
  description: 'Documentation du projet OpenTrame',
  cleanUrls: true,
  themeConfig: {
    nav: [
      { text: 'Humaine', link: '/humain/', activeMatch: '^/humain/' },
      { text: 'Agents', link: '/agents/', activeMatch: '^/agents/' },
      { text: 'Maquette', link: '/maquette/d-trace.html', target: '_blank' },
    ],
    sidebar: { '/humain/': humain, '/agents/': agents },
    socialLinks: [{ icon: 'github', link: 'https://github.com/JoshuaMart/OpenTrame' }],
    outline: { level: [2, 3], label: 'Sur cette page' },
    docFooter: { prev: 'Page précédente', next: 'Page suivante' },
    darkModeSwitchLabel: 'Apparence',
    lightModeSwitchTitle: 'Passer en clair',
    darkModeSwitchTitle: 'Passer en sombre',
    sidebarMenuLabel: 'Menu',
    returnToTopLabel: 'Haut de page',
    notFound: {
      title: 'Page introuvable',
      quote: 'Cette page n’existe pas ou a été déplacée.',
      linkText: 'Retour à l’accueil',
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Rechercher', buttonAriaLabel: 'Rechercher' },
          modal: {
            displayDetails: 'Afficher les détails',
            resetButtonTitle: 'Effacer',
            backButtonTitle: 'Fermer',
            noResultsText: 'Aucun résultat pour',
            footer: { selectText: 'ouvrir', navigateText: 'naviguer', closeText: 'fermer' },
          },
        },
      },
    },
  },
})
