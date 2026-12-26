import type { StepOf } from '@opentrame/schema'
import { Chess } from 'chess.js'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { judge, position } from './line.ts'
import { punishment } from './punishment.ts'

const step: StepOf<'chess-line'> = {
  id: 's', type: 'chess-line', prompt: 'p', goal: 'mate', hints: [], success: 's',
  fen: '3r2k1/ppq2ppp/8/3n4/2p5/2P1QN2/PP3PPP/4R1K1 w - - 0 1',
  moves: [
    { play: 'e3e8', also: [], mistakes: [{ moves: ['e3e5'], feedback: 'échange' }], fallback: 'secours 1', reply: 'd8e8', after: 'partie' },
    { play: 'e1e8', also: [], mistakes: [], fallback: 'secours 2' },
  ],
}

test('the solution, then the reply, then the end', () => {
  assert.deepEqual(judge(step, 0, [], { from: 'e3', to: 'e8' }), { kind: 'right', move: 'e3e8', reply: 'd8e8', after: 'partie', finished: false })
  const end = judge(step, 1, ['e3e8', 'd8e8'], { from: 'e1', to: 'e8' })
  assert.ok(end.kind === 'right' && end.finished && end.reply === null)
  assert.equal(position(step.fen, ['e3e8', 'd8e8', 'e1e8']).notation, '1. De8+ Txe8 2. Txe8#')
})
test('each move has its own explanations', () => {
  const text = (i: number, played: string[], from: string, to: string) => {
    const o = judge(step, i, played, { from, to } as Parameters<typeof judge>[3])
    return o.kind === 'wrong' && o.feedback
  }
  assert.equal(text(0, [], 'e3', 'e5'), 'échange')
  assert.equal(text(0, [], 'h2', 'h3'), 'secours 1')
  assert.equal(text(1, ['e3e8', 'd8e8'], 'h2', 'h3'), 'secours 2')
})
test('the reply drawn is a mate or a clear gain, otherwise nothing', () => {
  const after = (fen: string, move: string) => {
    const game = new Chess(fen)
    game.move(move)
    return punishment(game)
  }
  assert.deepEqual(after(step.fen, 'h2h3'), { from: 'd5', to: 'e3' })
  assert.deepEqual(after(step.fen, 'e3e6'), { from: 'f7', to: 'e6' })
  /* An exchange of queens wins nothing. */
  assert.equal(after(step.fen, 'e3e5'), null)
  assert.deepEqual(after('6k1/5ppp/8/8/8/8/r4PPP/4R1K1 w - - 0 1', 'e1a1'), { from: 'a2', to: 'a1' })
})
test('a pawn becomes a queen unless the solution says otherwise', () => {
  const promo = (play: string): StepOf<'chess-line'> => ({ ...step, fen: '7k/P7/8/8/8/8/8/K7 w - - 0 1', moves: [{ play, also: [], mistakes: [], fallback: '' }] })
  assert.equal(judge(promo('a7a8q'), 0, [], { from: 'a7', to: 'a8' }).move, 'a7a8q')
  assert.equal(judge(promo('a7a8r'), 0, [], { from: 'a7', to: 'a8' }).move, 'a7a8r')
})
