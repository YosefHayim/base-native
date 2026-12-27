// The effects are drawn for a screen of this size, and the whole screen is then
// made as small as its box.
export const READING_SCREEN = { width: 640, height: 480 }

export const SCREEN_PADDING = 36
export const TOGGLE_SIDE = 64

export function placeToggle(isRightToLeft: boolean) {
  const fromEdge = SCREEN_PADDING + TOGGLE_SIDE / 2

  if (isRightToLeft) {
    return { buttonX: fromEdge, buttonY: fromEdge }
  }

  return { buttonX: READING_SCREEN.width - fromEdge, buttonY: fromEdge }
}
