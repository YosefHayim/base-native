import type { MeasuredView, NoteFrame } from './button-note-room-places'

export interface PossibleCutter {
  parent: MeasuredView
  frame: NoteFrame
  buttonFrame: NoteFrame
  noteWidth: number
}

// A phone doesn't tell which parent cuts off what leaves it. So every parent
// counts that is wide enough for the note and goes on under the button, as a
// card with space around its contents does.
export function canCutOff({
  frame,
  buttonFrame,
  noteWidth,
}: PossibleCutter): boolean {
  const isWideEnough = frame.right - frame.left >= noteWidth
  const goesOnUnderButton = frame.bottom > buttonFrame.bottom + 1

  return isWideEnough && goesOnUnderButton
}
