import test from 'node:test'
import assert from 'node:assert/strict'
import { previewAssignment } from '../src/index.mjs'

const team = [
  { id: 'design', capacity: 32, committed: 20 },
  { id: 'research', capacity: 30, committed: 30 }
]

test('previews a two-day assignment without changing existing plans', () => {
  assert.deepEqual(previewAssignment(team, 'design', 16), [
    { id: 'design', before: 12, after: -4, overbooked: true },
    { id: 'research', before: 0, after: 0, overbooked: false }
  ])
  assert.equal(team[0].committed, 20)
})

test('rejects unknown people, duplicate ids and negative hours', () => {
  assert.throws(() => previewAssignment(team, 'other', 1), /Unknown/)
  assert.throws(() => previewAssignment([...team, team[0]], 'design', 1), /unique/)
  assert.throws(() => previewAssignment(team, 'design', -1), RangeError)
})
