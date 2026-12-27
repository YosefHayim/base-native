export interface ButtonNotePlace {
  side: 'beside' | 'below' | 'above'
  // From the start of the button.
  shift: number
}

interface NoteRoom {
  noteWidth: number
  noteHeight: number
  buttonWidth: number
  // Between the button and the edges that cut off what leaves them.
  roomAtStart: number
  roomAtEnd: number
  roomAbove: number
  roomBelow: number
}

const GAP = 8
export const GAP_BELOW = 2

// Beside the button where there is room for it, or else below, or above in a
// card that ends right under the button. There it moves towards the start when
// it would be cut off at the end.
export function placeButtonNote({
  noteWidth,
  noteHeight,
  buttonWidth,
  roomAtStart,
  roomAtEnd,
  roomAbove,
  roomBelow,
}: NoteRoom): ButtonNotePlace {
  if (roomAtEnd >= noteWidth + GAP) {
    return { side: 'beside', shift: buttonWidth + GAP }
  }

  const missing = Math.max(noteWidth - buttonWidth - roomAtEnd, 0)
  const movedBack = Math.min(missing, Math.max(roomAtStart, 0))
  const shift = 0 - movedBack
  const neededRoom = noteHeight + GAP_BELOW

  if (roomBelow < neededRoom && roomAbove >= neededRoom) {
    return { side: 'above', shift }
  }

  return { side: 'below', shift }
}
