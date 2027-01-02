import type { Place } from '@libreanglais/ui'

/**
 * What an AI plays with the learner at the end of an episode, one for each. Written with AI.
 * What is said about people, places and prices comes from the lessons: read them again before changing it.
 */
export interface Scene {
  title: string
  /** Said to the learner. */
  text: string
  /** A face of the story, see `cast` in `stories.ts`, and where it happens. */
  who: string
  place: Place
  /** Who the AI is, where, and what it knows, in English, for the AI. */
  role: string
  /** Its first words are written here: nothing to wait for, and nothing to pay. */
  opening: { text: string; translation: string; idea: string }
  /** What the learner tries to do. `task` is the same thing for the AI. */
  aims: readonly { id: string; text: string; task: string }[]
  /** Fewer replies for a beginner. */
  turns?: number
  /** What to say is shown at once, for the very first words. */
  guided?: true
  /** The dialogue to say aloud instead, without an AI: `lesson/step`. */
  replay: string
}

/** Enough for the three aims, with a few replies to spare. */
const SHORT = 6

/** By course, then by chapter. */
export const CONVERSATIONS: Record<string, Record<string, Scene>> = {
  'english-fr': {
    'say-hello': {
      title: 'Parler avec Mike',
      text: 'Le lendemain matin, à l’hôtel, un client vous sourit. C’est Mike, celui qui a épelé son nom hier soir.',
      who: 'spell-it/second-guest',
      place: 'hotel',
      role: 'Mike, a guest in a hotel in Dublin. It is the morning. You are from England, you are friendly, and you love France. You are here with your wife, Kate. You have never met the learner',
      opening: { text: 'Hello! I’m Mike. What’s your name?', translation: 'Bonjour ! Je suis Mike. Comment vous appelez-vous ?', idea: 'Hello! I’m Camille.' },
      aims: [
        { id: 'name', text: 'Dire votre nom', task: 'said their name' },
        { id: 'from', text: 'Dire d’où vous venez', task: 'said where they are from' },
        { id: 'ask', text: 'Lui poser une question', task: 'asked you any question, for example how you are or where you are from' },
      ],
      turns: SHORT,
      guided: true,
      replay: 'where-im-from/at-the-luggage-belt',
    },
    'introduce-yourself': {
      title: 'Parler avec Emma',
      text: 'La soirée continue, et Emma revient vers vous avec deux verres. Parlez-lui de vous, avec votre vraie vie si vous voulez.',
      who: 'Emma',
      place: 'party',
      role: 'Emma, at a party in Dublin. You met the learner a few minutes ago. You live in Dublin and work in a bookshop, and you love it. Your sister is a teacher',
      opening: { text: 'Hi again! And what about you? Where do you live?', translation: 'Me revoilà ! Et vous ? Où habitez-vous ?', idea: 'I live in Lyon, in France.' },
      aims: [
        { id: 'live', text: 'Dire où vous habitez', task: 'said where they live' },
        { id: 'people', text: 'Parler de votre travail ou de votre famille', task: 'said something about their job or their family' },
        { id: 'ask', text: 'Poser une question à Emma', task: 'asked you a question about your life, for example your job' },
      ],
      turns: SHORT,
      replay: 'first-meeting/at-a-party',
    },
    'family-photos': {
      title: 'Parler avec Kenji',
      text: 'Kenji commande un deuxième café. Il veut tout savoir sur votre famille. La vraie, ou celle de Camille.',
      who: 'Kenji',
      place: 'cafe',
      role: 'Kenji, a classmate from the English course, in a café. You are from Japan. You have a sister with two children, and a brother. Your grandparents have a small house with a very big garden. You love family photos',
      opening: { text: 'I love family photos! Who is in your family?', translation: 'J’adore les photos de famille ! Qui y a-t-il dans votre famille ?', idea: 'I have a brother and a sister.' },
      aims: [
        { id: 'who', text: 'Présenter quelqu’un de votre famille', task: 'said who someone in their family is, or their name' },
        { id: 'like', text: 'Dire comment est cette personne', task: 'described someone, for example their age, their job, or what they are like' },
        { id: 'ask', text: 'Poser une question sur la famille de Kenji', task: 'asked you a question about your family' },
      ],
      turns: SHORT,
      replay: 'show-family-photos/photos-on-the-phone',
    },
    likes: {
      title: 'Parler avec Omar',
      text: 'Vous avez attrapé le train de justesse. Omar a rangé son livre, et vous avez tout le trajet pour parler.',
      who: 'Omar',
      place: 'train',
      role: 'Omar, a classmate from the English course, on the train home. You love reading, mostly books about Spain and Italy. You travel twice a year with your two brothers, who live in Paris and love football. You do not like football',
      opening: { text: 'OK, now we have time! What do you like?', translation: 'Bon, maintenant, on a le temps ! Qu’est-ce que vous aimez ?', idea: 'I like music and films.' },
      aims: [
        { id: 'like', text: 'Dire ce que vous aimez', task: 'said something they like' },
        { id: 'dislike', text: 'Dire ce que vous n’aimez pas', task: 'said something they do not like' },
        { id: 'ask', text: 'Lui poser une question sur ses goûts', task: 'asked you a question about what you like or do' },
      ],
      turns: SHORT,
      replay: 'ask-about-hobbies/omar-at-the-station',
    },
    'daily-life': {
      title: 'Parler avec Emma au téléphone',
      text: 'Emma vous rappelle. Racontez-lui votre journée, telle qu’elle est vraiment, puis demandez-lui la sienne.',
      who: 'Emma',
      place: 'phone',
      role: 'Emma, on the phone from Dublin, in the evening. You are the learner’s friend. You work in a bookshop, you start at ten and finish at seven, and you do not understand your boss. Right now you are making some tea',
      opening: { text: 'Hi, it’s Emma! What are you doing?', translation: 'Bonsoir, c’est Emma ! Qu’est-ce que vous faites ?', idea: 'I’m making dinner.' },
      aims: [
        { id: 'now', text: 'Dire ce que vous faites en ce moment', task: 'said what they are doing now' },
        { id: 'time', text: 'Donner une heure de votre journée', task: 'gave the time of something they do in their day' },
        { id: 'ask', text: 'Poser une question sur la journée d’Emma', task: 'asked you a question about your day or your job' },
      ],
      turns: SHORT,
      replay: 'talk-about-your-day/emma-calls',
    },
    'find-a-flat': {
      title: 'Visiter l’autre appartement',
      text: 'Et si vous aviez choisi la première annonce ? Imaginez : le propriétaire vous ouvre la porte. Tout reste à demander.',
      who: 'other-flat',
      place: 'stairs',
      role: 'the owner of a flat to rent in Manchester, showing it to the learner for the first time. It has two bedrooms, a living room, a bathroom, an old kitchen with a fridge, and a big garden. The street is very quiet, and there are two shops near here. It is nine hundred pounds a month. You do not want any pets',
      opening: { text: 'Hello, come in! This is the living room.', translation: 'Bonjour, entrez ! Voici le salon.', idea: 'It’s nice. Is there a garden?' },
      aims: [
        { id: 'there', text: 'Demander s’il y a quelque chose', task: 'asked if there is something in the flat or near it' },
        { id: 'see', text: 'Demander à voir une pièce', task: 'asked to see a room or the garden' },
        { id: 'say', text: 'Dire ce que vous en pensez', task: 'said what they think of the flat or of a room' },
      ],
      turns: SHORT,
      replay: 'visit-a-flat/flat-to-rent',
    },
    'first-cafe': {
      title: 'Parler avec le serveur',
      text: 'Vous retournez au petit café du coin. Cette fois, rien n’est écrit d’avance : le serveur répond à ce que vous dites.',
      who: 'order-a-tea/first-tea',
      place: 'cafe',
      /* The prices are the ones of the menu, in the lesson « the-menu », then in « busy-cafe » and « that-cake ». */
      role: 'the friendly waiter of a small café in Manchester. The learner is at your counter and has been here before. You sell tea and coffee (two pounds fifty each), orange juice (three pounds), cheese or chicken sandwiches (four pounds fifty each), biscuits (one pound each), and two cakes behind the glass: a carrot cake (four pounds) and a chocolate cake (three pounds). The soup of the day is only from twelve, and it is not ready yet. You do not take cards',
      opening: { text: 'Hello again! What would you like today?', translation: 'Vous revoilà ! Que désirez-vous aujourd’hui ?', idea: 'I’d like a coffee, please.' },
      aims: [
        { id: 'order', text: 'Commander quelque chose à boire et à manger', task: 'ordered both something to drink and something to eat' },
        { id: 'ask', text: 'Demander ce qu’est un gâteau de la vitrine', task: 'asked what one of the cakes or other things is' },
        { id: 'price', text: 'Demander combien ça coûte', task: 'asked how much something is' },
      ],
      replay: 'order-a-tea/first-tea',
    },
    'feeling-ill': {
      title: 'Parler avec Emma, qui apporte la soupe',
      text: 'Emma est à Manchester, devant votre porte, avec une grande casserole. Dites-lui comment vous allez.',
      who: 'Emma',
      place: 'stairs',
      role: 'Emma, a friend from Dublin, at the learner’s door in Manchester. The learner has a bad cold. You have made some hot soup, and you can go to the shop for them. You are not a doctor: never name a medicine, and if something sounds serious, tell them to see a doctor',
      opening: { text: 'Hi! I have some soup for you. How do you feel today?', translation: 'Bonjour ! J’ai de la soupe pour vous. Comment vous sentez-vous aujourd’hui ?', idea: 'I feel better, but I have a headache.' },
      aims: [
        { id: 'today', text: 'Dire ce qui ne va pas', task: 'said how they feel or what is wrong today' },
        { id: 'before', text: 'Dire comment vous étiez hier', task: 'said how they were, or where they were, yesterday' },
        { id: 'want', text: 'Demander quelque chose à Emma', task: 'asked you for something, or asked you a question' },
      ],
      replay: 'emma-is-worried/emma-asks',
    },
    'getting-around': {
      title: 'Demander votre chemin',
      text: 'À Édimbourg, vous tournez en rond depuis dix minutes. Une dame s’arrête pour vous aider.',
      who: 'ask-the-way/find-museum',
      place: 'street',
      role: 'a kind lady in a street in Edinburgh, the city where you live. The museum is straight on, then left at the traffic lights, five minutes on foot. The station is on the right, after the bank, ten minutes on foot. The beach is far: you need the number twenty-six bus, and it stops across the road. If the learner asks for another place, say that you do not know it',
      opening: { text: 'Hello! Can I help you?', translation: 'Bonjour ! Je peux vous aider ?', idea: 'Excuse me, where is the museum, please?' },
      aims: [
        { id: 'where', text: 'Demander où se trouve un lieu', task: 'asked where a place is or how to get there' },
        { id: 'far', text: 'Demander si c’est loin', task: 'asked if it is far, or how long it takes' },
        { id: 'bus', text: 'Demander quel bus va à la plage', task: 'asked about a bus, or how to get to the beach' },
      ],
      replay: 'ask-the-way/find-museum',
    },
    'hotel-airport': {
      title: 'Appeler la réception',
      text: 'Vous êtes dans votre chambre, à York, et quelque chose ne va pas. À vous de décider quoi.',
      who: 'at-the-hotel/call-reception',
      place: 'phone',
      role: 'the receptionist of a hotel in York, on the phone, in the evening. The learner is a guest in room twelve, on the first floor. Breakfast is free, from seven to ten. The lift is near the reception. The car park is ten pounds a day. You can send someone in ten minutes for any problem, and bring towels, pillows or water. Guests pay when they leave',
      opening: { text: 'Reception, good evening. How can I help?', translation: 'La réception, bonsoir. Que puis-je faire pour vous ?', idea: 'Hello, there’s a problem in my room.' },
      aims: [
        { id: 'problem', text: 'Expliquer un problème', task: 'said that something is wrong or missing in the room' },
        { id: 'ask', text: 'Demander que l’on vous apporte quelque chose', task: 'asked you to bring or to give them something' },
        { id: 'info', text: 'Demander un renseignement sur l’hôtel', task: 'asked for information about the hotel, for example the time of breakfast' },
      ],
      replay: 'at-the-hotel/call-reception',
    },
    'weekend-and-plans': {
      title: 'Parler avec Ben',
      text: 'Lundi matin, la machine à café est en panne et Ben s’ennuie. Racontez-lui votre week-end, le vrai ou un autre.',
      who: 'Ben',
      place: 'office',
      role: 'Ben, the learner’s colleague in an office in Manchester. It is Monday morning. This weekend it was cold: you stayed at home, you cooked, and you slept a lot. Next weekend you are going to visit your brother',
      opening: { text: 'Good morning! What did you do this weekend?', translation: 'Bonjour ! Qu’avez-vous fait ce week-end ?', idea: 'I went to the beach on Saturday.' },
      aims: [
        { id: 'did', text: 'Raconter une chose que vous avez faite', task: 'said something they did, in the past' },
        { id: 'how', text: 'Dire comment c’était', task: 'said how it was, or what they thought of it' },
        { id: 'ask', text: 'Poser une question à Ben sur son week-end', task: 'asked you about your last weekend or your next one' },
      ],
      replay: 'talk-about-the-weekend/monday-morning',
    },
    'give-advice': {
      title: 'Conseiller Liam',
      text: 'Liam dort enfin, mais il a un nouveau souci. Il n’ose pas en parler, alors posez-lui des questions.',
      who: 'Liam',
      place: 'cafe',
      role: 'Liam, the learner’s friend, in a café in Manchester. Your problem: the man who lives next to you plays the guitar every evening, when you want to read. He is young and very friendly, and you are too shy to say anything. Do not tell everything at once: give a little more each time the learner asks. When you get some advice, say what you are going to do with it',
      opening: { text: 'Hi! Sorry, I’m a bit worried today.', translation: 'Bonjour ! Désolé, je suis un peu inquiet, aujourd’hui.', idea: 'What’s wrong?' },
      aims: [
        { id: 'what', text: 'Demander ce qui ne va pas', task: 'asked what is wrong' },
        { id: 'more', text: 'Poser une autre question pour comprendre', task: 'asked another question about the problem' },
        { id: 'advice', text: 'Donner un conseil', task: 'gave you some advice' },
      ],
      replay: 'liam-cant-sleep/at-the-bus-stop',
    },
    'cafe-restaurant': {
      title: 'Commander au restaurant',
      text: 'Vous dînez en solo ou à plusieurs, comme vous voulez. Au menu : soupe ou salade, puis poulet-frites, poisson, curry, pâtes ou omelette.',
      who: 'at-the-restaurant/order-meal',
      place: 'restaurant',
      role: 'the polite waiter of a restaurant in London. The learner is at a table and has the menu. Starters: soup or salad, six pounds. Main courses: chicken with chips, fish with rice, and three vegetarian dishes (a vegetable curry, tomato pasta, or a cheese omelette), fourteen pounds each. Desserts: ice cream or apple cake, five pounds. Drinks: water is free, juice is three pounds, a glass of wine is six pounds. You can change a dish a little. You take cards. If the learner asks for the bill, bring it',
      opening: { text: 'Good evening! Are you ready to order?', translation: 'Bonsoir ! Vous avez choisi ?', idea: 'I’ll have the chicken, please.' },
      aims: [
        { id: 'order', text: 'Commander un plat principal', task: 'ordered a main course' },
        { id: 'ask', text: 'Poser une question sur la carte, ou changer un plat', task: 'asked a question about the food, or asked to change something in a dish' },
        { id: 'bill', text: 'Demander l’addition', task: 'asked for the bill' },
      ],
      replay: 'at-the-restaurant/order-meal',
    },
    shopping: {
      title: 'Faire le marché',
      text: 'De retour au marché de Bristol, un panier au bras. Le marchand vous reconnaît, et il a de nouveaux fruits.',
      who: 'at-the-market/buy-fruit',
      place: 'market',
      /* The first three prices are the ones of « at-the-market ». */
      role: 'a cheerful man who sells fruit at a market in Bristol. Red apples are two pounds a kilo, green apples are three pounds a kilo, melons are two pounds each, oranges are four pounds a kilo, and they are sweeter than the apples. The green apples are bigger than the red ones. You take cards',
      opening: { text: 'Hello again! What would you like today?', translation: 'Vous revoilà ! Qu’est-ce qui vous ferait plaisir, aujourd’hui ?', idea: 'How much are the oranges?' },
      aims: [
        { id: 'price', text: 'Demander un prix', task: 'asked how much something is' },
        { id: 'compare', text: 'Comparer deux fruits', task: 'compared two things, or asked you to compare them' },
        { id: 'buy', text: 'Acheter une quantité précise', task: 'said how much or how many they want to buy' },
      ],
      replay: 'at-the-market/buy-fruit',
    },
    'show-around': {
      title: 'Faire visiter votre ville',
      text: 'Emma veut découvrir une ville que vous connaissez bien : la vôtre, ou une autre. Donnez-lui envie de venir.',
      who: 'Emma',
      place: 'street',
      role: 'Emma, the learner’s friend from Dublin. You want to visit a city that the learner knows well, and you have never been there, unless it is Dublin, where you live, or Manchester, where you spent a weekend. You love books, good cafés and old buildings, and you do not like museums very much. Believe what the learner says about the city',
      opening: { text: 'I want to visit your city! Where should I go first?', translation: 'Je veux visiter votre ville ! Où est-ce que je devrais aller en premier ?', idea: 'You should visit the old town.' },
      aims: [
        { id: 'place', text: 'Proposer un lieu à visiter', task: 'suggested a place to visit' },
        { id: 'best', text: 'Dire pourquoi il est unique, avec « the best », « the oldest »…', task: 'said why it is special, with a superlative such as the best or the oldest' },
        { id: 'eat', text: 'Conseiller où manger ou boire un café', task: 'said where to eat or to have a drink' },
      ],
      replay: 'emma-comes-to-town/where-first',
    },
    'lost-property': {
      title: 'Retour aux objets trouvés',
      text: 'Vous avez encore perdu quelque chose. À vous de choisir quoi, et de raconter comment c’est arrivé.',
      who: 'bag-on-the-bus/lost-property-office',
      place: 'station',
      role: 'the patient man at the lost property office of a bus station in Manchester. The learner was here a few weeks ago for a green bag. Ask what it looks like, and where they were. As soon as you know all three, you find it on the shelf behind you, exactly as they described it, and you give it back',
      opening: { text: 'Oh, hello again! What did you lose this time?', translation: 'Oh, vous revoilà ! Qu’avez-vous perdu, cette fois ?', idea: 'I lost my umbrella.' },
      aims: [
        { id: 'what', text: 'Dire ce que vous avez perdu', task: 'said what they lost' },
        { id: 'look', text: 'Décrire l’objet', task: 'described the thing, for example its colour or its size' },
        { id: 'when', text: 'Raconter ce que vous faisiez à ce moment-là', task: 'said where they were or what they were doing when they lost it' },
      ],
      replay: 'bag-on-the-bus/lost-property-office',
    },
    'plan-a-party': {
      title: 'Préparer votre fête',
      text: 'Cette fois, la fête est pour vous. Liam veut tout organiser, mais c’est vous qui décidez.',
      who: 'Liam',
      place: 'stairs',
      role: 'Liam, the learner’s friend in Manchester. You want to help with the learner’s birthday party. You make very good chocolate cakes, and you have a lot of music. You cannot come before seven, because you work late. Let the learner decide everything',
      opening: { text: 'It’s your birthday next week! When are you having the party?', translation: 'C’est votre anniversaire la semaine prochaine ! Quand faites-vous la fête ?', idea: 'On Saturday evening, at my flat.' },
      aims: [
        { id: 'when', text: 'Dire quand et où est la fête', task: 'said both when and where the party is' },
        { id: 'who', text: 'Dire qui vous invitez', task: 'said who they are inviting' },
        { id: 'help', text: 'Demander à Liam d’apporter ou de faire quelque chose', task: 'asked you to bring, buy or do something' },
      ],
      replay: 'liams-idea/birthday-plan',
    },
    'share-experiences': {
      title: 'Parler avec Grace',
      text: 'Grace a étalé ses cartes et ses vieux billets sur les marches. Les voyages, elle peut en parler pendant des heures.',
      who: 'Grace',
      place: 'stairs',
      role: 'Grace, the learner’s neighbour in Manchester. You love travelling. You have been to Rome with your family, in a small hotel near the station, but you have never been inside the Colosseum: the queue was too long. You have never been to Scotland, and you are going there next month. You have never been on a big boat, because you are scared of the sea',
      opening: { text: 'I love travelling! Have you ever been to Italy?', translation: 'J’adore voyager ! Connaissez-vous déjà l’Italie ?', idea: 'No, but I have been to Spain twice.' },
      aims: [
        { id: 'have', text: 'Parler d’une chose que vous avez déjà faite', task: 'said something they have done in their life' },
        { id: 'never', text: 'Parler d’une chose que vous n’avez jamais faite', task: 'said something they have never done' },
        { id: 'ask', text: 'Demander à Grace si elle a déjà fait quelque chose', task: 'asked you if you have ever done something' },
      ],
      replay: 'have-you-ever/grace-and-her-map',
    },
    'catch-up': {
      title: 'Parler avec Sofia',
      text: 'Une semaine après le marché, Sofia vous emmène boire un café. Après des mois sans nouvelles, il y a du retard à rattraper.',
      who: 'Sofia',
      place: 'cafe',
      role: 'Sofia, from Spain, a friend from the learner’s old English course, in a café in Manchester. You have been a dance teacher since April, and you love it. You left your job at the hospital two months ago. You have twenty students. You have lived in the same flat for three years, and you still dance in your kitchen. You have not seen the others from the course yet',
      opening: { text: 'So, tell me everything! What’s new in your life?', translation: 'Alors, racontez-moi tout ! Quoi de neuf dans votre vie ?', idea: 'I have lived in my new flat for six months.' },
      aims: [
        { id: 'since', text: 'Dire depuis combien de temps, avec « for » ou « since »', task: 'said how long they have done something, with for or since' },
        { id: 'change', text: 'Parler d’une chose qui a changé, ou qui n’a pas changé', task: 'said what has changed, or what is still the same' },
        { id: 'ask', text: 'Poser une question sur la nouvelle vie de Sofia', task: 'asked you a question about your new job or your life' },
      ],
      replay: 'sofia-at-the-market/dancing-in-the-queue',
    },
    career: {
      title: 'Parler avec Helen',
      text: 'Une semaine après l’entretien, Helen vous offre un thé dans son bureau. Elle veut mieux connaître la personne qui remplace Sarah.',
      who: 'Helen',
      place: 'office',
      role: 'Helen, a manager in an office in Manchester. You have been working here for twenty years and you know all the clients. The learner has worked here for a year, speaks Spanish, and has just got Sarah’s job, with the Spanish clients. Sarah now works in London. You already know that they lived in Madrid for two years. You are calm, kind and curious about what people did before',
      opening: { text: 'So, tell me more about yourself. What did you do before this job?', translation: 'Alors, parlez-moi encore de vous. Que faisiez-vous avant ce travail ?', idea: 'I worked in a hotel for two years.' },
      aims: [
        { id: 'before', text: 'Raconter une chose que vous avez faite avant', task: 'said something they did in the past, with the past simple' },
        { id: 'since', text: 'Dire ce que vous faites depuis un moment, avec « I’ve been »', task: 'said what they have been doing for some time' },
        { id: 'good-at', text: 'Dire en quoi vous êtes à l’aise, ou ce qui vous intéresse', task: 'said what they are good at or interested in' },
      ],
      replay: 'the-interview/in-helens-office',
    },
    'travel-information': {
      title: 'Parler avec Sarah',
      text: 'Revenons à dimanche matin, à Londres. La pluie tombe toujours, et Sarah cherche quoi faire avant votre train.',
      who: 'Sarah',
      place: 'cafe',
      role: 'Sarah, the learner’s friend and former colleague. You have just moved from Manchester to London for a new job. It is Sunday morning, it is raining, and you are in a café near your flat with the learner, who is visiting you for the weekend. Yesterday you went to a museum together, and you ate on the floor because you only have one chair. The learner’s train leaves this afternoon. There is a market near here, and a cinema. The market might be crowded, and the cinema is a bit expensive',
      opening: { text: 'It’s still raining! What would you like to do before your train?', translation: 'Il pleut toujours ! Que voulez-vous faire avant votre train ?', idea: 'How about going to the market?' },
      aims: [
        { id: 'ask', text: 'Poser une question qui commence par « Do you know » ou « Could you tell me »', task: 'asked an indirect question, with do you know or could you tell me' },
        { id: 'compare', text: 'Comparer deux idées, avec « much » ou « a bit »', task: 'compared two things or places, with much or a bit' },
        { id: 'decide', text: 'Décider du programme', task: 'said what they will do, or what you two are going to do' },
      ],
      replay: 'change-the-plan/rain-in-london',
    },
    'get-to-know': {
      title: 'Parler avec Daniel',
      text: 'Une semaine plus tard, Daniel a vidé ses cartons. Il vous arrête dans l’escalier, sa guitare sur le dos.',
      who: 'Daniel',
      place: 'stairs',
      role: 'Daniel, the learner’s new neighbour in Manchester, in flat five. You moved in a week ago, by yourself. You don’t know many people here. You play the guitar, you love cheese and cooking, and you can’t dance, but you take lessons with Sofia, a friend of the learner, who told you about this flat. Nobody spoke to you in your old building. Last Sunday, the learner and Grace came to dinner at your flat. You have no cats, but Grace thinks you have two. Your other neighbour, Grace, asks a lot of questions, and you like her',
      opening: { text: 'Hi, Camille! I love this building. Everybody is so nice!', translation: 'Bonjour, Camille ! J’adore cet immeuble. Tout le monde est si gentil !', idea: 'So do I! You play the guitar, don’t you?' },
      aims: [
        { id: 'same', text: 'Trouver un point commun, avec « So do I » ou « Neither do I »', task: 'said that they are the same as you, with so do I, neither do I or me too' },
        { id: 'check', text: 'Vérifier une chose, avec « isn’t it? » ou « don’t you? »', task: 'checked something with a tag question' },
        { id: 'who', text: 'Poser une question sur lui', task: 'asked you a question about your life' },
      ],
      replay: 'boxes-on-the-stairs/first-words-with-daniel',
    },
    'report-a-problem': {
      title: 'Parler avec la propriétaire',
      text: 'Un mois plus tard, le chauffage ne marche plus. Vous rappelez la propriétaire, et vous expliquez.',
      who: 'call-the-landlady/hole-in-the-ceiling',
      place: 'phone',
      role: 'The owner of the learner’s flat in Manchester, on the phone. You are friendly, and a bit worried about money. Last month there was a hole in the living room ceiling: a pipe under the flat above was broken. Your cousin, a hairdresser, had replaced it badly. Jo, the plumber, fixed it. You do not know yet what is wrong today: ask one question at a time. At the end, you agree to send somebody on Friday morning',
      opening: { text: 'Hello! Not the ceiling again, I hope?', translation: 'Bonjour ! Ce n’est pas encore le plafond, j’espère ?', idea: 'No, but there’s something wrong with the heating.' },
      aims: [
        { id: 'problem', text: 'Dire ce qui ne va pas, et depuis quand', task: 'said what is wrong in the flat, and since when' },
        { id: 'guess', text: 'Dire d’où vient sûrement le problème, avec « must be » ou « can’t be »', task: 'made a guess with must be or can’t be' },
        { id: 'ask', text: 'Demander que quelqu’un vienne', task: 'asked for somebody to come, or for a date' },
      ],
      replay: 'call-the-landlady/hole-in-the-ceiling',
    },
    'share-a-memory': {
      title: 'Parler avec Rose',
      text: 'Dimanche, Rose a fait un gâteau. Cette fois, c’est elle qui veut entendre vos souvenirs.',
      who: 'Rose',
      place: 'party',
      role: 'Rose, an old lady who lives in flat one, in the learner’s building in Manchester. Your father was a baker, and your family lived above the bakery, in the same building. You used to get up at four to help him, and you hated it. In July 1971 there was a fire, and your dog, Biscuit, woke everybody up. At the party for the dog, you danced with Arthur, a terrible dancer. You married him the next summer. You are funny, and curious about the learner’s childhood',
      opening: { text: 'Have some cake! Now, tell me: what did you use to do at the weekend, as a child?', translation: 'Prenez du gâteau ! Alors, dites-moi : que faisiez-vous le week-end, dans votre enfance ?', idea: 'I used to play in the garden.' },
      aims: [
        { id: 'used-to', text: 'Raconter une habitude d’avant, avec « I used to »', task: 'described a past habit with used to' },
        { id: 'moment', text: 'Raconter un moment précis, ou une surprise', task: 'told a short story about one moment in the past' },
        { id: 'ask', text: 'Poser une question à Rose sur sa vie', task: 'asked you a question about your past' },
      ],
      replay: 'tea-with-rose/the-man-behind-the-dog',
    },
    'health-and-habits': {
      title: 'Parler avec Liam',
      text: 'Le lendemain de la course, Liam a déjà une autre idée : le marathon de Londres. À vous de le calmer, avec gentillesse.',
      who: 'Liam',
      place: 'cafe',
      role: 'Liam, the learner’s friend, in a café in Manchester. Yesterday you both finished a five-kilometre race for the park, walking. Two weeks ago you hurt your leg because you ran ten kilometres before breakfast. Now you want to run the London marathon, and you want the learner to come too. You sleep better than before, but you still work late. You listen to good arguments, and in the end you accept a smaller plan',
      opening: { text: 'Five kilometres was easy! Let’s run the London marathon!', translation: 'Cinq kilomètres, c’était facile ! Courons le marathon de Londres !', idea: 'I want you to rest first!' },
      aims: [
        { id: 'want', text: 'Dire ce que vous voulez que Liam fasse, avec « I want you to »', task: 'said what they want you to do, with want, ask or tell and to' },
        { id: 'compare', text: 'Comparer, avec « as … as »', task: 'compared two things with as … as' },
        { id: 'plan', text: 'Proposer une autre idée', task: 'suggested another plan' },
      ],
      replay: 'slow-liam-down/ten-metres-behind',
    },
    'defend-an-opinion': {
      title: 'Parler avec Ben',
      text: 'Ben prépare déjà son deuxième film, et il cherche des idées. Parlez-lui d’un film que vous avez vraiment vu, aimé ou non.',
      who: 'Ben',
      place: 'cafe',
      role: 'Ben, the learner’s colleague, in a café in Manchester. You have made a twelve-minute comedy about a coffee machine that falls in love with a dishwasher, and everybody at the office has seen it. Now you want to make a two-hour film, and you want to know what makes a film good. Ask the learner about a film they have seen, and never pretend to know a film you do not know. You do not always agree, and you ask why, but you are always friendly',
      opening: { text: 'I need ideas for my next film! What’s the best film you’ve ever seen?', translation: 'Il me faut des idées pour mon prochain film ! Quel est le meilleur film que vous ayez jamais vu ?', idea: 'I really liked a French comedy.' },
      aims: [
        { id: 'opinion', text: 'Dire ce que vous pensez d’un film', task: 'gave an opinion about a film' },
        { id: 'contrast', text: 'Nuancer, avec « although », « despite » ou « however »', task: 'contrasted two ideas with although, despite or however' },
        { id: 'advice', text: 'Donner un conseil à Ben pour son film', task: 'gave you advice or an idea for your next film' },
      ],
      replay: 'be-honest-with-ben/monday-in-the-kitchen',
    },
    'report-what-was-said': {
      title: 'Parler avec Liam',
      text: 'Dans l’escalier, Liam a entendu dire que votre bureau fermait. Racontez-lui ce que Helen a vraiment dit.',
      who: 'Liam',
      place: 'stairs',
      role: 'Liam, the learner’s neighbour and friend, on the stairs of your building in Manchester. Grace told you that the learner’s office was closing, and you are worried. It is not true: at the meeting, Helen, the manager, said that they would open a small office in Dublin and asked if anybody was interested. You do not know that yet, so ask what she said, and believe what the learner tells you. You do not know who will go',
      opening: { text: 'Grace told me your office was closing! What happened?', translation: 'Grace m’a dit que votre bureau fermait ! Que s’est-il passé ?', idea: 'No, Helen said it was false.' },
      aims: [
        { id: 'report', text: 'Rapporter ce que Helen a dit, avec « said » ou « told us »', task: 'reported what Helen said, with said or told' },
        { id: 'question', text: 'Rapporter une question, avec « asked »', task: 'reported a question with asked' },
        { id: 'source', text: 'Dire d’où vient la rumeur', task: 'said who started the story or who told whom' },
      ],
      replay: 'call-sarah-back/sarah-wants-everything',
    },
    'weigh-a-decision': {
      title: 'Annoncer votre choix à Emma',
      text: 'Partir à Dublin, ou rester à Manchester ? Cette fois, c’est vraiment à vous de choisir. Emma est au bout du fil, et les deux réponses lui vont.',
      who: 'Emma',
      place: 'phone',
      role: 'Emma, the learner’s friend, on the phone from Dublin, where you live and work in a bookshop. Helen offered the learner a job in a new office in Dublin from September, and the learner has just given an answer, but you do not know it. Both answers are fine: if they come, you are happy and offer your sofa until they find a flat; if they stay, you are happy for them and plan a visit. Never push them to change their mind. Ask why, and ask what they will do next',
      opening: { text: 'So? Don’t make me wait! What did you decide?', translation: 'Alors ? Ne me faites pas attendre ! Qu’avez-vous décidé ?', idea: 'I’ve decided to stay. Or to go!' },
      aims: [
        { id: 'choice', text: 'Annoncer votre choix', task: 'said whether they are going to Dublin or staying in Manchester' },
        { id: 'reason', text: 'Dire pourquoi, avec « if »', task: 'gave a reason with an if sentence' },
        { id: 'next', text: 'Dire ce que vous ferez, avec « when » ou « as soon as »', task: 'said what they will do, with when or as soon as' },
      ],
      replay: 'weigh-it-with-grace/graces-list',
    },
  },
}
