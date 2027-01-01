import type { DrawnEdges } from './drawn-size'
import type { StageRoom } from './stage-state'

// In a browser onLayout answers after the first drawing, and what is fitted by
// its size would jump. This answers before it.
export function readDrawnSize(drawnView: unknown): StageRoom | null {
  if (drawnView instanceof HTMLElement == false) {
    return null
  }

  return { width: drawnView.offsetWidth, height: drawnView.offsetHeight }
}

export function readDrawnEdges(drawnView: unknown): DrawnEdges | null {
  if (drawnView instanceof HTMLElement == false) {
    return null
  }

  const { offsetTop, offsetHeight } = drawnView

  return { top: offsetTop, bottom: offsetTop + offsetHeight }
}
