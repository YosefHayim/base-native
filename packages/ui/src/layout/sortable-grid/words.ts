// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    sortableGrid: SortableGridWords
  }
}

export interface GridMove {
  step: 'resting' | 'lifted' | 'moved' | 'placed' | 'returned'
  label: string
  position: number
  count: number
}

export interface SortableGridWords {
  cover: string
  add: string
  // Below "Add", when the app says how many there may be.
  countOfMost: (count: number, most: number) => string
  moveEarlier: string
  moveLater: string
  makeCover: string
  remove: (label: string) => string
  removed: (label: string) => string
  keyboardHint: string
  removeHint: string
  touchHint: string
  describeMove: (move: GridMove) => string
}

export const englishSortableGridWords = {
  cover: 'Cover',
  add: 'Add',
  countOfMost: function writeCount(count: number, most: number) {
    return `${count} of ${most}`
  },
  // Only heard, with a screen reader.
  moveEarlier: 'Move earlier',
  moveLater: 'Move later',
  makeCover: 'Make it the cover',
  remove: function writeRemove(label: string) {
    return `Remove ${label}`
  },
  removed: function writeRemoved(label: string) {
    return `${label} removed`
  },
  keyboardHint:
    'Space picks it up, the arrows move it, Space puts it down, Escape brings it back',
  removeHint: 'Delete removes it',
  touchHint: 'Hold and drag, or use the actions to move it',
  describeMove: function describeMove({
    step,
    label,
    position,
    count,
  }: GridMove) {
    switch (step) {
      case 'resting':
        return `${label}, ${position} of ${count}`

      case 'lifted':
        return `Picked up ${label}, ${position} of ${count}`

      case 'moved':
        return `Moved to ${position} of ${count}`

      case 'placed':
        return `Put down ${label}, ${position} of ${count}`

      case 'returned':
        return `${label} is back at ${position} of ${count}`
    }
  },
}
