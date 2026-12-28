/**
 * What an AI plays with the learner at the end of an episode. The place and the face are the ones of the episode, see `stories.ts`.
 * Written with AI. A trial, on one episode: it would go in the course files if it is kept.
 */
export interface Scene {
  title: string
  /** Said to the learner. */
  text: string
  /** Who the AI is and where, in English, for the AI. */
  role: string
  /** Its first words are written here: nothing to wait for, and nothing to pay. */
  opening: { text: string; translation: string; idea: string }
  /** What the learner tries to do. `task` is the same thing for the AI. */
  aims: readonly { id: string; text: string; task: string }[]
  /** The dialogue to say aloud instead, without an AI: `lesson/step`. */
  replay: string
}

/** By course, then by chapter. */
export const CONVERSATIONS: Record<string, Record<string, Scene>> = {
  'english-fr': {
    'first-cafe': {
      title: 'Parler avec le serveur',
      text: 'Vous retournez au petit café du coin. Cette fois, rien n’est écrit d’avance : le serveur répond à ce que vous dites.',
      /* The prices are the ones of the menu, in the lesson « the-menu », then in « busy-cafe » and « that-cake ». */
      role: 'the friendly waiter of a small café in Manchester. Camille is at your counter and has been here before. You sell tea and coffee (two pounds fifty each), orange juice (three pounds), cheese or chicken sandwiches (four pounds fifty each), biscuits (one pound each), and two cakes behind the glass: a carrot cake (four pounds) and a chocolate cake (three pounds). You do not take cards',
      opening: { text: 'Hello again! What would you like today?', translation: 'Vous revoilà ! Que désirez-vous aujourd’hui ?', idea: 'I’d like a coffee, please.' },
      aims: [
        { id: 'order', text: 'Commander quelque chose à boire et à manger', task: 'ordered both something to drink and something to eat' },
        { id: 'ask', text: 'Demander ce qu’est un gâteau de la vitrine', task: 'asked what one of the cakes or other things is' },
        { id: 'price', text: 'Demander combien ça coûte', task: 'asked how much something is' },
      ],
      replay: 'order-a-tea/first-tea',
    },
  },
}
