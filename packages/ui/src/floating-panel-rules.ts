export interface AnchorFrame {
  x: number
  y: number
  width: number
  height: number
}

interface PanelRoom {
  anchor: AnchorFrame
  panelHeight: number
  windowHeight: number
  // A list can get shorter and scroll. A calendar can't.
  canShrink: boolean
}

interface PanelSpan {
  anchor: AnchorFrame
  windowWidth: number
  leastWidth: number
  mostWidth: number
  isRightToLeft: boolean
}

export interface PanelPlace {
  top?: number
  bottom?: number
  maxHeight: number
}

export const PANEL_GAP = 4
export const WINDOW_MARGIN = 8

// Below the field if it fits there, else above it. A panel that fits nowhere
// takes the larger side and shrinks, or covers a part of the field.
export function placePanel({
  anchor,
  panelHeight,
  windowHeight,
  canShrink,
}: PanelRoom): PanelPlace {
  const belowTop = anchor.y + anchor.height + PANEL_GAP
  const roomBelow = windowHeight - WINDOW_MARGIN - belowTop

  // A keyboard can cover the field. The panel then stands on the keyboard.
  const aboveBottom = Math.max(
    windowHeight - anchor.y + PANEL_GAP,
    WINDOW_MARGIN,
  )
  const roomAbove = windowHeight - aboveBottom - WINDOW_MARGIN

  const below = { top: belowTop, maxHeight: roomBelow }
  const above = { bottom: aboveBottom, maxHeight: roomAbove }

  if (panelHeight <= roomBelow) {
    return below
  }

  if (panelHeight <= roomAbove) {
    return above
  }

  if (canShrink && roomBelow >= roomAbove) {
    return below
  }

  if (canShrink) {
    return above
  }

  const lowestTop = windowHeight - WINDOW_MARGIN - panelHeight

  return {
    top: Math.max(lowestTop, WINDOW_MARGIN),
    maxHeight: windowHeight - WINDOW_MARGIN * 2,
  }
}

// As wide as the field, and starting where it starts, within the window.
export function spanPanel({
  anchor,
  windowWidth,
  leastWidth,
  mostWidth,
  isRightToLeft,
}: PanelSpan) {
  const roomWidth = windowWidth - WINDOW_MARGIN * 2
  const wantedWidth = Math.min(Math.max(anchor.width, leastWidth), mostWidth)
  const width = Math.min(wantedWidth, roomWidth)

  let wantedLeft = anchor.x

  if (isRightToLeft) {
    wantedLeft = anchor.x + anchor.width - width
  }

  const lastLeft = windowWidth - WINDOW_MARGIN - width
  const left = Math.max(Math.min(wantedLeft, lastLeft), WINDOW_MARGIN)

  return { left, width }
}
