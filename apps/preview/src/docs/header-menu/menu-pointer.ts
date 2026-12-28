interface PointerMove {
  isPanelOpen: boolean
  // In pixels since the last move. Down is positive.
  movedSideways: number
  movedDown: number
}

const FIRST_WAIT = 110
const NEXT_WAIT = 50
// Long enough to pass another word on the way into the open panel.
const CROSSING_WAIT = 260

export function isHeadingToPanel({
  isPanelOpen,
  movedSideways,
  movedDown,
}: PointerMove) {
  return isPanelOpen && movedDown * 3 > Math.abs(movedSideways)
}

// How long the mouse has to stay on a word before its panel opens.
export function pickOpenWait(move: PointerMove) {
  if (isHeadingToPanel(move)) {
    return CROSSING_WAIT
  }

  if (move.isPanelOpen) {
    return NEXT_WAIT
  }

  return FIRST_WAIT
}

interface PanelRoom {
  wordStart: number
  wordWidth: number
  panelWidth: number
  windowWidth: number
}

const WINDOW_EDGE = 16

// In the middle below its word, and always inside the window.
export function placePanel(room: PanelRoom) {
  const { wordStart, wordWidth, panelWidth, windowWidth } = room

  const width = Math.min(panelWidth, windowWidth - 2 * WINDOW_EDGE)
  const wordMiddle = wordStart + wordWidth / 2
  const farthestLeft = windowWidth - WINDOW_EDGE - width
  const left = Math.min(wordMiddle - width / 2, farthestLeft)

  return { left: Math.round(Math.max(left, WINDOW_EDGE)), width }
}
