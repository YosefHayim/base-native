import { keepBetween } from '../device/keep-between'
import { mix, readShare, readTrack, scatter } from './scene-motion'
import type { Point } from './spread-outlines'
import type {
  LoosePart,
  SceneScreen,
  TileMove,
} from './theme-scene/theme-scene'
import { moveAround } from './tile-moves'

// A part of the page with its whole way: down to the pile and up again.
export interface FallingPart {
  part: LoosePart
  home: Point
  leavesAt: number
  landsAt: number
  restingPlace: Point
  restingAngle: number
  // Cards tip over and lie flat. 1 is as high as on the page.
  restingHeight: number
}

const FIRST_LEAVES_AT = 0.2
const CRACK_SECONDS = 0.24
const LONGEST_WAIT = 0.12

// A part that falls from the top edge to the bottom needs this long.
const LONGEST_FALL_SECONDS = 0.6
const BOUNCE_SECONDS = 0.2

export const NEW_THEME_RISES_AT = 1.2
const RISE_SECONDS = 0.62
const LIFT_SECONDS = 0.34

export const ALL_PARTS_ARE_HOME_AT =
  NEW_THEME_RISES_AT + RISE_SECONDS + LIFT_SECONDS

// The new theme comes up from below. This is its upper edge.
export function findRisingEdge(
  seconds: number,
  { height }: SceneScreen,
): number {
  const end = NEW_THEME_RISES_AT + RISE_SECONDS

  return height * (1 - readShare(seconds, NEW_THEME_RISES_AT, end))
}

export function findSecondOfEdge(y: number, { height }: SceneScreen): number {
  const share = keepBetween(1 - y / height, 0, 1)

  return NEW_THEME_RISES_AT + RISE_SECONDS * share
}

// Works out the whole pile once: which part lies where, one on top of the other.
export function planFall(
  parts: readonly LoosePart[],
  screen: SceneScreen,
): FallingPart[] {
  const pile = createPile(screen)

  const fallingParts = parts.map(function startFall(part, order) {
    const { left, top, width, height } = part.box
    const home = { x: left + width / 2, y: top + height / 2 }
    const way = Math.hypot(home.x - screen.button.x, home.y - screen.button.y)
    const wayShare = way / Math.hypot(screen.width, screen.height)
    const wait = LONGEST_WAIT * scatter(order, 1)
    const leavesAt = FIRST_LEAVES_AT + CRACK_SECONDS * wayShare + wait
    const fallenHeight = Math.max(screen.height - top - height, 0)
    const fallShare = Math.sqrt(fallenHeight / screen.height)

    return {
      part,
      order,
      home,
      leavesAt,
      landsAt: leavesAt + LONGEST_FALL_SECONDS * fallShare,
    }
  })

  // What lands first lies at the bottom of the pile.
  const landedParts = [...fallingParts]
    .sort(function compareLanding(first, second) {
      return first.landsAt - second.landsAt
    })
    .map(function land(fallingPart) {
      const { part, order } = fallingPart

      if (isLarge(part)) {
        return { ...fallingPart, ...pile.addCard(part, order) }
      }

      return { ...fallingPart, ...pile.addLetter(part, order) }
    })

  // In the order of the page, so that a picture stays on top of its card.
  const cards = landedParts
    .filter(function isCardOrPicture({ part }) {
      return part.card != null || isLarge(part)
    })
    .sort(function comparePlaceOnPage(first, second) {
      return first.order - second.order
    })

  const letters = landedParts.filter(function isLetter({ part }) {
    return part.card == null && isLarge(part) == false
  })

  return [...cards, ...letters]
}

// Small parts roll into the pile, large ones tip over and lie flat.
function isLarge({ box }: LoosePart): boolean {
  return box.height > 40 || box.width > 120
}

type RestingLook = Pick<
  FallingPart,
  'restingPlace' | 'restingAngle' | 'restingHeight'
>

const COLUMN_WIDTH = 6
const STEEPEST_STEP = 5
const FARTHEST_ROLL = 24

