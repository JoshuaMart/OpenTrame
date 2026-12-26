import type { Look, Place } from '@opentrame/ui'

/**
 * The story told around a course. It only adds to the lessons: places, faces, and what people answer to a mistake.
 * Written with AI, like the lessons. A course without a story still works, see `staging.ts`.
 */
export interface Story {
  /** First words of the course, and who the learner is. */
  intro: { place: Place; who: string; line: string; text: string }
  /** What the estimated level is about: a quick test does not measure everything. */
  measure?: string
  /** What the guide says after the quick test: under 40 %, under 70 %, and above. */
  cheers: readonly [string, string, string]
  /** What the character of the episode says at the end of a lesson, with the same limits. */
  ends: readonly [string, string, string]
  cast: Record<string, Look>
  /** By chapter, named after its last skill. */
  episodes: Record<string, { title: string; text: string; place: Place; who: string; line?: string }>
  /** By dialogue: `lesson/step`. */
  scenes: Record<string, { place: Place }>
  /** What happens next, after a lesson with a dialogue. */
  next: Record<string, string>
  /** By lesson, then by wrong reply. Only when the mistake can really be misunderstood, or gently repeated. */
  reactions: Record<string, Record<string, string>>
  puzzled: readonly string[]
}

const GREEN = '#5fd6a0'
const CORAL = '#ff8066'
const BLUE = '#8ecbff'
const YELLOW = '#ffc93c'
const VIOLET = '#b9a2ff'
const WHITE = '#f4f1fb'

