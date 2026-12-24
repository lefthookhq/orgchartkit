function hours(value) {
  if (!Number.isFinite(value) || value < 0 || value > 168) {
    throw new RangeError('Expected weekly hours between 0 and 168')
  }
  return value
}

export function previewAssignment(team, memberId, proposedHours) {
  hours(proposedHours)
  const seen = new Set()
  const result = team.map(({ id, capacity, committed }) => {
    if (typeof id !== 'string' || !id.trim() || seen.has(id)) {
      throw new Error('Each member needs a unique id')
    }
    seen.add(id)
    const before = hours(capacity) - hours(committed)
    const after = before - (id === memberId ? proposedHours : 0)
    return { id, before, after, overbooked: after < 0 }
  })
  if (!seen.has(memberId)) throw new Error('Unknown member')
  return result
}

function label(value, field) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError('Expected nonempty ' + field)
  }
  return value
}

function identifier(value, field) {
  if (label(value, field).trim() !== value) {
    throw new TypeError('Unexpected whitespace around ' + field)
  }
  return value
}

// Keep only public directory fields. The host handles visibility and authorization.
function describe({
  id, name, kind, role, managerId = null, responsibility, limit, capacity, committed
}) {
  identifier(id, 'member id')
  label(name, 'name')
  label(role, 'role')
  if (kind !== 'human' && kind !== 'agent') {
    throw new TypeError('Expected human or agent kind')
  }
  if (managerId !== null) identifier(managerId, 'manager id')
  const member = { id, name, kind, role, managerId }
  if (responsibility !== undefined) member.responsibility = label(responsibility, 'responsibility')
  if (limit !== undefined) member.limit = label(limit, 'limit')
  if (capacity !== undefined || committed !== undefined) {
    if (kind !== 'human') throw new TypeError('Staff hours require a human')
    member.capacity = hours(capacity)
    member.committed = hours(committed)
  }
  return Object.freeze(member)
}

/**
 * Build an immutable snapshot of a reporting forest. Input order is preserved.
 * Each agent must report to a human, directly or through other agents.
 * A reporting line describes responsibility and confers no permissions.
 */
export function createDirectory({ id, members }) {
  identifier(id, 'directory id')
  if (!Array.isArray(members)) throw new TypeError('Expected an array of members')

  const byId = new Map()
  const children = new Map([[null, []]])
  for (const row of members) {
    const member = describe(row)
    if (byId.has(member.id)) throw new Error('Each member needs a unique id')
    byId.set(member.id, member)
    children.set(member.id, [])
  }

  const roster = Object.freeze(Array.from(byId.values()))
  for (const member of roster) {
    const siblings = children.get(member.managerId)
    if (!siblings) throw new Error('Unknown manager for ' + member.id)
    if (member.managerId === null && member.kind === 'agent') {
      throw new Error('Agent needs a human escalation path')
    }
    siblings.push(member)
  }

  // With one manager per non-root, any node unreachable from a root is in
  // or below a cycle. Traverse iteratively to support deep reporting chains.
  const roots = children.get(null)
  const reachable = roots.slice()
  for (const member of reachable) {
    for (const child of children.get(member.id)) reachable.push(child)
  }
  if (reachable.length !== roster.length) throw new Error('Reporting cycle detected')
  for (const group of children.values()) Object.freeze(group)

  function get(memberId) {
    const member = byId.get(memberId)
    if (!member) throw new Error('Unknown member')
    return member
  }

  function reports(memberId) {
    return children.get(get(memberId).id)
  }

  function* managers(memberId) {
    let member = get(memberId)
    while (member.managerId !== null) {
      member = get(member.managerId)
      yield member
    }
  }

  function ancestors(memberId) {
    return Object.freeze(Array.from(managers(memberId)))
  }

  function escalate(memberId) {
    for (const manager of managers(memberId)) {
      if (manager.kind === 'human') return manager
    }
    return null
  }

  function preview(memberId, proposedHours) {
    const member = get(memberId)
    if (member.capacity === undefined) throw new Error('No staffing data for member')
    return Object.freeze(previewAssignment([member], memberId, proposedHours)[0])
  }

  return Object.freeze({ id, members: roster, roots, get, reports, ancestors, escalate, preview })
}
