import test from 'node:test'
import assert from 'node:assert/strict'
import { createDirectory } from '../src/index.mjs'

const owner = { id: 'editor', name: 'Kai', kind: 'human', role: 'exhibit-editor',
  responsibility: 'Review suggestions', limit: 'No publishing', capacity: 32, committed: 25 }
const writer = { id: 'draft-bot', name: 'Scout', kind: 'agent', role: 'writer', managerId: owner.id }
const checker = { id: 'proof-bot', name: 'Check', kind: 'agent', role: 'checker', managerId: owner.id }
const directory = members => createDirectory({ id: 'museum-studio', members })
const ids = members => members.map(m => m.id)

test('out-of-order inputs retain stable identity and direct reports in input order', () => {
  const d = directory([checker, owner, writer])
  assert.equal(d.id, 'museum-studio')
  assert.deepEqual(ids(d.members), [checker.id, owner.id, writer.id])
  assert.deepEqual(ids(d.roots), [owner.id])
  assert.equal(d.get(owner.id).managerId, null)
  assert.deepEqual(ids(d.reports(owner.id)), [checker.id, writer.id])
  assert.deepEqual(d.reports(writer.id), [])
  for (const agent of [writer, checker]) assert.equal(d.escalate(agent.id), d.get(owner.id))
  assert.equal(d.escalate(owner.id), null)
})

test('human escalation skips agent supervisors and stops at the closest human', () => {
  const lead = { ...owner, id: 'lead' }
  const subagent = { ...writer, id: 'junior', managerId: writer.id }
  const d = directory([lead, { ...owner, managerId: lead.id }, writer, subagent])
  assert.deepEqual(ids(d.ancestors(subagent.id)), [writer.id, owner.id, lead.id])
  assert.equal(d.escalate(subagent.id).id, owner.id)
  assert.equal(d.escalate(owner.id).id, lead.id)
  assert.deepEqual(d.ancestors(lead.id), [])
})

test('empty and multiple-root directories support shared names and roles without mixing reports', () => {
  assert.deepEqual(directory([]).roots, [])
  const second = { ...owner, id: '__proto__', managerId: null }
  const d = directory([owner, second, writer])
  assert.deepEqual(ids(d.roots), [owner.id, second.id])
  assert.deepEqual(d.reports(second.id), [])
  assert.equal(d.escalate(writer.id).id, owner.id)
})

test('closed field list drops host secrets, permissions and runtime metadata', () => {
  const row = { ...owner, grants: ['write'], token: 'example', run: 42 }
  const d = directory([row, writer])
  row.id = 'changed'
  assert.deepEqual(d.get(owner.id), { ...owner, managerId: null })
  assert.throws(() => { d.get(owner.id).role = 'supervisor' }, TypeError)
  for (const part of [d, d.roots, d.members, d.reports(owner.id), d.ancestors(writer.id)]) {
    assert.ok(Object.isFrozen(part))
  }
})

test('reject duplicate or malformed identities, empty labels and unknown kinds', () => {
  assert.throws(() => directory([owner, owner]), /unique/)
  assert.throws(() => createDirectory({id:' ', members:[]}), /directory id/)
  assert.throws(() => directory({}), /array/)
  for (const patch of [{id: ' '}, {id:' bad'}, {id:0}, {name:''}, {role:' '}, {kind:'bot'},
    {managerId: ''}, {limit: []}, {responsibility:42}]) {
    assert.throws(() => directory([{...owner, ...patch}]), TypeError)
  }
})

test('reject dangling managers, agent roots, self-reports and disconnected cycles', () => {
  assert.throws(() => directory([writer]), /Unknown manager/)
  assert.throws(() => directory([{ ...writer, managerId: null }]), /human escalation/)
  assert.throws(() => directory([{ ...owner, managerId: owner.id }]), /cycle/)
  assert.throws(() => directory([owner, {...writer, managerId:checker.id},
    {...checker, managerId:writer.id}]), /cycle/)
})

test('all lookups reject unknown identities', () => {
  const d = directory([owner])
  for (const lookup of [d.get, d.reports, d.ancestors, d.escalate, d.preview]) {
    assert.throws(() => lookup('missing'), /Unknown member/)
  }
})

test('fractional previews reveal conflicts without changing staffing or assigning agent hours', () => {
  const d = directory([owner, writer, { id:'new', name:'Al', kind:'human', role:'trainee' }])
  assert.deepEqual(d.preview(owner.id, 7.5), { id:owner.id, before:7, after:-0.5, overbooked:true })
  assert.equal(d.preview(owner.id, 7).overbooked, false)
  assert.equal(d.get(owner.id).committed, 25)
  for (const id of [writer.id, 'new']) assert.throws(() => d.preview(id, 0), /No staffing/)
  assert.throws(() => directory([owner, {...writer, capacity:0, committed:0}]), /human/)
  for (const hours of [undefined, null, -1, 169, Infinity, NaN, '8']) {
    assert.throws(() => directory([{...owner, capacity:hours}]), RangeError)
    assert.throws(() => directory([{...owner, committed:hours}]), RangeError)
    assert.throws(() => d.preview(owner.id, hours), RangeError)
  }
})

test('deep chains validate and escalate without recursion', () => {
  const chain = Array.from({length:12000}, (_,i) => ({
    ...writer, id:String(i), managerId:i === 0 ? owner.id : String(i-1)
  }))
  const d = directory([...chain, owner])
  assert.equal(d.ancestors('11999').length, chain.length)
  assert.equal(d.escalate('11999').id, owner.id)
})
