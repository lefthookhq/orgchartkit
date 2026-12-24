import { createDirectory } from '../src/index.mjs'

/** Mount one read-only directory. The host provides authorized records and imports chart.css. */
export function mountChart(container, members) {
  const doc = container.ownerDocument
  const el = (tag, cls, text) => {
    const node = doc.createElement(tag)
    if (cls) node.className = 'ock-' + cls
    if (text != null) node.textContent = text
    return node
  }
  const paths = {
    chart:'M8 3H16V9H8ZM12 9V13M5 17V13H19V17M2 17H8V22H2ZM16 17H22V22H16Z',
    list:'M4 6H5M9 6H20M4 12H5M9 12H20M4 18H5M9 18H20',
    search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
    bot:'M12 3V7M5 7H19Q21 7 21 9V18Q21 20 19 20H5Q3 20 3 18V9Q3 7 5 7ZM9 12V15M15 12V15',
  }
  function icon(name) {
    const svg = doc.createElementNS('http://www.w3.org/2000/svg','svg')
    const path = doc.createElementNS(svg.namespaceURI,'path')
    svg.setAttribute('aria-hidden','true')
    svg.setAttribute('viewBox','0 0 24 24')
    path.setAttribute('d',paths[name])
    svg.append(path)
    return svg
  }
  const button = (cls, label, action) => {
    const b = el('button',cls,label)
    b.type = 'button'
    b.addEventListener('click',action)
    return b
  }
  const root = el('section','root')
  root.setAttribute('aria-label','Team directory')
  if (!members.length) {
    root.append(el('p','empty','No team members to display.'))
    container.replaceChildren(root)
    return () => root.remove()
  }
  // Keep text and reporting links stable for the lifetime of this mount.
  const directory = createDirectory({id:'orgchart',members})
  const rows = directory.members
  const byId = new Map(rows.map(m => [m.id,m]))
  const children = id => id == null ? directory.roots : directory.reports(id)
  const label = m => m.role.replace(/[-_]+/g,' ').replace(/^./,s => s.toUpperCase())
  const hours = n => Number(n.toFixed(2)) + ' h'
  let selected = children(null)[0]
  let list = false

  const toolbar = el('div','toolbar')
  const searchBox = el('label','search')
  const search = el('input')
  search.type = 'search'
  search.placeholder = 'Search names or roles'
  search.setAttribute('aria-label',search.placeholder)
  searchBox.append(icon('search'),search)
  const count = el('span','count')
  count.setAttribute('role','status')
  const modes = el('div','modes')
  const chartBtn = button('mode','Chart',() => { list = false; render() })
  const listBtn = button('mode','List',() => { list = true; render() })
  chartBtn.prepend(icon('chart'))
  listBtn.prepend(icon('list'))
  modes.append(chartBtn,listBtn)
  toolbar.append(searchBox,count,modes)
  const panel = el('div','panel')
  const canvas = el('div','canvas')
  const profile = el('section','profile')
  profile.setAttribute('aria-label','Selected member')
  profile.tabIndex = -1
  panel.append(canvas,profile)
  root.append(toolbar,panel)

  function avatar(m) {
    const a = el('span','avatar')
    a.setAttribute('aria-hidden','true')
    if (m.kind === 'agent') a.append(icon('bot'))
    else a.textContent = m.name.trim().split(/\s+/).slice(0,2).map(s => [...s][0]).join('').toUpperCase()
    return a
  }
  function identity(m) {
    const text = el('span','identity')
    text.append(el('strong','name',m.name),el('span','role',label(m)))
    return text
  }
  function preview(m) {
    const block = el('div','preview')
    const input = el('input','hours')
    input.type = 'number'
    input.min = '0'
    input.max = '168'
    input.step = 'any'
    input.value = '0'
    const field = el('label','field','Add hours')
    field.append(input)
    const bar = el('meter','meter')
    bar.min = 0
    bar.max = Math.max(1,m.capacity)
    bar.setAttribute('aria-label','Projected committed hours')
    const summary = el('output','result')
    function update() {
      const amount = input.valueAsNumber
      if (!Number.isFinite(amount) || !input.validity.valid) {
        summary.textContent = 'Enter 0 to 168 hours.'
        summary.dataset.over = 'true'
        bar.hidden = true
        return
      }
      const {before,after,overbooked} = directory.preview(m.id,amount)
      bar.hidden = false
      bar.value = Math.min(m.capacity,m.committed + amount)
      summary.dataset.over = String(overbooked)
      summary.textContent = hours(before) + ' free → ' + (overbooked ? hours(-after) + ' over capacity' : hours(after) + ' free')
    }
    input.addEventListener('input',update)
    block.append(el('h4','heading','Weekly capacity'),el('p','copy',hours(m.committed) + ' committed of ' + hours(m.capacity)),bar,field,summary,el('small','note','Preview only. Changes are local.'))
    update()
    return block
  }
  function showProfile(m) {
    const header = el('div','head')
    header.dataset.kind = m.kind
    header.append(avatar(m),identity(m))
    const badge = el('span','badge',m.kind === 'agent' ? 'AI agent' : 'Human')
    badge.dataset.kind = m.kind
    profile.replaceChildren(header,badge)
    const parent = byId.get(m.managerId)
    if (parent) profile.append(el('h4','heading','Reports to'),button('link',parent.name,() => {
      search.value = ''
      selected = parent
      render()
      profile.focus({preventScroll:true})
    }))
    for (const [key,title] of [['responsibility','Responsibility'],['limit','Authority limits']]) {
      if (m[key]) profile.append(el('h4','heading',title),el('p','copy',m[key]))
    }
    if (Number.isFinite(m.capacity) && Number.isFinite(m.committed)) profile.append(preview(m))
  }
  function card(m) {
    const b = button('card',null,() => {
      selected = m
      for (const other of canvas.querySelectorAll('.ock-card')) other.setAttribute('aria-pressed',String(other === b))
      showProfile(m)
      if (profile.getBoundingClientRect().top >= doc.documentElement.clientHeight - 80) {
        profile.focus({preventScroll:true})
        profile.scrollIntoView({block:'start'})
      }
    })
    b.dataset.kind = m.kind
    b.setAttribute('aria-pressed',String(selected === m))
    const type = m.kind === 'agent' ? 'AI agent' : 'Human'
    const manager = byId.get(m.managerId)
    b.setAttribute('aria-label',[m.name,label(m),type,manager && 'Reports to ' + manager.name].filter(Boolean).join(', '))
    b.append(avatar(m),identity(m))
    if (!list && m.kind === 'agent') b.querySelector('.ock-role').textContent = 'AI agent · ' + label(m)
    if (list) b.append(el('span','manager',manager ? 'Reports to ' + manager.name : 'No manager listed'))
    return b
  }
  function render() {
    const query = search.value.trim().toLowerCase()
    const hits = rows.filter(m => [m.name,m.role,label(m),m.kind].some(value => value.toLowerCase().includes(query)))
    const visible = new Set(hits)
    for (const match of hits) {
      let p = byId.get(match.managerId)
      while (p && !visible.has(p)) { visible.add(p); p = byId.get(p.managerId) }
    }
    count.textContent = query ? hits.length + ' of ' + rows.length + ' matched' : rows.length + (rows.length === 1 ? ' member' : ' members')
    listBtn.setAttribute('aria-pressed',String(list))
    chartBtn.setAttribute('aria-pressed',String(!list))
    canvas.replaceChildren()
    profile.hidden = !hits.length
    canvas.dataset.mode = list ? 'list' : 'chart'
    if (!hits.length) {
      canvas.append(el('p','empty','No matching members.'),button('link','Clear search',() => {search.value='';render();search.focus()}))
      return
    }
    if (!hits.includes(selected)) selected = hits[0]
    function branch(group) {
      const ul = el('ul','branch')
      for (const m of group) {
        const li = el('li','node')
        const item = card(m)
        if (query && !hits.includes(m)) item.dataset.context = 'true'
        li.append(item)
        const directs = children(m.id).filter(child => visible.has(child))
        if (directs.length && !list) li.append(branch(directs))
        ul.append(li)
      }
      return ul
    }
    const roots = children(null).filter(m => visible.has(m))
    const tree = branch(list ? hits : roots)
    const leaves = [...visible].filter(m => !children(m.id).some(c => visible.has(c)))
    tree.dataset.layout = list ? 'list' : roots.length === 1 && leaves.length <= 4 ? 'tree' : 'outline'
    tree.dataset.leaves = String(leaves.length)
    canvas.append(tree)
    showProfile(selected)
  }
  search.addEventListener('input',render)
  render()
  container.replaceChildren(root)
  return () => root.remove()
}
