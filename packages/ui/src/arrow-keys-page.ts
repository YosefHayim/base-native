export interface ArrowKeyGroup {
  group: unknown
  stopRole: 'radio' | 'tab'
  // Tabs answer only the keys that point along them. Choices answer all four.
  axis: 'sideways' | 'down' | 'both'
  isRightToLeft: boolean
}

// A phone has no keyboard to follow. Its screen reader moves on its own.
export function followArrowKeys(_arrowKeyGroup: ArrowKeyGroup): () => void {
  return stopNothing
}

export function keepOneTabStop(
  _group: unknown,
  _stopRole: ArrowKeyGroup['stopRole'],
) {
  return
}

function stopNothing() {
  return
}