// Remembers how high the pile is in every narrow column of the screen.
function createPile({ width, height }: SceneScreen) {
  const heights: number[] = Array(Math.ceil(width / COLUMN_WIDTH) + 1).fill(0)

  function readHeight(column: number): number {
    return heights[column] ?? Number.POSITIVE_INFINITY
  }

  function findColumn(x: number): number {
    return keepBetween(Math.round(x / COLUMN_WIDTH), 0, heights.length - 1)
  }

  // A letter rolls down the side of the pile until it finds a flat place.
  function rollDown(start: number): number {
    let column = start

    for (const _step of Array(FARTHEST_ROLL).keys()) {
      const own = readHeight(column)
      const left = readHeight(column - 1)
      const right = readHeight(column + 1)
      const lowest = Math.min(left, right)

      if (own - lowest < STEEPEST_STEP) {
        return column
      }

      if (left == lowest) {
        column -= 1
      } else {
        column += 1
      }
    }

    return column
  }

  function raise(x: number, halfWidth: number, newHeight: number) {
    const first = findColumn(x - halfWidth)
    const last = findColumn(x + halfWidth)

    for (const step of Array(last - first + 1).keys()) {
      const column = first + step

      heights[column] = Math.max(readHeight(column), newHeight)
    }
  }

  return {
    addLetter({ box }: LoosePart, order: number): RestingLook {
      const drift = mix(-30, 30, scatter(order, 2))
      const column = rollDown(findColumn(box.left + box.width / 2 + drift))
      const thickness = Math.max(Math.min(box.width, box.height) * 0.75, 3)
      const halfWidth = Math.max(box.width, box.height * 0.6) / 2
      const x = keepBetween(column * COLUMN_WIDTH, halfWidth, width - halfWidth)
      const ground = readHeight(findColumn(x))

      // They lie loosely in each other, so the pile grows by less than a letter.
      raise(x, halfWidth * 0.7, ground + thickness * 0.72)

      return {
        restingPlace: { x, y: height - ground - thickness / 2 },
        restingAngle: mix(-1.9, 1.9, scatter(order, 3)),
        restingHeight: 1,
      }
    },

    addCard({ box }: LoosePart, order: number): RestingLook {
      const x = box.left + box.width / 2
      const thickness = Math.min(
        keepBetween(box.height * 0.14, 5, 34),
        box.height,
      )

      raise(x, box.width / 2, thickness * 0.4)

      return {
        restingPlace: { x, y: height - thickness / 2 - 2 },
        restingAngle: mix(-0.05, 0.05, scatter(order, 4)),
        restingHeight: thickness / box.height,
      }
    },
  }
}

// Falls like a stone: faster and faster, then one small bounce.
export function dropPart(falling: FallingPart, seconds: number): TileMove {
  const { home, restingPlace, restingAngle, leavesAt, landsAt } = falling
  const fallen = readShare(seconds, leavesAt, landsAt)
  const settledAt = landsAt + BOUNCE_SECONDS
  const bounced = readShare(seconds, landsAt, settledAt)
  const bounce = 4 * bounced * (1 - bounced) * falling.restingHeight
  const bounceHeight = Math.min((restingPlace.y - home.y) * 0.05, 26)

  // A card lands on its lower edge and tips over from there.
  const high = readTrack(
    [
      [landsAt, 1],
      [settledAt, falling.restingHeight, 'speed-up'],
    ],
    seconds,
  )
  const stillStanding = (high - falling.restingHeight) / 2
  const drop = mix(home.y, restingPlace.y, fallen ** 2)
  const standingOn = falling.part.box.height * stillStanding * fallen ** 2

  return moveAround({
    from: home,
    to: {
      x: mix(home.x, restingPlace.x, fallen),
      y: drop - standingOn - bounce * bounceHeight,
    },
    angle: restingAngle * fallen ** 1.4,
    high,
  })
}

// When the new theme reaches a part in the pile, and when it's back in its place.
export function findLift(falling: FallingPart, screen: SceneScreen) {
  const startsAt = findSecondOfEdge(falling.restingPlace.y, screen)
  const edgeIsHomeAt = findSecondOfEdge(falling.home.y, screen)

  return { startsAt, endsAt: edgeIsHomeAt + LIFT_SECONDS }
}

export function liftPart(
  falling: FallingPart,
  seconds: number,
  screen: SceneScreen,
): TileMove {
  const { home, restingPlace, restingAngle, restingHeight } = falling
  const { startsAt, endsAt } = findLift(falling, screen)

  const lifted = readTrack(
    [
      [startsAt, 0],
      [endsAt, 1],
    ],
    seconds,
  )

  return moveAround({
    from: home,
    to: {
      x: mix(restingPlace.x, home.x, lifted),
      y: mix(restingPlace.y, home.y, lifted),
    },
    angle: restingAngle * (1 - lifted),
    high: mix(restingHeight, 1, lifted),
  })
}
