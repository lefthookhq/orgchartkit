import {sample} from './sample.mjs'
import {createDirectory} from '../src/index.mjs'
import {mountChart} from '../ui/chart.mjs'
const byId = id => document.getElementById(id)
let cleanup
function show(data) {
  if (!Array.isArray(data?.members) || !data.members.length || data.members.length > 200)
    throw Error('Choose a team with 1 to 200 members.')
  const directory = createDirectory(data)
  const next = document.createElement('div')
  const dispose = mountChart(next, directory.members)
  cleanup?.()
  byId('chart').replaceChildren(next)
  cleanup = dispose
  byId('title').textContent = data === sample ? 'Museum studio' : directory.id
  byId('source').textContent = data === sample ? 'Synthetic team · Select a member to explore their responsibilities.' : 'Local file · Read-only preview'
  byId('reset').hidden = data === sample
  byId('issue').hidden = true
}
byId('reset').onclick = () => show(sample)
byId('load').onclick = () => byId('file').click()
byId('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  try {
    if (file.size > 500000) throw Error('Choose a JSON file under 500 KB.')
    show(JSON.parse(await file.text()))
  } catch(error) {
    byId('issue').textContent = 'Could not load team. ' + error.message
    byId('issue').hidden = false
  }
}
byId('download').onclick = () => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(sample,null,2)],{type:'application/json'}))
  a.download = 'museum-studio.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href),1000)
}
show(sample)
