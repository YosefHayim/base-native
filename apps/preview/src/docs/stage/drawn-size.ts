import type { StageRoom } from './stage-state'

// From the top of what is around it.
export interface DrawnEdges {
  top: number
  bottom: number
}

// On a phone onLayout answers before anybody sees the drawing.
export function readDrawnSize(_drawnView: unknown): StageRoom | null {
  return null
}

export function readDrawnEdges(_drawnView: unknown): DrawnEdges | null {
  return null
}
