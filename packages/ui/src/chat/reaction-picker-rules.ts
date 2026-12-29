export interface ReactionCount {
  emoji: string
  count: number
  // Whether the person holding the phone is one of them.
  mine?: boolean
}

interface Point {
  x: number
  y: number
}

interface MessagePlace extends Point {
  width: number
  height: number
}

export interface RowPlace {
  left: number
  top: number
  width: number
  isBelow: boolean
  // The first reaction then stands at the right end.
  isRightToLeft?: boolean
}

interface RowRequest {
  message: MessagePlace
  screen: { width: number; height: number }
  slotCount: number
  isAtRightEdge: boolean
  isRightToLeft?: boolean
}

interface PanelRequest {
  row: RowPlace
  screen: { width: number; height: number }
  panelHeight: number
}

export const SLOT_SIZE = 44
export const ROW_PADDING = 6
export const ROW_HEIGHT = SLOT_SIZE + ROW_PADDING * 2
export const SCREEN_MARGIN = 8
const ROW_GAP = 10

// The clock and the camera of a phone are up there.
const TOP_SAFE_ROOM = 48

// How far above or below the row a finger still points at a reaction. It lies on
// the message at first, so the way there must count too.
const FINGER_REACH = 56

export function placeRow({
  message,
  screen,
  slotCount,
  isAtRightEdge,
  isRightToLeft = false,
}: RowRequest): RowPlace {
  const width = slotCount * SLOT_SIZE + ROW_PADDING * 2
  let wantedLeft = message.x

  if (isAtRightEdge) {
    wantedLeft = message.x + message.width - width
  }

  const furthestLeft = screen.width - width - SCREEN_MARGIN
  const left = Math.max(SCREEN_MARGIN, Math.min(wantedLeft, furthestLeft))
  const topAbove = message.y - ROW_HEIGHT - ROW_GAP

  if (topAbove >= TOP_SAFE_ROOM) {
    return { left, top: topAbove, width, isBelow: false, isRightToLeft }
  }

  const topBelow = message.y + message.height + ROW_GAP
  const lowestTop = screen.height - ROW_HEIGHT - SCREEN_MARGIN

  const top = Math.min(topBelow, lowestTop)

  return { left, top, width, isBelow: true, isRightToLeft }
}

// The whole choice grows out of the row, so it starts where the row stands and
// moves only as far as the screen asks.
export function placePanelTop({
  row,
  screen,
  panelHeight,
}: PanelRequest): number {
  const lowestTop = screen.height - panelHeight - SCREEN_MARGIN

  return Math.max(SCREEN_MARGIN, Math.min(row.top, lowestTop))
}

export function pickSlot(row: RowPlace, finger: Point): number | null {
  const fromTop = finger.y - row.top
  const isNear = fromTop >= -FINGER_REACH && fromTop <= ROW_HEIGHT + ROW_GAP
  const along = readDistanceAlongRow(row, finger.x)
  const slot = Math.floor(along / SLOT_SIZE)
  const slotCount = Math.round((row.width - ROW_PADDING * 2) / SLOT_SIZE)

  if (isNear == false || slot < 0 || slot >= slotCount) {
    return null
  }

  return slot
}

function readDistanceAlongRow(row: RowPlace, fingerLeft: number): number {
  const fromLeft = fingerLeft - row.left

  if (row.isRightToLeft) {
    return row.width - fromLeft - ROW_PADDING
  }

  return fromLeft - ROW_PADDING
}

// Where a chosen reaction starts to fly.
export function readSlotMiddle(row: RowPlace, slot: number): number {
  const along = ROW_PADDING + SLOT_SIZE * (slot + 0.5)

  if (row.isRightToLeft) {
    return row.left + row.width - along
  }

  return row.left + along
}

// One person gives one reaction: a second one takes the place of the first, and
// the same one again takes it back.
export function giveReaction(
  counts: readonly ReactionCount[],
  emoji: string,
): ReactionCount[] {
  const isTakenBack = counts.some(function isMineAlready(reaction) {
    return reaction.emoji == emoji && reaction.mine == true
  })

  const countsWithoutMine = counts.map(function leaveOutMine(reaction) {
    if (reaction.mine != true) {
      return reaction
    }

    return { ...reaction, count: reaction.count - 1, mine: false }
  })

  if (isTakenBack) {
    return countsWithoutMine.filter(isGivenBySomebody)
  }

  const isKnown = countsWithoutMine.some(function isSameEmoji(reaction) {
    return reaction.emoji == emoji
  })

  if (isKnown == false) {
    const othersCounts = countsWithoutMine.filter(isGivenBySomebody)

    return [...othersCounts, { emoji, count: 1, mine: true }]
  }

  const countsWithMine = countsWithoutMine.map(function addMine(reaction) {
    if (reaction.emoji != emoji) {
      return reaction
    }

    return { ...reaction, count: reaction.count + 1, mine: true }
  })

  return countsWithMine.filter(isGivenBySomebody)
}

function isGivenBySomebody(reaction: ReactionCount): boolean {
  return reaction.count > 0
}
