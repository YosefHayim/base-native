import { canCutOff } from './button-note-cutter-rules'

export interface NoteFrame {
  left: number
  right: number
  top: number
  bottom: number
}

// The part of a view that a page and a phone both know.
export interface MeasuredView {
  parentElement: MeasuredView | null
  getBoundingClientRect: () => NoteFrame
}

interface NoteSurroundings {
  button: MeasuredView
  noteWidth: number
  screenWidth: number
}

// The room between the closest edges that cut off what leaves them: those of a
// card, a scrolling list or the screen. A page goes on above and below.
export function readRoomEdges({
  button,
  noteWidth,
  screenWidth,
}: NoteSurroundings): NoteFrame {
  const buttonFrame = button.getBoundingClientRect()
  const edges = {
    left: 0,
    right: screenWidth,
    top: Number.NEGATIVE_INFINITY,
    bottom: Number.POSITIVE_INFINITY,
  }
  let parent = button.parentElement

  while (parent != null) {
    const frame = parent.getBoundingClientRect()

    if (canCutOff({ parent, frame, buttonFrame, noteWidth })) {
      edges.left = Math.max(edges.left, frame.left)
      edges.right = Math.min(edges.right, frame.right)
      edges.top = Math.max(edges.top, frame.top)
      edges.bottom = Math.min(edges.bottom, frame.bottom)
    }

    parent = parent.parentElement
  }

  return edges
}
