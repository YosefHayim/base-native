import { TOUCH_SIDE } from '../../design/design/design'
import type {
  AnchorFrame,
  PanelSize,
} from '../../overlays/floating-panel/rules'
import { glide, HALF_CROSS, type ThreadRoom } from './thread'

interface MenuSpace {
  button: AnchorFrame
  // The whole window, or the screen of the phone.
  stage: PanelSize
  iconSize: number
  gap: number
  rowsHeight: number
  // What the clock and the bar at the bottom of a phone take away.
  topInset: number
  bottomInset: number
}

export interface MenuPlace {
  middle: { x: number; y: number }
  // -1 draws the thread in a mirror: sideways for a button at the left, and
  // upside down for a menu that opens above its button.
  sideways: 1 | -1
  upwards: 1 | -1
  room: ThreadRoom
  width: number
  height: number
  // On a phone the menu is as wide as the screen, so nothing is left beside it.
  fillsWindow: boolean
}

interface MenuEdges {
  left: number
  right: number
  top: number
  bottom: number
}

interface RowPlace {
  rowTop: number
  rowHeight: number
  openedHeight: number
  menuHeight: number
}

interface ScrollPlace {
  scrolled: number
  // How much taller the rows are than the menu.
  hiddenHeight: number
}

export interface Travel {
  // 0 is closed and 1 is open.
  progress: number
  speed: number
}

interface TravelFrame {
  pose: Travel
  goal: number
  seconds: number
  // A chosen row waits until the menu is gone.
  isHurried: boolean
}

export const ROWS_PADDING = 14
const WINDOW_MARGIN = 12
const WIDEST_MENU = 400
const SCROLL_TO_FULL_FADE = 24
const SECONDS_TO_OPEN = 0.8
const SECONDS_TO_TURN = 0.05
const LONGEST_FRAME = 1 / 20

export function readScale(iconSize: number): number {
  return iconSize / 24
}

export function readTouchSize(iconSize: number): number {
  return Math.max(iconSize, TOUCH_SIDE)
}

export function placeMenu(space: MenuSpace): MenuPlace {
  const { button, stage, iconSize, gap, rowsHeight } = space
  const middle = {
    x: button.left + button.width / 2,
    y: button.top + button.height / 2,
  }
  const scale = readScale(iconSize)

  const isAtLeft = middle.x < stage.width / 2
  let sideways: 1 | -1 = 1
  let roomBeside = stage.width - middle.x

  if (isAtLeft) {
    sideways = -1
    roomBeside = middle.x
  }

  // The thread needs this much to bend from the cross into the edge.
  const leastRight = HALF_CROSS * scale + 8
  const menuRight = Math.max(
    Math.min(roomBeside - WINDOW_MARGIN, readTouchSize(iconSize) / 2),
    leastRight,
  )
  const farthestLeft = roomBeside - stage.width + WINDOW_MARGIN
  const menuLeft = Math.max(menuRight - WIDEST_MENU, farthestLeft)

  const wantedHeight = rowsHeight + ROWS_PADDING * 2
  const firstBottom = button.top + button.height + gap
  const lastTop = button.top - gap
  const roomBelow =
    stage.height - firstBottom - space.bottomInset - WINDOW_MARGIN
  const roomAbove = lastTop - space.topInset - WINDOW_MARGIN
  let upwards: 1 | -1 = 1
  let mostHeight = roomBelow

  if (wantedHeight > roomBelow && roomAbove > roomBelow) {
    upwards = -1
    mostHeight = roomAbove
  }

  const height = Math.max(Math.min(wantedHeight, mostHeight), 0)

  return {
    middle,
    sideways,
    upwards,
    room: {
      scale,
      menuLeft,
      menuRight,
      menuTop: button.height / 2 + gap,
      menuHeight: height,
    },
    width: menuRight - menuLeft,
    height,
    fillsWindow: menuLeft == farthestLeft,
  }
}

// Turns a part of the drawing into a place on the stage.
export function placeOnStage(place: MenuPlace, edges: MenuEdges) {
  const width = Math.max(edges.right - edges.left, 0)
  const height = Math.max(edges.bottom - edges.top, 0)
  let left = place.middle.x + edges.left
  let top = place.middle.y + edges.top

  if (place.sideways == -1) {
    left = place.middle.x - edges.right
  }

  if (place.upwards == -1) {
    top = place.middle.y - edges.bottom
  }

  return { left, top, width, height }
}

// Each row waits until the edge of the menu has passed it. The last one has no
// room left to wait in, so it is there when the menu is.
export function readRowLight(row: RowPlace): number {
  const { rowTop, rowHeight, openedHeight, menuHeight } = row
  const until = Math.min(rowTop + rowHeight * 1.2, menuHeight)

  return glide(openedHeight, { from: until - rowHeight / 2, until })
}

// From 0 to 1: how much the rows fade at the top and at the bottom. A side with
// nothing more to scroll to has no fade.
export function readEdgeFades({ scrolled, hiddenHeight }: ScrollPlace) {
  const full = { from: 0, until: SCROLL_TO_FULL_FADE }

  return {
    top: glide(scrolled, full),
    bottom: glide(hiddenHeight - scrolled, full),
  }
}

// Opening and closing are one way, so a press on it turns around where it is.
// The speed follows softly instead of jumping to the other direction.
export function moveTravel(frame: TravelFrame): Travel {
  const { pose, goal, seconds, isHurried } = frame
  const direction = Math.sign(goal - pose.progress)
  const frameSeconds = Math.min(seconds, LONGEST_FRAME)
  const turned = Math.min(frameSeconds / SECONDS_TO_TURN, 1)
  let secondsToGoal = SECONDS_TO_OPEN

  if (isHurried) {
    secondsToGoal = SECONDS_TO_OPEN / 2
  }

  const wantedSpeed = direction / secondsToGoal
  const speed = pose.speed + (wantedSpeed - pose.speed) * turned
  const progress = pose.progress + speed * frameSeconds

  return { progress: Math.min(Math.max(progress, 0), 1), speed }
}

export function isTravelDone({ progress }: Travel, goal: number): boolean {
  return progress == goal
}
