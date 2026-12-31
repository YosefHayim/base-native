import { keepBetween } from '../../device/keep-between'
import type { GlideChange } from '../../hooks/use-glide'

// The middle of a bubble, from the top of the box and from the side where the
// app starts to read. So the same places also fit a right-to-left app.
export interface BubblePlace {
  x: number
  y: number
  radius: number
}

export interface BubbleDrawing {
  width: number
  height: number
  bubbles: readonly BubblePlace[]
}

interface BubbleLook {
  radius: number
  fontSize: number
  lineCount: number
}

interface BubbleRequest {
  width: number
  // How big each bubble is while nobody picked it.
  restingRadii: readonly number[]
  isPicked: readonly boolean[]
  limit: number | null
}

interface BubblePair {
  first: BubblePlace
  second: BubblePlace
}

// Between two bubbles there is always this much air, also while they sway.
export const BUBBLE_GAP = 8
export const SMALLEST_RADIUS = 36
export const SWAY_DISTANCE = 2

const LARGEST_RADIUS = 68
const PICKED_GROWTH = 1.22
const ROOM_AROUND_WORDS = 9
const SMALLEST_FONT = 10
// How wide one letter is and how high one line is, compared to the font size.
const LETTER_WIDTH = 0.62
const LINE_HEIGHT = 1.25
const MOST_LINES = 3
// With more letters than this in one word, the whole label is one line that ends
// in dots. A second line would break the word in two.
const MOST_LETTERS_ON_A_LINE = 22

// The part of the box that bubbles may cover. More, and they can't make room.
const COVERED_SHARE = 0.7
const MOST_ROUNDS = 160
const CLOSE_ENOUGH = 0.25
const SHRINK_STEP = 0.96
// Loose bubbles drift to the middle in small steps, until they lie together.
const GATHER_ROUNDS = 80
const GATHER_SHARE = 0.03

// A bubble is as big as its words need. Very long words get smaller letters.
export function describeBubble(label: string, labelSize: number): BubbleLook {
  const words = label.split(' ')
  const wordLengths = words.map(function readLength(word) {
    return word.length
  })
  const longestWord = Math.max(...wordLengths)
  let lineCount = Math.min(words.length, MOST_LINES)

  if (longestWord > MOST_LETTERS_ON_A_LINE) {
    lineCount = 1
  }

  const halfWidth = (longestWord * labelSize * LETTER_WIDTH) / 2
  const halfHeight = (lineCount * labelSize * LINE_HEIGHT) / 2
  const neededRadius = Math.hypot(halfWidth, halfHeight) + ROOM_AROUND_WORDS

  if (neededRadius <= LARGEST_RADIUS) {
    return {
      radius: Math.max(neededRadius, SMALLEST_RADIUS),
      fontSize: labelSize,
      lineCount,
    }
  }

  const fittingSize = Math.floor((labelSize * LARGEST_RADIUS) / neededRadius)

  return {
    radius: LARGEST_RADIUS,
    fontSize: Math.max(fittingSize, SMALLEST_FONT),
    lineCount,
  }
}

// The box already has room for every bubble that can still be picked, so
// picking one never moves what stands below it.
export function drawBubbles({
  width,
  restingRadii,
  isPicked,
  limit,
}: BubbleRequest): BubbleDrawing {
  const height = readBoxHeight({ width, restingRadii, limit })
  const homes = gather({
    width,
    height,
    bubbles: listHomes(width, height, restingRadii),
  })
  const restingBubbles = makeRoom({ width, height, bubbles: homes })

  const grownBubbles = restingBubbles.map(function growPicked(bubble, place) {
    if (isPicked[place]) {
      return { ...bubble, radius: bubble.radius * PICKED_GROWTH }
    }

    return bubble
  })

  return {
    width,
    height,
    bubbles: makeRoom({ width, height, bubbles: grownBubbles }),
  }
}

// On the way from one drawing to the next, bubbles push each other too.
export function mixBubbles({
  from,
  to,
  share,
}: GlideChange<BubbleDrawing>): BubbleDrawing {
  // Another width is another picture, such as a phone that was turned.
  if (from.width != to.width) {
    return to
  }

  function between(start: number, end: number) {
    return start + (end - start) * share
  }

  const bubbles = to.bubbles.map(function moveBubble(goal, place) {
    const start = from.bubbles[place] ?? goal

    return {
      x: between(start.x, goal.x),
      y: between(start.y, goal.y),
      radius: between(start.radius, goal.radius),
    }
  })

  return { ...to, bubbles: makeRoom({ ...to, bubbles }) }
}

