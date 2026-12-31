export interface ReorderMove {
  step: 'resting' | 'lifted' | 'moved' | 'placed' | 'returned'
  label: string
  position: number
  count: number
}

export const englishReorderListWords = {
  // Only heard, with a screen reader.
  moveUp: 'Move up',
  moveDown: 'Move down',
  keyboardHint:
    'Press it, then press its new place. With keys, Space picks it up, the arrows move it, Space puts it down, Escape brings it back',
  touchHint:
    'Press it, then press its new place. Or hold and drag, or use the actions',
  describeMove({ step, label, position, count }: ReorderMove) {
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

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    reorderList: typeof englishReorderListWords
  }
}
