import type { Look, Place } from '@opentrame/ui'

/**
 * The story told around a course. It only adds to the lessons: places, faces, and what people answer to a mistake.
 * Written with AI, like the lessons. A course without a story still works, see `staging.ts`.
 */
export interface Story {
  /** For someone who does not know the app yet. `gain` follows « apprendre à ». */
  pitch: { subject: string; gain: string; level: string }
  /** The course in one screen, before any choice. Its picture is a real exercise. */
  tour: { title: string; text: string; lesson: string; step: string }
  /** A wrong reply worth showing, with its explanation. */
  mistake?: { lesson: string; step: string; reply: string }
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
  pitch: { subject: 'l’anglais', gain: 'vous débrouiller en voyage, au restaurant et dans les magasins', level: 'Pour débuter ou reprendre' },
  tour: {
    title: 'En anglais, vous tenez la conversation',
    text: 'Au café, à l’hôtel ou dans l’escalier, quelqu’un vous parle et vous choisissez quoi répondre. Les règles utiles viennent juste avant.',
    lesson: 'at-the-cafe',
    step: 'order-coffee',
  },
  mistake: { lesson: 'talk-about-family', step: 'new-neighbour', reply: 'Yes, I’m a dog. He’s very friendly.' },
  intro: { place: 'party', who: 'Emma', line: 'Hi! You’re new here, right?', text: 'Vous vous appelez Camille Martin, et vous venez de quitter Lyon. À Dublin comme à Londres, il va falloir se débrouiller en anglais.' },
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
    'first-day/sign-up': { skin: 2, hair: 'bun', colour: 'black', shirt: BLUE, glasses: true },
    'visit-a-flat/flat-to-rent': { skin: 3, hair: 'bob', colour: 'grey', shirt: CORAL, glasses: true },
    'at-the-chemists/feeling-ill': { skin: 2, hair: 'bun', colour: 'brown', shirt: WHITE },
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
    'introduce-yourself': { title: 'Premières rencontres', place: 'party', who: 'Emma', text: 'Une soirée à Dublin, un nouveau voisin à Manchester, un premier cours à Londres : tout le monde va vous demander qui vous êtes.' },
    'family-photos': { title: 'Photos de famille', place: 'cafe', who: 'Kenji', text: 'Kenji a vu une photo sur votre téléphone, et il veut savoir qui est qui. Votre frère, sa femme, leurs filles : tout le monde y passe.' },
    'daily-life': { title: 'Une journée normale', place: 'phone', who: 'Emma', text: 'Emma appelle de Dublin pour prendre des nouvelles. Elle veut tout savoir : vos horaires, votre chef, et ce que vous faites à manger.' },
    'find-a-flat': { title: 'Un nouveau chez-vous', place: 'stairs', who: 'visit-a-flat/flat-to-rent', text: 'Un appartement est à louer à Manchester, plus près de votre travail. Avant de dire oui, mieux vaut savoir ce qu’il y a dans la cuisine.' },
    'feeling-ill': { title: 'Un gros rhume', place: 'shop', who: 'at-the-chemists/feeling-ill', text: 'Hier, vous n’avez pas quitté votre lit. Aujourd’hui, il faut aller à la pharmacie et expliquer ce qui ne va pas.' },
    'getting-around': { title: 'Sur la route', place: 'street', who: 'ask-the-way/find-museum', text: 'Vous cherchez un musée, puis le bon bus, puis le train de York. Il va falloir arrêter des gens dans la rue.' },
    'frequency-adverbs': { title: 'Petites habitudes', place: 'cafe', who: 'Kenji', line: 'I always drink tea in the morning.', text: 'Kenji boit toujours du thé, et jamais de café. Pour parler de vos habitudes, il vous reste à savoir où placer « always » et « never ».' },
    'hotel-airport': { title: 'La valise perdue', place: 'hotel', who: 'at-the-hotel/check-in', text: 'L’hôtel n’a pas d’eau chaude, et l’avion pour Dublin décolle demain. Votre valise, elle, a d’autres projets.' },
    'cafe-restaurant': { title: 'À table', place: 'cafe', who: 'at-the-cafe/order-coffee', text: 'Un café à Londres, puis un dîner avec un ami. Vous commandez du poulet, et c’est un poisson qui arrive.' },
    shopping: { title: 'Bonnes affaires', place: 'market', who: 'at-the-market/buy-fruit', text: 'Un pull trop petit, des melons à Bristol, un chargeur qui ne marche pas. Vous allez devoir demander, comparer et vous faire rembourser.' },
    'weekend-and-plans': { title: 'La vie d’ici', place: 'office', who: 'Ben', text: 'Vous avez maintenant des collègues et des voisins, et ils sont curieux. Lundi matin, ils veulent savoir ce que vous avez fait de votre week-end.' },
    'simple-or-continuous': { title: 'Tous les jours, ou là, maintenant ?', place: 'phone', who: 'Emma', line: 'What are you doing?', text: 'Emma appelle toujours au mauvais moment. Vous travaillez, oui, mais là, tout de suite, ou en général ? L’anglais fait la différence.' },
    'present-perfect': { title: 'Ça vous est déjà arrivé ?', place: 'street', who: 'Grace', line: 'Have you ever been to Rome?', text: 'Grace rentre de Rome et vous demande si vous connaissez la ville. Pour parler d’une expérience sans dire quand, l’anglais utilise « have ».' },
    'degree-adverbs': { title: 'Trop ou pas assez', place: 'cafe', who: 'Liam', line: 'It’s too hot. I can’t drink it!', text: 'Liam trouve son café trop chaud et la salle trop bruyante. Vous allez apprendre à dire comment, à quel point, et où mettre ces mots dans la phrase.' },
    'since-for-ago': { title: 'Depuis quand ?', place: 'street', who: 'Grace', line: 'How long have you lived here?', text: 'Grace vous demande depuis combien de temps vous habitez là. En anglais, « depuis » se dit de deux façons.' },
    'still-already-yet': { title: 'Toujours, déjà, pas encore', place: 'office', who: 'Sarah', line: 'Do you always work so late?', text: 'Il est tard, et Sarah vous trouve encore au bureau. « Encore », « déjà », « toujours » : elle les utilise à longueur de journée.' },
  },
  scenes: {
    'first-meeting/at-a-party': { place: 'party' },
    'talk-about-family/new-neighbour': { place: 'stairs' },
    'first-day/sign-up': { place: 'classroom' },
    'first-day/classmate': { place: 'classroom' },
    'show-family-photos/photos-on-the-phone': { place: 'cafe' },
    'talk-about-your-day/emma-calls': { place: 'phone' },
    'visit-a-flat/flat-to-rent': { place: 'stairs' },
    'at-the-chemists/feeling-ill': { place: 'shop' },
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
    'first-meeting': 'Vous emménagez bientôt à Manchester. Un voisin vous attend déjà dans l’escalier.',
    'talk-about-family': 'Les enfants de Tom ont adopté votre chien. Vous pouvez partir tranquille à votre premier cours, à Londres.',
    'first-day': 'Kenji vous garde une place pour la prochaine fois. Après le cours, il vous propose un café.',
    'show-family-photos': 'Kenji attend toujours la photo du chien. Un soir, votre téléphone sonne : c’est Emma.',
    'talk-about-your-day': 'Huit heures et demie, c’est tôt quand on habite loin de son travail. Justement, un appartement se libère tout près du bureau.',
    'visit-a-flat': 'Vous avez les clés. Le premier soir, le chauffage ne marche pas, et la nuit est froide.',
    'at-the-chemists': 'Après deux jours au lit, vous allez mieux. Vous partez visiter Édimbourg, sans plan.',
    'ask-the-way': 'La plage valait le trajet. Pour la suite du voyage, il vous faut un billet : rendez-vous à la gare de King’s Cross.',
    'at-the-station': 'Votre train est quai cinq, et il est presque plein. Il reste une place à côté d’une dame.',
    'on-the-train': 'Le train arrive à York. Ce soir, vous dormez à l’hôtel, et vous rêvez déjà d’une douche chaude.',
    'at-the-hotel': 'Les serviettes sont là, et l’eau chaude est revenue. Demain, vous prenez l’avion pour Dublin.',
    'at-the-airport': 'À Dublin, le tapis à bagages tourne depuis vingt minutes. Il ne reste plus que vous, et toujours pas de valise.',
    'lost-suitcase': 'Votre valise arrive demain. En attendant, vous avez bien mérité un café.',
    'at-the-cafe': 'Ce soir, un ami vous rejoint pour dîner. Personne n’a pensé à réserver.',
    'at-the-restaurant': 'Le serveur part en cuisine avec votre commande. Vous aviez bien demandé du poulet.',
    'mistake-and-bill': 'Vous sortez du restaurant, et il fait froid. Un pull ne serait pas du luxe.',
    'at-the-clothes-shop': 'Le pull bleu vous va bien. Vous le portez au marché de Bristol, où les pommes ont l’air bonnes.',
    'at-the-market': 'Un kilo de pommes, un melon, et rien pour les porter. Il vous faut un sac à dos.',
    'compare-and-choose': 'Le sac vert est à vous. À la maison, mauvaise surprise : votre nouveau chargeur ne marche pas.',
    'take-it-back': 'Le chargeur est remboursé. Lundi, au bureau, Ben va vous demander comment s’est passé votre week-end.',
    'talk-about-the-weekend': 'Ben a dormi tout son week-end. Votre voisine Grace, elle, rentre de Rome.',
    'ask-about-a-trip': 'Grace vous a envoyé ses photos de Rome. Vendredi soir, Sarah vous rattrape à la sortie du bureau.',
    'talk-about-plans': 'Votre téléphone sonne : c’est Liam, avec une idée pour dimanche.',
    'make-plans-together': 'Dimanche, 14 h 30, à l’arrêt de bus. Vous apportez le café.',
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
    'show-family-photos': {
      'Yes, it is. This is me mother.': 'Your mother, you mean?',
      'She’s my brother wife.': 'Your brother… wife?',
      'She’s my wife’s brother.': 'She’s a brother?',
      'They’re their daughters. They have six and nine.': 'Six and nine what? Cats?',
      'No, but I have a dog big and black.': 'A big black dog, you mean?',
    },
    'talk-about-your-day': {
      'No, I don’t. I’m making dinner.': 'You don’t… what?',
      'No, I’m not. I make dinner.': 'Every day? And right now?',
      'I start at eight and half.': 'Half past eight, you mean?',
      'I start at half to eight.': 'Half… to eight? What time is that?',
      'Yes, I like, but I don’t understand my boss.': 'You like… what?',
      'So he speaks very fast.': 'So? But why don’t you understand him?',
    },
    'visit-a-flat': {
      'It’s nice. Is it a fridge?': 'This? No, it’s a sofa.',
      'Can I see the bathroom?': 'Yes, it’s here. And the bedroom?',
      'Can I see a bedroom?': 'A bedroom? There’s only one!',
      'I like they.': 'You like… them?',
      'Can I have the keys tomorrow?': 'Tomorrow? You don’t want them today?',
    },
    'at-the-chemists': {
      'I have bad at the head.': 'Sorry, you have a bad… what?',
      'I’m a headache.': 'You’re a headache? Who says that?',
      'Yes, I did. I was in bed.': 'You did… what?',
      'No, I don’t, but I’m cold.': 'You’re cold? Is it the weather?',
      'Do I can work today?': 'Can you work, you mean?',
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
  pitch: { subject: 'les échecs', gain: 'jouer une partie, gagner des pièces et mater', level: 'Pour débuter ou reprendre' },
  tour: {
    title: 'Aux échecs, vous trouvez le bon coup',
    text: 'On vous montre une position, et c’est à vous de jouer. Vous partez des règles, puis vous apprenez à gagner des pièces et à mater.',
    lesson: 'lone-king',
    step: 'king-and-rook',
  },
  intro: { place: 'club', who: 'Marcel', line: 'La place est libre. Vous jouez ?', text: 'Vous poussez la porte du club d’échecs. Nino joue trop vite, Rosa n’abandonne jamais, et Marcel vous attend devant l’échiquier.' },
  cheers: ['Bienvenue ! On va commencer tranquillement.', 'Vous avez déjà joué, ça se voit.', 'Je vais devoir me méfier de vous.'],
  ends: ['Elle était dure, celle-là. On la reprendra.', 'Pas mal du tout. On en refait une ?', 'Bien joué !'],
  cast: {
    Marcel: { skin: 1, hair: 'bald', colour: 'grey', shirt: VIOLET },
    Nino: { skin: 2, hair: 'curly', colour: 'black', shirt: CORAL },
    Rosa: { skin: 0, hair: 'bun', colour: 'grey', shirt: GREEN, glasses: true },
    Idris: { skin: 4, hair: 'short', colour: 'black', shirt: YELLOW, beard: true },
    Hana: { skin: 1, hair: 'bob', colour: 'black', shirt: BLUE },
  },
  episodes: {
    'piece-moves': { title: 'Le vieux plateau', place: 'club', who: 'Marcel', line: 'Asseyez-vous. On commence par la tour.', text: 'Marcel sort un vieux plateau du placard. Chaque pièce a sa façon d’avancer, et il a tout son temps.' },
    'check-and-mate': { title: 'Le premier « échec »', place: 'club', who: 'Rosa', line: 'Échec ! Alors, vous faites quoi ?', text: 'Rosa vous annonce « échec », et vous ne savez pas quoi répondre. Elle va vous l’apprendre.' },
    'special-moves': { title: 'Les coups que l’on oublie', place: 'club', who: 'Hana', line: 'Mais si, j’ai le droit. C’est le roque.', text: 'Hana vient de déplacer deux pièces d’un coup, et elle jure que c’est permis. Elle a raison.' },
    'piece-values': { title: 'La caisse de Rosa', place: 'club', who: 'Rosa', line: 'Votre tour contre mon cavalier ? Marché conclu.', text: 'Rosa a tenu un magasin pendant trente ans. Aux échecs aussi, elle compte tout. Apprenez à compter avec elle.' },
    defending: { title: 'Nino revient à la charge', place: 'club', who: 'Nino', line: 'Ah, vous aviez vu ?', text: 'Nino attaque tout ce qui dépasse. Avant de jouer, regardez ce qu’il vise.' },
    'stopping-mate': { title: 'Le coup du berger', place: 'club', who: 'Nino', line: 'Quatre coups, et c’est fini !', text: 'Nino mate tous les nouveaux en quatre coups. Pas vous, pas cette fois.' },
    'line-attacks': { title: 'Derrière le roi', place: 'club', who: 'Hana', line: 'Je ne vise pas votre roi. Regardez derrière.', text: 'Hana attaque une pièce, et c’est celle de derrière qu’elle veut. Parfois, elle cache même son attaque derrière l’une des siennes.' },
    'remove-defender': { title: 'Le garde du corps', place: 'club', who: 'Idris', line: 'Elle est bien gardée. Enfin, elle l’était.', text: 'La pièce que vous voulez est protégée. Idris, lui, commence toujours par s’occuper du gardien.' },
    'mate-in-two': { title: 'Un coup d’avance', place: 'club', who: 'Hana', line: 'Je sais déjà ce que vous allez jouer.', text: 'Hana prévoit votre réponse, parce qu’elle ne vous en laisse qu’une. À vous d’essayer.' },
    'king-and-pawn': { title: 'Le petit pion de Marcel', place: 'club', who: 'Marcel', line: 'Il me reste un pion. C’est bien assez.', text: 'Il n’y a presque plus rien sur le plateau, et Marcel sourit. Son dernier pion va peut-être tout changer.' },
    'opening-basics': { title: 'Les premiers coups', place: 'club', who: 'Idris', line: 'Avant d’attaquer, sortez vos pièces.', text: 'Votre première vraie partie contre Idris approche. Il vous montre comment bien la commencer.' },
    'hanging-pieces': { title: 'Nino joue trop vite', place: 'club', who: 'Nino', line: 'Moi, je joue vite. Réfléchir, ça m’ennuie.', text: 'Nino joue si vite qu’il oublie de protéger ses pièces. À vous de les repérer, sans oublier les vôtres.' },
    'basic-mates': { title: 'Rosa attend le mat', place: 'club', who: 'Rosa', line: 'Une dame de plus ? Je n’abandonne pas pour si peu.', text: 'Rosa n’abandonne jamais, même quand il ne lui reste que son roi. Il va falloir aller jusqu’au mat.' },
    forks: { title: 'Le cavalier d’Idris', place: 'club', who: 'Idris', line: 'Regardez bien mon cavalier.', text: 'Le cavalier d’Idris attaque toujours deux pièces à la fois, et vous ne pouvez en sauver qu’une. Apprenez à lui rendre la pareille.' },
    'back-rank-mate': { title: 'Le roi bien au chaud', place: 'club', who: 'Hana', line: 'Mon roi est bien, là, derrière ses pions.', text: 'Hana a bien rangé son roi derrière ses pions. Elle n’a pas vu qu’il ne pouvait plus en sortir.' },
    pins: { title: 'L’arme de Marcel', place: 'club', who: 'Marcel', line: 'Votre cavalier ? Il ne bougera plus.', text: 'Contre Marcel, vos pièces restent bloquées sur place, et ce n’est pas un hasard. Il va vous montrer comment il fait.' },
  },
  scenes: {},
  next: {},
  reactions: {},
  puzzled: ['Hm…'],
}

export const STORIES: Record<string, Story> = { 'english-fr': english, 'chess-fr': chess }
