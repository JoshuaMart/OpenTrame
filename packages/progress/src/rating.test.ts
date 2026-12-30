import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addRating, mergeBackup, ratingHistory, ratingOnLine, readBackup, writeBackup, type Profile, type Rating } from './index.ts'

let n = 0
const rating = (value: number, day: string, more: Partial<Rating> = {}): Rating => ({ id: `r${n++}`, courseId: 'c', value, site: 'chess.com', speed: 'rapid', at: `${day}T10:00:00.000+01:00`, ...more })
const profile = (ratings: Rating[]): Profile => ({ followed: [], active: null, starts: {}, ratings, focus: {}, chapter: {}, sounds: true, updates: true, coachOffered: false })

test('only the site and speed of the last rating are compared', () => {
  const all = [rating(700, '2026-12-01'), rating(1200, '2026-12-02', { site: 'lichess' }), rating(650, '2026-12-03', { speed: 'blitz' }), rating(740, '2026-12-04'), rating(900, '2026-12-05', { courseId: 'd' })]
  assert.deepEqual(ratingHistory(all, 'c').map((r) => r.value), [700, 740])
  assert.deepEqual(ratingHistory(all, 'none'), [])
})
test('the same day and source is a correction, another source is not', () => {
  const first = [rating(84, '2026-12-01')]
  assert.deepEqual(addRating(first, rating(842, '2026-12-01')).map((r) => r.value), [842])
  assert.equal(addRating(first, rating(842, '2026-12-01', { site: 'lichess' })).length, 2)
  assert.equal(addRating(first, rating(842, '2026-12-02')).length, 2)
})
test('the line stays between the start and the target', () => {
  const range = { start: 500, target: 800 }
  assert.deepEqual([400, 500, 650, 800, 1100].map((v) => ratingOnLine(v, range)), [0, 0, 150, 300, 300])
})
test('ratings are part of the backup, and an older file without them can be read', () => {
  const file = readBackup(writeBackup([], profile([rating(842, '2026-12-01')])))!
  assert.equal(file.profile.ratings[0]!.value, 842)
  assert.equal(mergeBackup({ attempts: [], profile: file.profile }, file).profile.ratings.length, 1)
  assert.equal(mergeBackup({ attempts: [], profile: profile([]) }, file).profile.ratings.length, 1)
  assert.deepEqual(readBackup('{"format":"opentrame-progress","version":1,"attempts":[],"profile":{"followed":[],"active":null,"starts":{}}}')!.profile.ratings, [])
  assert.equal(readBackup(writeBackup([], profile([rating(9000, '2026-12-01')]))), null)
})
