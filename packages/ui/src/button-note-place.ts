export interface ButtonNotePlace {
  side: 'beside' | 'below'
  // From the start of the button.
  shift: number
}

interface NoteRoom {
  noteWidth: number
  buttonWidth: number
  // Between the button and the edges of the screen.
  roomAtStart: number
  roomAtEnd: number
}

const GAP = 8

// Beside the button where the screen has room for it, or else below. There it
// moves towards the start when it would leave the screen at the end.
export function placeButtonNote({
  noteWidth,
  buttonWidth,
  roomAtStart,
  roomAtEnd,
}: NoteRoom): ButtonNotePlace {
  if (roomAtEnd >= noteWidth + GAP) {
    return { side: 'beside', shift: buttonWidth + GAP }
  }

  const missing = Math.max(noteWidth - buttonWidth - roomAtEnd, 0)
  const movedBack = Math.min(missing, Math.max(roomAtStart, 0))

  return { side: 'below', shift: 0 - movedBack }
}