function readBoxHeight({
  width,
  restingRadii,
  limit,
}: Omit<BubbleRequest, 'isPicked'>): number {
  const radiiFromLargest = [...restingRadii].sort(
    function largestFirst(radius, otherRadius) {
      return otherRadius - radius
    },
  )
  const pickableCount = limit ?? restingRadii.length
  let coveredArea = 0

  for (const [place, radius] of radiiFromLargest.entries()) {
    let largestRadius = radius

    if (place < pickableCount) {
      largestRadius = radius * PICKED_GROWTH
    }

    coveredArea += Math.PI * (largestRadius + BUBBLE_GAP / 2) ** 2
  }

  const [largestRestingRadius = 0] = radiiFromLargest
  const lowestHeight = 2 * (largestRestingRadius * PICKED_GROWTH + BUBBLE_GAP)

  return Math.ceil(
    Math.max(coveredArea / COVERED_SHARE / Math.max(width, 1), lowestHeight),
  )
}

// Rows like bricks, in the order of the choices.
function listHomes(
  width: number,
  height: number,
  radii: readonly number[],
): BubblePlace[] {
  if (radii.length == 0) {
    return []
  }

  const shape = width / Math.max(height, 1)
  const fittingColumns = Math.floor(width / (2 * SMALLEST_RADIUS + BUBBLE_GAP))
  const wantedColumns = Math.round(Math.sqrt(radii.length * shape))
  const columns = Math.min(Math.max(wantedColumns, 1), fittingColumns || 1)
  const rows = Math.ceil(radii.length / columns)

  return radii.map(function placeInRow(radius, place) {
    const row = Math.floor(place / columns)
    const isShiftedRow = row % 2 == 1
    let shift = 0.35

    if (isShiftedRow) {
      shift = 0.65
    }

    return {
      x: (((place % columns) + shift) / columns) * width,
      y: ((row + 0.5) / rows) * height,
      radius,
    }
  })
}

function gather({ width, height, bubbles }: BubbleDrawing): BubblePlace[] {
  let gatheredBubbles = bubbles.map(function copyBubble(bubble) {
    return { ...bubble }
  })

  for (const _round of Array(GATHER_ROUNDS).keys()) {
    gatheredBubbles = gatheredBubbles.map(function drift({ x, y, radius }) {
      return {
        x: x + (width / 2 - x) * GATHER_SHARE,
        y: y + (height / 2 - y) * GATHER_SHARE,
        radius,
      }
    })

    pushPairsApart(gatheredBubbles)
  }

  return gatheredBubbles
}

// Pushes bubbles apart until none touches another. When there is no room for
// that, all of them get a little smaller.
function makeRoom({ width, height, bubbles }: BubbleDrawing): BubblePlace[] {
  const largestRadius = Math.max(Math.min(width, height) / 2 - SWAY_DISTANCE, 1)
  let placedBubbles = bubbles.map(function fitInBox(bubble) {
    return { ...bubble, radius: Math.min(bubble.radius, largestRadius) }
  })

  while (separate(placedBubbles, width, height) == false) {
    placedBubbles = placedBubbles.map(function shrink(bubble) {
      return { ...bubble, radius: bubble.radius * SHRINK_STEP }
    })
  }

  return placedBubbles
}

// Moves the bubbles in the list. True once nothing overlaps.
function separate(
  bubbles: readonly BubblePlace[],
  width: number,
  height: number,
): boolean {
  let round = 0

  while (round < MOST_ROUNDS) {
    round += 1

    for (const bubble of bubbles) {
      keepInside(bubble, width, height)
    }

    const largestOverlap = pushPairsApart(bubbles)

    if (largestOverlap <= CLOSE_ENOUGH) {
      for (const bubble of bubbles) {
        keepInside(bubble, width, height)
      }

      return true
    }
  }

  return false
}

function pushPairsApart(bubbles: readonly BubblePlace[]): number {
  let largestOverlap = 0

  for (const [place, first] of bubbles.entries()) {
    for (const second of bubbles.slice(place + 1)) {
      const overlap = pushApart({ first, second })

      largestOverlap = Math.max(largestOverlap, overlap)
    }
  }

  return largestOverlap
}

// The bigger one moves less, so a picked bubble pushes the small ones aside.
function pushApart({ first, second }: BubblePair): number {
  const distance = Math.hypot(second.x - first.x, second.y - first.y)
  const overlap = first.radius + second.radius + BUBBLE_GAP - distance

  if (overlap <= 0) {
    return 0
  }

  let across = 1
  let down = 0

  if (distance > 0) {
    across = (second.x - first.x) / distance
    down = (second.y - first.y) / distance
  }

  const firstWeight = first.radius ** 2
  const secondWeight = second.radius ** 2
  const firstShare = secondWeight / (firstWeight + secondWeight)
  const secondShare = 1 - firstShare

  first.x -= across * overlap * firstShare
  first.y -= down * overlap * firstShare
  second.x += across * overlap * secondShare
  second.y += down * overlap * secondShare

  return overlap
}

function keepInside(bubble: BubblePlace, width: number, height: number) {
  const room = bubble.radius + SWAY_DISTANCE

  // A bubble too large for the box stays at its start.
  const farthestX = Math.max(width - room, room)
  const farthestY = Math.max(height - room, room)

  bubble.x = keepBetween(bubble.x, room, farthestX)
  bubble.y = keepBetween(bubble.y, room, farthestY)
}
