import { keepBetween } from '../../device/keep-between'

export type PanelSide = 'top' | 'right' | 'bottom' | 'left'
export type PanelAlign = 'start' | 'center' | 'end'

export interface AnchorFrame {
  left: number
  top: number
  width: number
  height: number
}

export interface PanelSize {
  width: number
  height: number
}

interface PanelRoom {
  anchor: AnchorFrame
  panelSize: PanelSize
  // On a phone the part of the window that the keyboard leaves free.
  windowSize: PanelSize
  side: PanelSide
  gap: number
}

interface PlacedPanel extends PanelRoom {
  align: PanelAlign
  alignShift: number
  isRightToLeft: boolean
  // A list can get shorter and scroll. A calendar can't.
  canShrink: boolean
  // How far down the panel the row is that has to lie over the button.
  coveredTop: number | null
}

interface PanelWidths {
  anchorWidth: number
  windowWidth: number
  leastWidth: number
  mostWidth: number
  isAsWideAsAnchor: boolean
}

interface RowInList {
  rowTop: number
  rowHeight: number
  listHeight: number
  contentHeight: number
}

interface ButtonFrame {
  left: number
  top: number
  right: number
  bottom: number
}

interface BarButton {
  node: { current: { getBoundingClientRect: () => ButtonFrame } | null }
}

export interface PanelPlace {
  left: number
  top: number
  maxHeight: number
}

export const PANEL_GAP = 6
export const WINDOW_MARGIN = 8

// A list that is shorter than this is no use, so it covers its button instead.
const LEAST_LIST_HEIGHT = 120

// The wanted side if the panel fits there, else the side across from it. A
// panel that fits at neither takes the side with more room.
export function pickPanelSide(panel: PanelRoom): PanelSide {
  const { side, panelSize } = panel
  const oppositeSide = OPPOSITE_SIDES[side]
  const room = readRoomAtSide(panel, side)
  const oppositeRoom = readRoomAtSide(panel, oppositeSide)
  const isBeside = side == 'left' || side == 'right'
  let neededRoom = panelSize.height

  if (isBeside) {
    neededRoom = panelSize.width
  }

  if (neededRoom <= room) {
    return side
  }

  if (neededRoom <= oppositeRoom) {
    return oppositeSide
  }

  // A phone has no room beside a button.
  if (isBeside) {
    return pickPanelSide({ ...panel, side: 'bottom' })
  }

  if (oppositeRoom > room) {
    return oppositeSide
  }

  return side
}

const OPPOSITE_SIDES: Record<PanelSide, PanelSide> = {
  top: 'bottom',
  right: 'left',
  bottom: 'top',
  left: 'right',
}

function readRoomAtSide(
  { anchor, windowSize, gap }: PanelRoom,
  side: PanelSide,
): number {
  switch (side) {
    case 'top':
      return anchor.top - gap - WINDOW_MARGIN

    case 'right':
      return windowSize.width - WINDOW_MARGIN - anchor.left - anchor.width - gap

    case 'bottom':
      return (
        windowSize.height - WINDOW_MARGIN - anchor.top - anchor.height - gap
      )

    case 'left':
      return anchor.left - gap - WINDOW_MARGIN
  }
}

// The place at the side that was picked, moved inwards at the window's edges.
export function placePanel(panel: PlacedPanel): PanelPlace {
  const { anchor, windowSize, side, gap, coveredTop } = panel
  const maxHeight = readMostHeight(panel)
  const width = panel.panelSize.width
  const height = Math.min(panel.panelSize.height, maxHeight)

  const place = {
    left: alignAcross(panel, width),
    top: alignDown(panel, height),
  }

  if (coveredTop != null) {
    place.top = anchor.top - coveredTop
  } else if (side == 'bottom') {
    place.top = anchor.top + anchor.height + gap
  } else if (side == 'top') {
    place.top = anchor.top - gap - height
  } else if (side == 'right') {
    place.left = anchor.left + anchor.width + gap
  } else {
    place.left = anchor.left - gap - width
  }

  return {
    left: keepInside(place.left, width, windowSize.width),
    top: keepInside(place.top, height, windowSize.height),
    maxHeight,
  }
}

