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