const english: Story = {
  intro: { place: 'party', who: 'Emma', line: 'Hi! You’re new here, right?', text: 'Vous êtes Camille Martin. Vous partez vivre entre l’Irlande et le Royaume-Uni, et tout le monde vous parle anglais.' },
  measure: 'en grammaire et vocabulaire',
  cheers: ['Welcome! Let’s start together.', 'Good start! Let’s keep going.', 'You did really well!'],
  ends: ['That was a hard one. We’ll try again soon.', 'Not bad at all! Let’s keep going.', 'Well done!'],
  cast: {
    Emma: { skin: 0, hair: 'long', colour: 'red', shirt: CORAL },
    Tom: { skin: 1, hair: 'short', colour: 'blond', shirt: BLUE, beard: true },
    Kenji: { skin: 1, hair: 'short', colour: 'black', shirt: YELLOW },
    Ben: { skin: 3, hair: 'short', colour: 'black', shirt: GREEN, glasses: true },
    Grace: { skin: 4, hair: 'curly', colour: 'black', shirt: YELLOW },
    Sarah: { skin: 0, hair: 'bob', colour: 'brown', shirt: VIOLET, glasses: true },
    Liam: { skin: 0, hair: 'short', colour: 'red', shirt: GREEN, beard: true },
    'first-day/sign-up': { skin: 2, hair: 'bun', colour: 'black', shirt: WHITE, glasses: true },
    'ask-the-way/find-museum': { skin: 0, hair: 'bun', colour: 'grey', shirt: VIOLET },
    'ask-the-way/which-bus': { skin: 3, hair: 'curly', colour: 'brown', shirt: BLUE },
    'at-the-station/buy-ticket': { skin: 1, hair: 'bald', colour: 'grey', shirt: WHITE, glasses: true },
    'on-the-train/next-to-a-lady': { skin: 0, hair: 'bob', colour: 'grey', shirt: CORAL },
    'at-the-hotel/check-in': { skin: 4, hair: 'short', colour: 'black', shirt: WHITE },
    'at-the-hotel/call-reception': { skin: 4, hair: 'short', colour: 'black', shirt: WHITE },
    'at-the-airport/check-in-desk': { skin: 2, hair: 'short', colour: 'brown', shirt: YELLOW, beard: true },
    'lost-suitcase/luggage-desk': { skin: 1, hair: 'bun', colour: 'red', shirt: YELLOW },
    'at-the-cafe/order-coffee': { skin: 0, hair: 'bob', colour: 'plum', shirt: YELLOW },
    'at-the-restaurant/table-for-two': { skin: 2, hair: 'short', colour: 'black', shirt: WHITE },
    'at-the-restaurant/order-meal': { skin: 2, hair: 'short', colour: 'black', shirt: WHITE },
    'mistake-and-bill/wrong-dish': { skin: 3, hair: 'bun', colour: 'black', shirt: WHITE },
    'mistake-and-bill/ask-for-the-bill': { skin: 3, hair: 'bun', colour: 'black', shirt: WHITE },
    'at-the-clothes-shop/another-size': { skin: 1, hair: 'long', colour: 'blond', shirt: BLUE },
    'at-the-market/buy-fruit': { skin: 1, hair: 'cap', colour: 'grey', shirt: GREEN, beard: true },
    'compare-and-choose/two-backpacks': { skin: 3, hair: 'curly', colour: 'black', shirt: BLUE },
    'take-it-back/broken-charger': { skin: 0, hair: 'bob', colour: 'black', shirt: GREEN },
  },
  episodes: {
    'introduce-yourself': { title: 'Premières rencontres', place: 'party', who: 'Emma', text: 'Une soirée à Dublin, un voisin à Manchester, un cours à Londres. Partout, on veut savoir qui vous êtes.' },
    'getting-around': { title: 'Sur la route', place: 'street', who: 'ask-the-way/find-museum', text: 'Un musée introuvable, un bus, un train pour York. Cette fois, c’est à vous de poser les questions.' },
    'hotel-airport': { title: 'La valise perdue', place: 'hotel', who: 'at-the-hotel/check-in', text: 'Un hôtel sans eau chaude, puis un avion pour Dublin. Vous arrivez. Votre valise, non.' },
    'cafe-restaurant': { title: 'À table', place: 'cafe', who: 'at-the-cafe/order-coffee', text: 'Un café à Londres, puis un dîner avec un ami. Vous commandez du poulet. On vous apporte du poisson.' },
    shopping: { title: 'Bonnes affaires', place: 'market', who: 'at-the-market/buy-fruit', text: 'Un pull trop petit, des melons à Bristol, un chargeur en panne. Vous savez ce que vous voulez.' },
    'weekend-and-plans': { title: 'La vie d’ici', place: 'office', who: 'Ben', text: 'Vous avez maintenant des collègues et des voisins. Et ils veulent tout savoir de votre week-end.' },
    'since-for-ago': { title: 'Depuis quand ?', place: 'street', who: 'Grace', line: 'How long have you lived here?', text: 'Grace aimerait savoir depuis combien de temps vous êtes là. De quoi parler du temps qui passe.' },
    'still-already-yet': { title: 'Toujours, déjà, pas encore', place: 'office', who: 'Sarah', line: 'Do you always work so late?', text: 'Sarah s’étonne de vous voir encore au bureau. De petits mots changent tout le sens d’une phrase.' },
  },
  scenes: {
    'first-meeting/at-a-party': { place: 'party' },
    'talk-about-family/new-neighbour': { place: 'stairs' },
    'first-day/sign-up': { place: 'classroom' },
    'first-day/classmate': { place: 'classroom' },
    'ask-the-way/find-museum': { place: 'street' },
    'ask-the-way/which-bus': { place: 'bus' },
    'at-the-station/buy-ticket': { place: 'station' },
    'on-the-train/next-to-a-lady': { place: 'train' },
    'at-the-hotel/check-in': { place: 'hotel' },
    'at-the-hotel/call-reception': { place: 'phone' },
    'at-the-airport/check-in-desk': { place: 'airport' },
    'lost-suitcase/luggage-desk': { place: 'airport' },
    'at-the-cafe/order-coffee': { place: 'cafe' },
    'at-the-restaurant/table-for-two': { place: 'restaurant' },
    'at-the-restaurant/order-meal': { place: 'restaurant' },
    'mistake-and-bill/wrong-dish': { place: 'restaurant' },
    'mistake-and-bill/ask-for-the-bill': { place: 'restaurant' },
    'at-the-clothes-shop/another-size': { place: 'shop' },
    'at-the-market/buy-fruit': { place: 'market' },
    'compare-and-choose/two-backpacks': { place: 'shop' },
    'take-it-back/broken-charger': { place: 'shop' },
    'talk-about-the-weekend/monday-morning': { place: 'office' },
    'ask-about-a-trip/back-from-italy': { place: 'street' },
    'talk-about-plans/friday-evening': { place: 'office' },
    'make-plans-together/concert-in-the-park': { place: 'phone' },
  },
  next: {
    'first-meeting': 'Bientôt, vous emménagez à Manchester. Quelqu’un vous attend dans l’escalier.',
    'talk-about-family': 'Les enfants de Tom adorent déjà votre chien. Il est temps de s’inscrire à ce cours, à Londres.',
    'first-day': 'Kenji vous a gardé une place. Mais bientôt, direction Édimbourg, sans plan.',
    'ask-the-way': 'La plage était belle. Pour le voyage suivant, il faudra un billet, au guichet de King’s Cross.',
    'at-the-station': 'Votre train est au quai cinq. Il reste une place libre, à côté d’une dame.',
    'on-the-train': 'York approche. Ce soir, une chambre vous attend à l’hôtel. En principe.',
    'at-the-hotel': 'Les serviettes sont arrivées, l’eau chaude aussi. Demain, vous prenez l’avion.',
    'at-the-airport': 'Vous voilà à Dublin. Le tapis à bagages tourne, tourne… et votre valise ne vient pas.',
    'lost-suitcase': 'La valise arrivera demain. En attendant, un café ne serait pas de trop.',
    'at-the-cafe': 'Ce soir, vous dînez avec un ami. Vous n’avez pas réservé.',
    'at-the-restaurant': 'Le serveur est parti en cuisine. Vous avez bien dit du poulet, n’est-ce pas ?',
    'mistake-and-bill': 'Vous avez survécu au poisson. Il fait froid dehors : il vous faudrait un pull.',
    'at-the-clothes-shop': 'Le pull vous va bien. Au marché de Bristol, on vous attend avec des pommes.',
    'at-the-market': 'Un melon, deux kilos de courses, et rien pour les porter. Il vous faut un sac à dos.',
    'compare-and-choose': 'Le sac vert est à vous. Par contre, le chargeur acheté hier ne marche pas.',
    'take-it-back': 'Affaire réglée. Lundi, vous retrouvez Ben au bureau. Il va vous poser des questions.',
    'talk-about-the-weekend': 'Ben a beaucoup dormi. Votre voisine Grace, elle, rentre tout juste de Rome.',
    'ask-about-a-trip': 'Les photos de Grace sont superbes. Vendredi soir, Sarah vous rattrape à la sortie du bureau.',
    'talk-about-plans': 'Le téléphone sonne : c’est Liam. Il y a un concert dimanche.',
    'make-plans-together': 'Dimanche, deux heures et demie, à l’arrêt de bus. Vous êtes chez vous, maintenant.',
  },
  reactions: {
    'first-meeting': {
      'I call me Camille. Nice to meet you.': 'You call yourself Camille? And everyone else?',
      'My name Camille. Nice to meet you.': 'Sorry, your name… is Camille?',
      'I’m coming from Lyon, in France.': 'Right now? That’s a long way to come for a party!',
      'I come of Lyon, in France.': 'You come… from Lyon?',
      'I’m teacher.': 'You’re a teacher? Or is Teacher your name?',
      'I do a teacher.': 'You do… a teacher?',
      'And you? What are you doing?': 'Right now? I’m talking to you!',
      'And you? What you do?': 'What do I do? For work, you mean?',
    },
    'talk-about-family': {
      'I’m live with my sister.': 'You’re live? Like on TV?',
      'Yes, she has twenty-five years.': 'Twenty-five years of what?',
      'Yes, she’s twenty-five years.': 'Twenty-five years… old?',
      'She works in bank.': 'In a bank, you mean?',
      'Yes, I’m a dog. He’s very friendly.': 'You’re… a dog?',
      'Yes, I have a dog. He has very friendly.': 'He has very friendly… what?',
    },
    'first-day': {
      'Yes, I’m here for the course of English.': 'The English course, you mean?',
      'Yes, I have here for the English course.': 'You have… what for the course?',
      'It’s Martin.': 'Martin? Is that your first name?',
      'He’s Camille.': 'He? Who is he?',
      'Camille. C, A, M, I, L, L, E.': 'That’s your first name. I need your surname.',
      'Martin. Yes, I can.': 'Good! So… how do you spell it?',
      'No, I leave near the station.': 'You’re leaving? You’ve only just arrived!',
      'Yes, is my first day.': 'What is your first day? Today?',
      'Yes, it’s my one day.': 'Only one day? That’s short!',
      'Yes, I have a bit scared.': 'You have a bit of… what?',
      'Yes, I’m a bit scary.': 'Scary? You don’t look scary to me!',
    },
    'ask-the-way': {
      'Excuse me, where the museum is, please?': 'Sorry, is that a question?',
      'Excuse me, where does the museum, please?': 'Where does the museum… what?',
      'Right, then left?': 'No, no. Straight on, then left.',
      'Straight on, then right?': 'No, left! Left at the traffic lights.',
      'Does it far from here?': 'Does it… what?',
      'Is it long from here?': 'The museum? I don’t know how long it is!',
      'Please!': 'Please what?',
      'Hello, is this bus go to the beach?': 'Is it… going to the beach, you mean?',
      'What hour is the next one?': 'The time, you mean?',
      'What time does the next one?': 'Does the next one… what?',
      'And where I get off?': 'Where you get off? You tell me!',
      'And where do I go down?': 'Down? There are no stairs on this bus!',
    },
    'at-the-station': {
      'A single to Cambridge, please.': 'One way only? You’re not coming back?',
      'A go and return to Cambridge, please.': 'A return ticket, you mean?',
      'Which platform it is?': 'Sorry, is that a question?',
      'Which quay is it?': 'A quay? This is a station, not a harbour!',
      'Does it a direct train?': 'Does it… what?',
    },
    'on-the-train': {
      'Excuse me, is taken this place?': 'This seat, you mean?',
      'Excuse me, does this seat taken?': 'Does this seat… what?',
      'Yes, I do. And you?': 'You do… what?',
      'Yes, I’m. And you?': 'You’re… what?',
      'What time the train arrives in York?': 'Sorry, is that a question?',
    },
    'at-the-hotel': {
      'Hello, I have a book. The name is Martin.': 'A book? How nice. And a room?',
      'Hello, I’m a booking. The name is Martin.': 'You’re a booking? I’m a receptionist.',
      'Yes, that’s right. What hour is breakfast?': 'The time, you mean?',
      'Yes, that’s right. What time is lunch?': 'Lunch? We only serve breakfast.',
      'Is it a lift?': 'Is what a lift?',
      'Do I have pay now?': 'Do you have… what?',
      'Hello, it has no hot water.': 'What has no hot water?',
      'I’m in room twenty.': 'Room twenty? There’s nobody in room twenty.',
      'Yes, can you have two towels, please?': 'Me? I have plenty of towels, thank you!',
    },
    'at-the-airport': {
      'Here is.': 'Here is… what?',
      'There is.': 'There is… what?',
      'One suitcase and one sack.': 'A sack? Of potatoes?',
      'One valise and one backpack.': 'A suitcase, you mean?',
      'Which door is it?': 'The door is over there. You mean the gate?',
      'Is there a coffee near the gate?': 'A coffee? Did you leave one there?',
    },
    'lost-suitcase': {
      'Yes, my suitcase doesn’t be here.': 'It isn’t here, you mean?',
      'Yes, my suitcase no is here.': 'It isn’t here, you mean?',
      'She’s big and blue.': 'She? Who are we talking about?',
      'It has big and blue.': 'It has big and blue… what?',
      'Yes, of course. Can I have a pencil, please?': 'A pencil? You need a pen for this form.',
    },
    'at-the-cafe': {
      'I want a coffee and a croissant.': 'Do you, now?',
      'I like a coffee and a croissant, please.': 'Me too! And what would you like today?',
      'On the place, please.': 'On the place? Which place?',
      'Take away, please.': 'Take away? But you’ve just sat down!',
      'Yes, please.': 'Yes? What else would you like?',
      'No, it’s finish.': 'Finished? But you haven’t started!',
      'Can you pay by card?': 'Me? It’s your coffee!',
    },
    'at-the-restaurant': {
      'No, we don’t. We are two.': 'Yes, I can see that.',
      'Inside, please.': 'Inside? Are you sure? It’s a lovely evening.',
      'At the exterior, please.': 'Outside, you mean?',
      'Do you have any vegetarian plates?': 'Plates? Ours don’t eat anything!',
      'I take the soup as a starter, please.': 'You take it? Where?',
      'I’ll have the soup as an entrance, please.': 'The entrance is over there. You mean a starter?',
      'The kitchen without chips, please.': 'The kitchen? You can’t order the kitchen!',
      'The chicken not chips, please.': 'So… the chicken without chips?',
      'No, thank you. Can you have some water, please?': 'Me? I’m not thirsty, thank you.',
    },
    'mistake-and-bill': {
      'Sorry, I commanded the chicken.': 'You gave orders to the chicken?',
      'Sorry, I order the chicken.': 'Now? You’d like to order chicken as well?',
      'It’s not grave, thank you.': 'Grave? Nobody died!',
      'You’re welcome.': 'Er… thank you?',
      'Yes, I’m delicious, thank you.': 'You’re delicious? I’ll tell the chef!',
      'Yes, he’s delicious, thank you.': 'He? Who is delicious?',
      'No, thank you. Could we have the addition, please?': 'The addition? Two plus two?',
      'No, thank you. Could we have the ticket, please?': 'A ticket? This isn’t a train!',
    },
    'at-the-clothes-shop': {
      'No, he’s too small. Do you have a bigger one?': 'He? Who is too small?',
      'The blue ones, please.': 'Ones? We only have one left!',
      'It fits. How many is it?': 'How many? Just one jumper.',
      'It fits. How much does it?': 'How much does it… what?',
      'OK, I’ll take him.': 'Him? He works here!',
    },
    'at-the-market': {
      'Hello! How many are the apples?': 'How many? I’ve never counted them!',
      'Yes, how much are that melons?': 'That melon, or those melons?',
      'Yes, how much are this melons?': 'This melon, or those melons?',
      'Just one, please. It’s all, thanks.': 'It’s all… what?',
      'Just ones, please. That’s all, thanks.': 'Just one, or a few?',
    },
    'compare-and-choose': {
      'Which one is more light?': 'More light? I can open the curtains.',
      'Which one is lighter than?': 'Lighter than what?',
      'I prefer the green one. He’s cheaper.': 'He? It’s a backpack!',
    },
    'take-it-back': {
      'Hello. This charger doesn’t walk.': 'No, chargers don’t usually walk.',
      'Yes, there is it.': 'Sorry, where?',
      'Does it more expensive?': 'Does it… what?',
      'Is it more expensive than?': 'Than what?',
      'I’d like refund, please.': 'A refund, you mean?',
      'I’d like to refund, please.': 'You want to refund me? That’s kind!',
    },
    'talk-about-the-weekend': {
      'Yes, I did. I go to the beach on Saturday.': 'You go… every Saturday?',
      'Yes, I did. I was go to the beach on Saturday.': 'You were… what?',
      'It did cold but sunny.': 'It did… what?',
      'It had cold but sunny.': 'It had a cold? Poor beach!',
      'No, I don’t. I ate fish and chips.': 'You don’t swim? Ever?',
      'Oh, what you did?': 'What I did? Is that a question?',
      'Oh, what did you?': 'What did I… what?',
    },
    'ask-about-a-trip': {
      'Hi, Grace! How did your trip?': 'How did it… what?',
      'Hi, Grace! How were your trip?': 'Were? We only took one trip!',
      'Where stayed you?': 'You sound like Shakespeare!',
      'I’d like to see your photographers.': 'My photographers? I took them myself!',
    },
    'talk-about-plans': {
      'I go to visit my parents.': 'You do? Every weekend?',
      'No, they aren’t. I’m going to take the train.': 'They aren’t… what?',
      'I help you on Sunday evening, if you like.': 'You do? Since when?',
      'OK. Make a good weekend!': 'Make one? How?',
    },
    'make-plans-together': {
      'No problem. I bring some hot coffee.': 'You do? Every time?',
      'Let’s meet to the bus stop.': 'To the bus stop, or at the bus stop?',
      'Perfect. I won’t late!': 'You won’t… what?',
    },
  },
  puzzled: ['Sorry, what was that?', 'Hm? Could you say that again?', 'Sorry, I didn’t catch that.'],
}

