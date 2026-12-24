import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createDirectory} from 'orgchartkit'
import {mountChart} from 'orgchartkit/chart'

test('public exports load without browser globals, framework or host adapter',()=>{
  assert.equal(typeof mountChart,'function')
  assert.equal(createDirectory({id:'empty',members:[]}).members.length,0)
  assert.equal(typeof document,'undefined')
  const core=readFileSync(new URL('../src/index.mjs',import.meta.url),'utf8')
  assert.doesNotMatch(core,/\b(import|require[(]|fetch|document|window|process)\b/)
})
