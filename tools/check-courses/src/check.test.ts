import { checkCourse, type SourceFile } from '@libreanglais/schema'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { test } from 'node:test'
import { readCourse } from './read.ts'

/* Each test breaks one thing in a real course, and expects exactly that error, at the right line. */
const COURSE = 'english-fr'
const originals = await readCourse(join(import.meta.dirname, '../../../content/courses', COURSE))

type Edit = [from: string, to: string]
interface Case {
  name: string
  path: string
  edit: Edit
  expect: RegExp
  /** Text of the line that must be reported. */
  at?: string
}

const cases: Case[] = [
  { name: 'unknown key', path: 'lessons/finished-past.yaml', edit: ['    translation: J’ai vu Paul hier.\n    options', '    translaton: J’ai vu Paul hier.\n    options'], expect: /clé inconnue/, at: 'translaton' },
  { name: 'missing key', path: 'lessons/finished-past.yaml', edit: ['title: Un moment terminé\n', ''], expect: /cette clé est obligatoire/ },
  { name: 'two correct options', path: 'lessons/finished-past.yaml', edit: ['      - text: have seen\n', '      - text: have seen\n        correct: true\n'], expect: /une seule option correcte, il y en a 2/ },
  { name: 'missing feedback', path: 'lessons/finished-past.yaml', edit: ['        feedback: >-\n          See est au présent. Hier, c’est passé : saw.\n', ''], expect: /obligatoire/, at: 'text: see' },
  { name: 'timeline without tense', path: 'lessons/still-true.yaml', edit: ['        tense: present\n', ''], expect: /a besoin de tense/, at: 'text: live' },
  { name: 'colon without quotes', path: 'lessons/still-true.yaml', edit: ['context: "On vous demande où vous habitez. Vous répondez :"', 'context: On vous demande où vous habitez. Vous répondez :'], expect: /deux-points/, at: 'Vous répondez :' },
  { name: 'text cut by #', path: 'lessons/still-true.yaml', edit: ['Vous y habitez encore.', 'Exercice #1.'], expect: /coupé au signe #/, at: 'Exercice #1' },
  { name: 'lesson file missing', path: 'course.yaml', edit: ['[past-and-now, still-true]', '[past-and-now, still-tru]'], expect: /lessons\/still-tru\.yaml n’existe pas/, at: 'still-tru' },
  { name: 'lesson in two skills', path: 'course.yaml', edit: ['[since-or-for, how-long-ago]', '[since-or-for, how-long-ago, still-true]'], expect: /still-true est déjà dans une notion/, at: 'how-long-ago, still-true' },
  { name: 'lesson without skill', path: 'course.yaml', edit: ['[past-and-now, still-true]', '[past-and-now]'], expect: /aucune notion/ },
  { name: 'practice already in a skill', path: 'course.yaml', edit: ['practice: [more-there-is]', 'practice: [more-there-is, am-is-are]'], expect: /am-is-are est déjà dans une notion/, at: 'more-there-is, am-is' },
  { name: 'practice that is not an exercise', path: 'course.yaml', edit: ['lessons: [past-and-now, still-true]\n    practice: [more-present-perfect]', 'lessons: [past-and-now]\n    practice: [more-present-perfect, still-true]'], expect: /une leçon de practice n’a que des exercices notés/ },
  { name: 'unknown theme', path: 'course.yaml', edit: ['title: C’était comme ça, avant\n    theme: past', 'title: C’était comme ça, avant\n    theme: passt'], expect: /le thème passt n’existe pas/, at: 'theme: passt' },
  { name: 'unknown group of themes', path: 'course.yaml', edit: ['title: Passif\n    group: grammar', 'title: Passif\n    group: grammer'], expect: /le groupe grammer n’existe pas/, at: 'group: grammer' },
  { name: 'group without a theme', path: 'course.yaml', edit: ['    title: Grammaire\n', '    title: Grammaire\n  - id: empty\n    title: Vide\n'], expect: /aucun thème dans ce groupe/ },
  { name: 'unknown requirement', path: 'course.yaml', edit: ['requires: [used-to, to-or-ing]', 'requires: [use-to, to-or-ing]'], expect: /use-to n’existe pas/, at: '[use-to' },
  { name: 'requirement placed later', path: 'course.yaml', edit: ['requires: [going-to, will]', 'requires: [going-to, wish]'], expect: /wish doit être placée avant/, at: '[going-to, wish]' },
  { name: 'requirement of a higher level', path: 'course.yaml', edit: ['title: Prétérit et participe des verbes irréguliers courants\n    theme: past\n    level: A2', 'title: Prétérit et participe des verbes irréguliers courants\n    theme: past\n    level: A1'], expect: /past-simple est d’un niveau plus élevé/ },
  { name: 'unknown level', path: 'course.yaml', edit: ['level: A2', 'level: C3'], expect: /écrire A1, A2, B1 ou B2/, at: 'level: C3' },
  { name: 'dialogue with two right replies', path: 'lessons/at-the-cafe.yaml', edit: ['          - text: Take away, please.\n', '          - text: Take away, please.\n            correct: true\n'], expect: /une seule option correcte, il y en a 2/ },
  { name: 'two words with the same meaning', path: 'lessons/home-words.yaml', edit: ['        translation: la porte\n', '        translation: la fenêtre\n'], expect: /cette réponse est déjà dans la liste/ },
  { name: 'price in figures, to be heard', path: 'lessons/next-table.yaml', edit: ['text: That’s eight twenty, please.', 'text: That’s £8.20, please.'], expect: /en lettres/, at: '£8.20' },
  { name: 'something to hear with two right answers', path: 'lessons/station-announcements.yaml', edit: ['      - text: Quai 5\n', '      - text: Quai 5\n        correct: true\n'], expect: /une seule option correcte, il y en a 2/ },
  { name: 'something to hear with twice the same answer', path: 'lessons/station-announcements.yaml', edit: ['text: Quai 5\n', 'text: Quai 10\n'], expect: /cette option existe déjà/ },
  { name: 'words to compare, one without its meaning', path: 'lessons/breathe-the-h.yaml', edit: ['        translation: "l’air"\n', ''], expect: /pour toutes les options, ou pour aucune/ },
  { name: 'words to compare, another one is heard', path: 'lessons/breathe-the-h.yaml', edit: ['    text: "hair"\n', '    text: "air"\n'], expect: /text est celui de la bonne option/, at: 'text: "air"' },
  { name: 'assessment question already in a lesson', path: 'questions/a1.yaml', edit: ['before: "Our flat is"\n      after: "the first floor."', 'before: "Our room is"\n      after: "the second floor."'], expect: /déjà dans la leçon in-on-at-place/ },
  { name: 'assessment without enough questions for two tries', path: 'questions/a1.yaml', edit: ['ask: 12', 'ask: 13'], expect: /il faut 26 questions pour deux essais différents/ },
  { name: 'assessment on a word that is not taught', path: 'questions/a1.yaml', edit: ['word: "cleaner"', 'word: "clean"'], expect: /ce mot n’est pas dans la leçon what-they-do/, at: 'word: "clean"' },
  { name: 'assessment leading to the lesson of another skill', path: 'questions/a1.yaml', edit: ['lesson: am-is-are', 'lesson: are-you'], expect: /la notion be-present n’a pas de leçon are-you/, at: 'lesson: are-you' },
  { name: 'text to read, answered by a line that does not exist', path: 'lessons/text-messages.yaml', edit: ['        line: 4\n', '        line: 5\n'], expect: /le texte a 4 lignes/, at: 'line: 5' },
  { name: 'text to read, with the same answer to two questions', path: 'lessons/text-messages.yaml', edit: ['- text: "Tout de suite"', '- text: "Elle déjeune"'], expect: /déjà dans ce texte/ },
  { name: 'notice without a title', path: 'lessons/text-messages.yaml', edit: ['    form: message\n    from: "Emma"\n', '    form: sign\n'], expect: /il manque title/ },
  { name: 'message without a sender', path: 'lessons/text-messages.yaml', edit: ['    from: "Emma"\n', ''], expect: /il manque from/ },
  { name: 'dialogue line without translation', path: 'lessons/at-the-cafe.yaml', edit: ['        text: Of course.\n        translation: Bien sûr.\n', '        text: Of course.\n'], expect: /il manque translation/ },
  { name: 'reply without prompt', path: 'lessons/at-the-cafe.yaml', edit: ['      - prompt: Demandez si vous pouvez payer par carte.\n        options:', '      - options:'], expect: /il manque prompt/ },
  { name: 'reply with a speaker', path: 'lessons/at-the-cafe.yaml', edit: ['      - prompt: Demandez si vous', '      - speaker: Serveuse\n        prompt: Demandez si vous'], expect: /n’a pas de speaker/, at: 'speaker: Serveuse' },
  { name: 'duplicate step', path: 'lessons/finished-past.yaml', edit: ['id: left-last-year', 'id: saw-yesterday'], expect: /existe déjà dans la leçon/ },
  { name: 'renamed lesson', path: 'lessons/finished-past.yaml', edit: ['id: finished-past', 'id: other'], expect: /le nom du fichier/, at: 'id: other' },
  { name: 'nobody wrote it', path: 'lessons/finished-past.yaml', edit: ['ai: true\n', ''], expect: /il faut un auteur/ },
  { name: 'weak contrast', path: 'course.yaml', edit: ['line: "#ffb0cf"', 'line: "#8a3a70"'], expect: /contraste trop faible sur le fond/, at: 'line:' },
  { name: 'colour without quotes', path: 'course.yaml', edit: ['background: "#5c1a49"', 'background: #5c1a49'], expect: /couleur|coupé/ },
]

test(`${COURSE} has no error`, () => assert.deepEqual(checkCourse(COURSE, originals).issues, []))

for (const c of cases)
  test(c.name, () => {
    const [from, to] = c.edit
    const files: SourceFile[] = originals.map((f) => {
      if (f.path !== c.path) return f
      assert.ok(f.source.includes(from), `the lesson no longer contains: ${from}`)
      return { ...f, source: f.source.replace(from, to) }
    })
    const { issues } = checkCourse(COURSE, files)
    const found = issues.find((i) => i.level === 'error' && c.expect.test(i.message))
    assert.ok(found, `expected ${c.expect}, got ${JSON.stringify(issues, null, 1)}`)
    if (c.at) assert.equal(found.file, `${COURSE}/${c.path}`)
    if (c.at) assert.ok(files.find((f) => f.path === c.path)!.source.split('\n')[found.line! - 1]!.includes(c.at), `line ${found.line}`)
  })

test('a skill needs two exercises, but it is not an error', () => {
  const files = originals.map((f) => {
    if (f.path !== 'lessons/past-and-now.yaml') return f
    return { ...f, source: f.source.slice(0, f.source.indexOf('  - id: first-time')) }
  })
    .map((f) => (f.path === 'course.yaml' ? { ...f, source: f.source.replace('[past-and-now, still-true]', '[past-and-now]') } : f))
    /* The questions of an assessment point at this lesson: they are not the subject here. */
    .filter((f) => f.path !== 'lessons/still-true.yaml' && !f.path.startsWith('questions/'))
  const { issues } = checkCourse(COURSE, files)
  assert.deepEqual(issues.map((i) => [i.level, i.line]), [['warning', originals[0]!.source.split('\n').findIndex((l) => l.includes('id: present-perfect')) + 1]])
})

test('words that YAML usually changes stay words', () => {
  const files = originals.map((f) => ({ ...f, source: f.source.replace('- text: saw\n', '- text: no\n') }))
  const { lessons, issues } = checkCourse(COURSE, files)
  assert.deepEqual(issues, [])
  const step = lessons.find((l) => l.lesson.id === 'finished-past')!.lesson.steps[1]!
  assert.ok(step.type === 'gap-choice' && step.options[0]!.text === 'no')
})