const chess: Story = {
  intro: { place: 'club', who: 'Marcel', line: 'Une chaise est libre. Vous jouez ?', text: 'Vous poussez la porte du club. Chaque habitué a son point fort ou son point faible, et vous allez les découvrir.' },
  cheers: ['Bienvenue ! On commence ensemble.', 'Joli début. On continue ?', 'Eh bien ! Vous savez jouer.'],
  ends: ['Celle-là était difficile. On la reprendra.', 'Pas mal du tout ! On continue ?', 'Bien joué !'],
  cast: {
    Marcel: { skin: 1, hair: 'bald', colour: 'grey', shirt: VIOLET },
    Nino: { skin: 2, hair: 'curly', colour: 'black', shirt: CORAL },
    Rosa: { skin: 0, hair: 'bun', colour: 'grey', shirt: GREEN, glasses: true },
    Idris: { skin: 4, hair: 'short', colour: 'black', shirt: YELLOW, beard: true },
    Hana: { skin: 1, hair: 'bob', colour: 'black', shirt: BLUE },
  },
  episodes: {
    'hanging-pieces': { title: 'Nino joue trop vite', place: 'club', who: 'Nino', line: 'Je joue vite. Et tant pis pour mes pièces !', text: 'Nino oublie souvent une pièce sans défense. Apprenez à la voir, et à protéger les vôtres.' },
    'basic-mates': { title: 'Rosa attend le mat', place: 'club', who: 'Rosa', line: 'Vous avez une dame de plus ? Encore faut-il conclure.', text: 'Rosa n’abandonne jamais une partie perdue. Il faut savoir mater un roi seul.' },
    forks: { title: 'Le cavalier d’Idris', place: 'club', who: 'Idris', line: 'Mon cavalier aime avoir deux cibles.', text: 'Idris attaque deux pièces d’un seul coup. Apprenez sa spécialité, et reprenez-la.' },
    'back-rank-mate': { title: 'Le roi bien au chaud', place: 'club', who: 'Hana', line: 'Mon roi est tranquille, derrière ses pions.', text: 'Hana se croit à l’abri. Son roi n’a pourtant aucune sortie.' },
    pins: { title: 'L’arme de Marcel', place: 'club', who: 'Marcel', line: 'Mon arme secrète ? Le clouage.', text: 'Avec Marcel, vos pièces n’osent plus bouger. Voici comment il fait.' },
  },
  scenes: {},
  next: {},
  reactions: {},
  puzzled: ['Hm…'],
}

export const STORIES: Record<string, Story> = { 'english-fr': english, 'chess-fr': chess }