function readMostHeight(panel: PlacedPanel): number {
  const wholeWindow = panel.windowSize.height - WINDOW_MARGIN * 2
  const isAboveOrBelow = panel.side == 'top' || panel.side == 'bottom'

  if (
    panel.canShrink == false ||
    panel.coveredTop != null ||
    isAboveOrBelow == false
  ) {
    return wholeWindow
  }

  const room = readRoomAtSide(panel, panel.side)

  if (room < LEAST_LIST_HEIGHT) {
    return wholeWindow
  }

  return Math.min(room, wholeWindow)
}

function alignAcross(
  { anchor, align, alignShift, isRightToLeft }: PlacedPanel,
  width: number,
): number {
  const atLeftEdge = anchor.left
  const atRightEdge = anchor.left + anchor.width - width

  if (align == 'center') {
    return anchor.left + (anchor.width - width) / 2
  }

  const isAtRightEdge = (align == 'end') != isRightToLeft

  if (isAtRightEdge) {
    return atRightEdge - alignShift
  }

  return atLeftEdge + alignShift
}

function alignDown(
  { anchor, align, alignShift }: PlacedPanel,
  height: number,
): number {
  switch (align) {
    case 'start':
      return anchor.top + alignShift

    case 'center':
      return anchor.top + (anchor.height - height) / 2

    case 'end':
      return anchor.top + anchor.height - height - alignShift
  }
}

function keepInside(start: number, size: number, windowSize: number): number {
  // A panel too large for the window keeps its start in sight.
  const lastStart = Math.max(windowSize - WINDOW_MARGIN - size, WINDOW_MARGIN)

  return keepBetween(start, WINDOW_MARGIN, lastStart)
}

// The words decide between the two, and the window is always wide enough.
export function readPanelWidths({
  anchorWidth,
  windowWidth,
  leastWidth,
  mostWidth,
  isAsWideAsAnchor,
}: PanelWidths) {
  const roomWidth = windowWidth - WINDOW_MARGIN * 2
  const maxWidth = Math.min(mostWidth, roomWidth)

  if (isAsWideAsAnchor == false) {
    return { minWidth: Math.min(leastWidth, maxWidth), maxWidth }
  }

  const wantedWidth = Math.max(anchorWidth, leastWidth)

  return { minWidth: Math.min(wantedWidth, maxWidth), maxWidth }
}

// Its button was scrolled away, so the panel would point at nothing.
export function isAnchorGone(
  anchor: AnchorFrame,
  windowSize: PanelSize,
): boolean {
  return (
    anchor.top + anchor.height < 0 ||
    anchor.top > windowSize.height ||
    anchor.left + anchor.width < 0 ||
    anchor.left > windowSize.width
  )
}

// The open panel covers a bar of buttons, so a press on the next button lands
// beside the panel. This finds the button that was meant.
export function findPressedButton<Button extends BarButton>(
  buttons: readonly Button[],
  point: { left: number; top: number },
): Button | undefined {
  return buttons.find(function isPressed({ node }) {
    const frame = node.current?.getBoundingClientRect()

    return (
      frame != null &&
      point.left >= frame.left &&
      point.left <= frame.right &&
      point.top >= frame.top &&
      point.top <= frame.bottom
    )
  })
}

// Puts the chosen row in the middle of a list that scrolls.
export function readScrollToRow({
  rowTop,
  rowHeight,
  listHeight,
  contentHeight,
}: RowInList): number {
  const furthestScroll = Math.max(contentHeight - listHeight, 0)
  const centeredScroll = rowTop - (listHeight - rowHeight) / 2

  return Math.min(Math.max(centeredScroll, 0), furthestScroll)
}
