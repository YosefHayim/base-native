const MOST_ACTIONS = 4

// A fifth action would make every label too narrow to read on a phone.
export function listShownActions<Action>(actions: readonly Action[] = []) {
  return actions.slice(0, MOST_ACTIONS)
}

export function countSelected(count: number): string {
  return `${count} selected`
}
