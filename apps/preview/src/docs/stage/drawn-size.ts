import type { StageRoom } from './stage-state'

// On a phone onLayout answers before anybody sees the drawing.
export function readDrawnSize(_drawnView: unknown): StageRoom | null {
  return null
}
