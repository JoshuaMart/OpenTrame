import type { SourceFile } from '@opentrame/schema'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { checkAll, readCourse } from './check.ts'
import { startEngine } from './engine.ts'

/* Each test breaks one thing in a real course, and expects exactly that error, at the right line. */
const engine = startEngine()
after(engine.stop)
/* The engine gives the same answer every time for the same position: each one is analysed once for all the tests. */
const known = new Map<string, ReturnType<typeof engine.analyse>>()
const analyse: typeof engine.analyse = (fen, count) => {
  const key = `${count} ${fen}`
  if (!known.has(key)) known.set(key, engine.analyse(fen, count))
  return known.get(key)!
}
const load = (id: string) => readCourse(join(import.meta.dirname, '../../../content/courses', id))
const originals = { 'english-fr': await load('english-fr'), 'chess-fr': await load('chess-fr') }

type Edit = [from: string, to: string]
interface Case {
  name: string
  course: keyof typeof originals
  path: string
  edit: Edit
  expect: RegExp
  /** Text of the line that must be reported. */
  at?: string
}

const cases: Case[] = [
  { name: 'unknown key', course: 'english-fr', path: 'lessons/finished-past.yaml', edit: ['    translation: J’ai vu Paul hier.\n    options', '    translaton: J’ai vu Paul hier.\n    options'], expect: /clé inconnue/, at: 'translaton' },
  { name: 'missing key', course: 'english-fr', path: 'lessons/finished-past.yaml', edit: ['title: Un moment terminé\n', ''], expect: /cette clé est obligatoire/ },
  { name: 'two correct options', course: 'english-fr', path: 'lessons/finished-past.yaml', edit: ['      - text: have seen\n', '      - text: have seen\n        correct: true\n'], expect: /une seule option correcte, il y en a 2/ },
  { name: 'missing feedback', course: 'english-fr', path: 'lessons/finished-past.yaml', edit: ['        feedback: >-\n          See est au présent. Hier, c’est passé : saw.\n', ''], expect: /obligatoire/, at: 'text: see' },
  { name: 'timeline without tense', course: 'english-fr', path: 'lessons/still-true.yaml', edit: ['        tense: present\n', ''], expect: /a besoin de tense/, at: 'text: live' },
  { name: 'colon without quotes', course: 'english-fr', path: 'lessons/still-true.yaml', edit: ['context: "On vous demande où vous habitez. Vous répondez :"', 'context: On vous demande où vous habitez. Vous répondez :'], expect: /deux-points/, at: 'Vous répondez :' },
  { name: 'text cut by #', course: 'english-fr', path: 'lessons/still-true.yaml', edit: ['Vous y habitez encore.', 'Exercice #1.'], expect: /coupé au signe #/, at: 'Exercice #1' },
  { name: 'lesson file missing', course: 'english-fr', path: 'course.yaml', edit: ['[past-and-now, still-true]', '[past-and-now, still-tru]'], expect: /lessons\/still-tru\.yaml n’existe pas/, at: 'still-tru' },
  { name: 'lesson in two skills', course: 'english-fr', path: 'course.yaml', edit: ['[since-or-for, how-long-ago]', '[since-or-for, how-long-ago, still-true]'], expect: /still-true est déjà dans une notion/, at: 'how-long-ago, still-true' },
  { name: 'lesson without skill', course: 'english-fr', path: 'course.yaml', edit: ['[past-and-now, still-true]', '[past-and-now]'], expect: /aucune notion/ },
  { name: 'practice already in a skill', course: 'english-fr', path: 'course.yaml', edit: ['practice: [more-there-is]', 'practice: [more-there-is, am-is-are]'], expect: /am-is-are est déjà dans une notion/, at: 'more-there-is, am-is' },
  { name: 'practice that is not an exercise', course: 'english-fr', path: 'course.yaml', edit: ['lessons: [past-and-now, still-true]\n    practice: [more-present-perfect]', 'lessons: [past-and-now]\n    practice: [more-present-perfect, still-true]'], expect: /une leçon de practice n’a que des exercices notés/ },
  { name: 'unknown theme', course: 'english-fr', path: 'course.yaml', edit: ['title: C’était comme ça, avant\n    theme: past', 'title: C’était comme ça, avant\n    theme: passt'], expect: /le thème passt n’existe pas/, at: 'theme: passt' },
  { name: 'unknown group of themes', course: 'english-fr', path: 'course.yaml', edit: ['title: Passif\n    group: grammar', 'title: Passif\n    group: grammer'], expect: /le groupe grammer n’existe pas/, at: 'group: grammer' },
  { name: 'group without a theme', course: 'english-fr', path: 'course.yaml', edit: ['    title: Grammaire\n', '    title: Grammaire\n  - id: empty\n    title: Vide\n'], expect: /aucun thème dans ce groupe/ },
  { name: 'unknown requirement', course: 'english-fr', path: 'course.yaml', edit: ['requires: [used-to, to-or-ing]', 'requires: [use-to, to-or-ing]'], expect: /use-to n’existe pas/, at: '[use-to' },
  { name: 'requirement placed later', course: 'english-fr', path: 'course.yaml', edit: ['requires: [going-to, will]', 'requires: [going-to, wish]'], expect: /wish doit être placée avant/, at: '[going-to, wish]' },
  { name: 'requirement of a higher level', course: 'english-fr', path: 'course.yaml', edit: ['title: Prétérit et participe des verbes irréguliers courants\n    theme: past\n    level: A2', 'title: Prétérit et participe des verbes irréguliers courants\n    theme: past\n    level: A1'], expect: /past-simple est d’un niveau plus élevé/ },
  { name: 'unknown level', course: 'english-fr', path: 'course.yaml', edit: ['level: A2', 'level: C3'], expect: /écrire A1, A2, B1 ou B2/, at: 'level: C3' },
  { name: 'dialogue with two right replies', course: 'english-fr', path: 'lessons/at-the-cafe.yaml', edit: ['          - text: Take away, please.\n', '          - text: Take away, please.\n            correct: true\n'], expect: /une seule option correcte, il y en a 2/ },
  { name: 'two words with the same meaning', course: 'english-fr', path: 'lessons/home-words.yaml', edit: ['        translation: la porte\n', '        translation: la fenêtre\n'], expect: /cette réponse est déjà dans la liste/ },
  { name: 'price in figures, to be heard', course: 'english-fr', path: 'lessons/next-table.yaml', edit: ['text: That’s eight twenty, please.', 'text: That’s £8.20, please.'], expect: /en lettres/, at: '£8.20' },
  { name: 'something to hear with two right answers', course: 'english-fr', path: 'lessons/station-announcements.yaml', edit: ['      - text: Quai 5\n', '      - text: Quai 5\n        correct: true\n'], expect: /une seule option correcte, il y en a 2/ },
  { name: 'something to hear with twice the same answer', course: 'english-fr', path: 'lessons/station-announcements.yaml', edit: ['text: Quai 5\n', 'text: Quai 10\n'], expect: /cette option existe déjà/ },
  { name: 'words to compare, one without its meaning', course: 'english-fr', path: 'lessons/breathe-the-h.yaml', edit: ['        translation: "l’air"\n', ''], expect: /pour toutes les options, ou pour aucune/ },
  { name: 'words to compare, another one is heard', course: 'english-fr', path: 'lessons/breathe-the-h.yaml', edit: ['    text: "hair"\n', '    text: "air"\n'], expect: /text est celui de la bonne option/, at: 'text: "air"' },
  { name: 'assessment question already in a lesson', course: 'english-fr', path: 'questions/a1.yaml', edit: ['before: "Our flat is"\n      after: "the first floor."', 'before: "Our room is"\n      after: "the second floor."'], expect: /déjà dans la leçon in-on-at-place/ },
  { name: 'assessment without enough questions for two tries', course: 'english-fr', path: 'questions/a1.yaml', edit: ['ask: 12', 'ask: 13'], expect: /il faut 26 questions pour deux essais différents/ },
  { name: 'assessment on a word that is not taught', course: 'english-fr', path: 'questions/a1.yaml', edit: ['word: "cleaner"', 'word: "clean"'], expect: /ce mot n’est pas dans la leçon what-they-do/, at: 'word: "clean"' },
  { name: 'assessment leading to the lesson of another skill', course: 'english-fr', path: 'questions/a1.yaml', edit: ['lesson: am-is-are', 'lesson: are-you'], expect: /la notion be-present n’a pas de leçon are-you/, at: 'lesson: are-you' },
  { name: 'text to read, answered by a line that does not exist', course: 'english-fr', path: 'lessons/text-messages.yaml', edit: ['        line: 4\n', '        line: 5\n'], expect: /le texte a 4 lignes/, at: 'line: 5' },
  { name: 'text to read, with the same answer to two questions', course: 'english-fr', path: 'lessons/text-messages.yaml', edit: ['- text: "Tout de suite"', '- text: "Elle déjeune"'], expect: /déjà dans ce texte/ },
  { name: 'notice without a title', course: 'english-fr', path: 'lessons/text-messages.yaml', edit: ['    form: message\n    from: "Emma"\n', '    form: sign\n'], expect: /il manque title/ },
  { name: 'message without a sender', course: 'english-fr', path: 'lessons/text-messages.yaml', edit: ['    from: "Emma"\n', ''], expect: /il manque from/ },
  { name: 'dialogue line without translation', course: 'english-fr', path: 'lessons/at-the-cafe.yaml', edit: ['        text: Of course.\n        translation: Bien sûr.\n', '        text: Of course.\n'], expect: /il manque translation/ },
  { name: 'explanation too long for the board', course: 'chess-fr', path: 'lessons/rook-and-bishop.yaml', edit: ['Elle ne saute pas :', `${'Elle avance encore. '.repeat(4)}Elle ne saute pas :`], expect: /130 caractères au plus/ },
  { name: 'dots for a piece that waits', course: 'chess-fr', path: 'lessons/rook-and-bishop.yaml', edit: ['    moves: d5\n', '    moves: b5\n'], expect: /aucun coup possible depuis b5/ },
  { name: 'reply without prompt', course: 'english-fr', path: 'lessons/at-the-cafe.yaml', edit: ['      - prompt: Demandez si vous pouvez payer par carte.\n        options:', '      - options:'], expect: /il manque prompt/ },
  { name: 'reply with a speaker', course: 'english-fr', path: 'lessons/at-the-cafe.yaml', edit: ['      - prompt: Demandez si vous', '      - speaker: Serveuse\n        prompt: Demandez si vous'], expect: /n’a pas de speaker/, at: 'speaker: Serveuse' },
  { name: 'duplicate step', course: 'english-fr', path: 'lessons/finished-past.yaml', edit: ['id: left-last-year', 'id: saw-yesterday'], expect: /existe déjà dans la leçon/ },
  { name: 'renamed lesson', course: 'english-fr', path: 'lessons/finished-past.yaml', edit: ['id: finished-past', 'id: other'], expect: /le nom du fichier/, at: 'id: other' },
  { name: 'nobody wrote it', course: 'english-fr', path: 'lessons/finished-past.yaml', edit: ['ai: true\n', ''], expect: /il faut un auteur/ },
  { name: 'weak contrast', course: 'english-fr', path: 'course.yaml', edit: ['line: "#ffb0cf"', 'line: "#8a3a70"'], expect: /contraste trop faible sur le fond/, at: 'line:' },
  { name: 'colour without quotes', course: 'english-fr', path: 'course.yaml', edit: ['background: "#5c1a49"', 'background: #5c1a49'], expect: /couleur|coupé/ },
  { name: 'impossible position', course: 'chess-fr', path: 'lessons/back-rank.yaml', edit: ['6k1/5ppp/8/8/8/8/r4PPP/4R1K1', '6k1/5ppp/8/8/8/8/r4PPP/4R3'], expect: /position impossible/, at: 'fen: 6k1/5ppp/8/8/8/8/r4PPP/4R3' },
  { name: 'illegal solution', course: 'chess-fr', path: 'lessons/back-rank.yaml', edit: ['      - play: e3e8', '      - play: e3h8'], expect: /e3h8 est un coup impossible/, at: 'play: e3h8' },
  { name: 'illegal mistake', course: 'chess-fr', path: 'lessons/back-rank.yaml', edit: ['e3f4, e3h6]', 'e3f4, e3h7]'], expect: /e3h7 est un coup impossible/ },
  { name: 'solution listed as a mistake', course: 'chess-fr', path: 'lessons/free-piece.yaml', edit: ['moves: [d1d5]', 'moves: [d1h5]'], expect: /d1h5 est la solution/ },
  { name: 'not a mate', course: 'chess-fr', path: 'lessons/back-rank.yaml', edit: ['      - play: e3e8', '      - play: e3e5'], expect: /De5 ne force pas le mat en 2/ },
  { name: 'several mates', course: 'chess-fr', path: 'lessons/back-rank.yaml', edit: ['6k1/5ppp/8/8/8/8/r4PPP/4R1K1', '6k1/5ppp/8/8/8/3R4/r4PPP/4R1K1'], expect: /d’autres coups matent aussi : Td8#/ },
  { name: 'better move available', course: 'chess-fr', path: 'lessons/free-piece.yaml', edit: ['      - play: d1g4', '      - play: b3f7'], expect: /le moteur préfère Dxg4 à Fxf7\+/ },
  { name: 'missing reply', course: 'chess-fr', path: 'lessons/back-rank.yaml', edit: ['        reply: d8e8\n        after: La tour noire a dû quitter d8. En e8, personne ne la protège.\n', ''], expect: /il manque reply/ },
  { name: 'plan played with a poor move', course: 'chess-fr', path: 'lessons/black-traps.yaml', edit: ['      - play: d5e4\n', '      - play: a7a6\n'], expect: /a6 perd .* pions? par rapport à dxe4/, at: 'play: a7a6' },
  { name: 'plan with an impossible move', course: 'chess-fr', path: 'lessons/bishop-before-e3.yaml', edit: ['      - play: c1f4\n', '      - play: c1f4\n        also: [c1c5]\n'], expect: /c1c5 est un coup impossible/, at: 'also' },
  { name: 'plan with two right moves before the end', course: 'chess-fr', path: 'lessons/black-traps.yaml', edit: ['      - play: d6d5\n', '      - play: d6d5\n        also: [c7c5]\n'], expect: /also ne sert qu’au dernier coup/, at: 'also: [c7c5]' },
  { name: 'stage of the goal after one beyond it', course: 'chess-fr', path: 'course.yaml', edit: ['puis attaquer le centre\n    beyond: true\n', 'puis attaquer le centre\n'], expect: /une étape avec beyond vient après toutes les autres/, at: 'id: black-pirc-indian' },
  { name: 'course that replaces itself', course: 'chess-fr', path: 'course.yaml', edit: ['formerly: [chess-systems-fr]', 'formerly: [chess-fr]'], expect: /un cours ne peut pas se remplacer lui-même/, at: 'formerly' },
  { name: 'board seen from an unknown side', course: 'chess-fr', path: 'lessons/black-traps.yaml', edit: ['    view: b\n', '    view: black\n'], expect: /écrire w ou b/, at: 'view: black' },
]

for (const [id, files] of Object.entries(originals))
  test(`${id} has no error`, async () => assert.deepEqual((await checkAll(id, files, analyse)).issues, []))

for (const c of cases)
  test(c.name, async () => {
    const [from, to] = c.edit
    const files: SourceFile[] = originals[c.course].map((f) => {
      if (f.path !== c.path) return f
      assert.ok(f.source.includes(from), `the lesson no longer contains: ${from}`)
      return { ...f, source: f.source.replace(from, to) }
    })
    const { issues } = await checkAll(c.course, files, analyse)
    const found = issues.find((i) => i.level === 'error' && c.expect.test(i.message))
    assert.ok(found, `expected ${c.expect}, got ${JSON.stringify(issues, null, 1)}`)
    if (c.at) assert.equal(found.file, `${c.course}/${c.path}`)
    if (c.at) assert.ok(files.find((f) => f.path === c.path)!.source.split('\n')[found.line! - 1]!.includes(c.at), `line ${found.line}`)
  })

test('a skill needs two exercises, but it is not an error', async () => {
  const files = originals['english-fr'].map((f) => {
    if (f.path !== 'lessons/past-and-now.yaml') return f
    return { ...f, source: f.source.slice(0, f.source.indexOf('  - id: first-time')) }
  })
    .map((f) => (f.path === 'course.yaml' ? { ...f, source: f.source.replace('[past-and-now, still-true]', '[past-and-now]') } : f))
    /* The questions of an assessment point at this lesson: they are not the subject here. */
    .filter((f) => f.path !== 'lessons/still-true.yaml' && !f.path.startsWith('questions/'))
  const { issues } = await checkAll('english-fr', files, analyse)
  assert.deepEqual(issues.map((i) => [i.level, i.line]), [['warning', originals['english-fr'][0]!.source.split('\n').findIndex((l) => l.includes('id: present-perfect')) + 1]])
})

test('words that YAML usually changes stay words', async () => {
  const files = originals['english-fr'].map((f) => ({ ...f, source: f.source.replace('- text: saw\n', '- text: no\n') }))
  const { lessons, issues } = await checkAll('english-fr', files, analyse)
  assert.deepEqual(issues, [])
  const step = lessons.find((l) => l.lesson.id === 'finished-past')!.lesson.steps[1]!
  assert.ok(step.type === 'gap-choice' && step.options[0]!.text === 'no')
})
