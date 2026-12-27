import type { PossibleCutter } from './button-note-edges'
import type { MeasuredView } from './button-note-room'

declare const document: { body: MeasuredView; documentElement: MeasuredView }

declare function getComputedStyle(element: MeasuredView): {
  overflowX: string
  overflowY: string
}

// The page itself only scrolls.
export function canCutOff({ parent }: PossibleCutter): boolean {
  if (parent == document.body || parent == document.documentElement) {
    return false
  }

  const { overflowX, overflowY } = getComputedStyle(parent)

  return overflowX != 'visible' || overflowY != 'visible'
}
