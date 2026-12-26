import type { Problem, StepOf } from '@opentrame/schema'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { judge, problemStep, squaresOf, successFact } from './index.ts'

const problem = (skill: string, fen: string, moves: string, goal: Problem['goal'] = 'material'): Problem => ({ id: 'p', skill, fen, moves: moves.split(' '), goal, difficulty: 500 })
const wrong = (p: Problem, from: string, to: string) => {
  const o = judge(problemStep(p), 0, [], { from, to } as Parameters<typeof judge>[3])
  return o.kind === 'wrong' ? o.feedback : o.kind
}
const FORK = problem('forks', '2r3k1/p4p1p/1bN1p3/7p/P6P/4P1P1/1P3PK1/R1Br4 w - - 1 24', 'c6e7 g8f8 e7c8')
const HANGING = problem('hanging-pieces', '6k1/1b3pp1/4p2p/3n4/1R6/6B1/5PPP/6K1 w - - 0 1', 'b4b7')

test('a sentence for each idea', () => {
  assert.equal(successFact(FORK), 'Votre cavalier attaquait en même temps la tour en c8 et le roi. Vous prenez une tour sans rien donner.')
  assert.equal(successFact(HANGING), 'Personne ne protégeait le fou en b7. Vous prenez un fou sans rien donner.')
  assert.match(successFact(problem('remove-defender', '4rrk1/1p1n1ppp/p3b3/2p5/3N4/1PP2N1P/P4KP1/R2R4 w - - 0 21', 'd4e6 e8e6 d1d7'))!, /^Le fou en e6 protégeait le cavalier en d7\./)
  assert.match(successFact(problem('back-rank-mate', '6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1', 'a1a8', 'mate'))!, /enfermé derrière ses propres pièces/)
})
test('no sentence when the rules do not prove the idea', () => {
  assert.equal(successFact({ ...HANGING, skill: 'forks' }), null)
  assert.equal(successFact({ ...HANGING, moves: ['b4d4'] }), null)
  /* The rook would be taken back: it is not free, and it wins nothing. */
  assert.equal(successFact(problem('hanging-pieces', '6k1/5pp1/2p4p/3n4/8/8/5PPP/3R2K1 w - - 0 1', 'd1d5')), null)
})
test('a wrong move says what really happens', () => {
  assert.equal(wrong(HANGING, 'g1', 'h1'), 'Les Noirs peuvent prendre votre tour en b4.')
  assert.equal(wrong(HANGING, 'b4', 'd4'), 'Un autre coup gagnait du matériel.')
  const mate = problem('basic-mates', 'k7/8/1K6/8/8/8/8/6Q1 w - - 0 1', 'g1g8', 'mate')
  assert.match(wrong(mate, 'g1', 'g3'), /^C’est pat/)
  assert.equal(wrong(mate, 'g1', 'a1'), 'Il y a échec, mais le roi peut aller en b8.')
  assert.equal(wrong(mate, 'g1', 'f1'), 'Le roi n’est pas en échec : ce n’est donc pas un mat.')
})
test('several moves can apply a rule', () => {
  const step = { id: 's', type: 'chess-line', prompt: '', fen: '4k3/8/8/8/8/8/R7/4K3 w - - 0 1', goal: 'check', hints: [], success: '', moves: [{ play: 'a2a8', also: ['a2e2'], mistakes: [], fallback: 'non' }] } as StepOf<'chess-line'>
  const play = (to: string) => judge(step, 0, [], { from: 'a2', to } as Parameters<typeof judge>[3]).kind
  assert.deepEqual([play('a8'), play('e2'), play('b2')], ['right', 'right', 'wrong'])
})
test('squares come from the rules', () => {
  const ask = (more: object) => squaresOf({ id: 's', type: 'chess-squares', prompt: '', hint: '', success: '', ...more } as StepOf<'chess-squares'>).join(' ')
  assert.equal(ask({ fen: '4k3/8/8/8/8/3r4/8/4K3 w - - 0 1', ask: 'reach', square: 'e1' }), 'e2 f2 f1')
  assert.equal(ask({ fen: '4k3/8/8/8/3N4/2P5/6B1/3RK3 w - - 0 1', ask: 'defenders', square: 'd4' }), 'c3 d1')
  assert.equal(ask({ fen: 'r2r2k1/8/8/8/N7/3B4/2P5/6K1 w - - 0 1', ask: 'hanging', side: 'w' }), 'a4')
})
