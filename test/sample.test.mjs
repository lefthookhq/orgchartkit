import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sample} from '../example/sample.mjs'
import {createDirectory} from '../src/index.mjs'

test('the portable example survives JSON round trip with independent duties', () => {
  const team = createDirectory(JSON.parse(JSON.stringify(sample)))
  assert.equal(team.id, 'museum-studio')
  assert.equal(team.get('draft-bot').role, 'writer')
  assert.equal(team.get('proof-bot').role, 'checker')
  assert.equal(team.get('editor').role, 'exhibit-editor')
  for (const member of team.members.filter(m=>m.kind==='agent'))
    assert.equal(team.escalate(member.id).id,'editor')
  assert.equal(team.preview('editor',8).after,-2)
  assert.equal(team.get('editor').committed,26)
})
