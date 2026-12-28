interface Point {
  x: number
  y: number
}

interface Curve {
  start: Point
  // Where the thread points when it leaves, and when it arrives.
  leaves: Point
  arrives: Point
  end: Point
}

interface Part {
  from: number
  until: number
}

// Counted from the middle of the button, for a button at the top right. Every
// other place is the same drawing in a mirror.
export interface ThreadRoom {
  // How large the three lines are. 1 is a drawing of 24 points.
  scale: number
  menuLeft: number
  menuRight: number
  menuTop: number
  menuHeight: number
}

export interface ThreadPicture {
  // The thread itself, drawn with one pen.
  thread: string
  // What the loop of the thread goes around.
  inside: string
  // The edges of the loop. The rows are only seen in here.
  left: number
  right: number
  top: number
  bottom: number
  // From 0 to 1: how solid the inside is. It hides the page before a row shows.
  solid: number
  // From 0 to 1: how far the menu has come down.
  lowered: number
}

// Half a line, the gap between two lines and half the cross, at 24 points.
const HALF_LINE = 9
const LINE_GAP = 5.5
export const HALF_CROSS = 6.5

export const MENU_CORNER = 24
const CURVE_STEPS = 40

// The three lines are one thread, wound up. Pulled out, its loop is the edge of
// the menu, and its two ends cross in the button.
export function drawThread(progress: number, room: ThreadRoom): ThreadPicture {
  const { scale, menuLeft, menuRight, menuTop, menuHeight } = room
  const half = HALF_LINE * scale
  const gap = LINE_GAP * scale
  const cross = HALF_CROSS * scale

  const joined = glide(progress, { from: 0, until: 0.16 })
  const crossed = glide(progress, { from: 0.08, until: 0.56 })
  const widened = settle(progress, { from: 0.1, until: 0.84 })
  const sunk = glide(progress, { from: 0.14, until: 0.66 })
  const lowered = settle(progress, { from: 0.14, until: 1 })

  const firstEnd = betweenPoints(
    { x: -half, y: -gap },
    { x: -cross, y: -cross },
    crossed,
  )
  const firstExit = betweenPoints(
    { x: half, y: -gap },
    { x: cross, y: cross },
    crossed,
  )
  const lastEntry = betweenPoints(
    { x: -half, y: 0 },
    { x: -cross, y: cross },
    crossed,
  )
  const lastEnd = betweenPoints(
    { x: half, y: 0 },
    { x: cross, y: -cross },
    crossed,
  )

  const right = between(half + gap, menuRight, crossed)
  const left = between(-half - gap / 2, menuLeft, widened)
  const top = between(0, menuTop, sunk)
  const bottom = between(gap, menuTop + menuHeight, lowered)
  const rightStart = between(0, menuTop + 8, crossed)
  // Far enough away for one long curve from the cross down to the edge.
  const topStart = between(-half, -cross - 84, crossed)

  // A loop of thread hangs round while it falls, and squares up when it is there.
  const roundness = MENU_CORNER + 30 * Math.sin(Math.PI * lowered)
  const mostRound = Math.min(roundness, (right - left) / 2)
  const rightCorner = Math.min(
    between(gap, mostRound, lowered),
    bottom - rightStart,
  )
  const upperLeftCorner = Math.min(
    between(gap / 2, MENU_CORNER, widened),
    Math.abs(bottom - top) / 2,
  )
  const lowerLeftCorner = Math.min(
    between(gap / 2, mostRound, widened),
    Math.abs(bottom - top) - upperLeftCorner,
  )

  const rightTurn = [
    ...sampleCurve({
      start: firstExit,
      leaves: readDirection(firstEnd, firstExit),
      arrives: { x: 0, y: 1 },
      end: { x: right, y: rightStart },
    }),
    ...sampleCurve({
      start: { x: right, y: bottom - rightCorner },
      leaves: { x: 0, y: 1 },
      arrives: { x: -1, y: 0 },
      end: { x: right - rightCorner, y: bottom },
    }),
  ]
  const leftTurn = [
    ...sampleCurve({
      start: { x: left + lowerLeftCorner, y: bottom },
      leaves: { x: -1, y: 0 },
      arrives: { x: 0, y: -1 },
      end: { x: left, y: bottom - lowerLeftCorner },
    }),
    ...sampleCurve({
      start: { x: left, y: top + upperLeftCorner },
      leaves: { x: 0, y: -1 },
      arrives: { x: 1, y: 0 },
      end: { x: left + upperLeftCorner, y: top },
    }),
    ...sampleCurve({
      start: { x: Math.max(topStart, left + upperLeftCorner), y: top },
      leaves: { x: 1, y: 0 },
      arrives: readDirection(lastEntry, lastEnd),
      end: lastEntry,
    }),
  ]

  const loop = drawThrough([...rightTurn, ...leftTurn])
  const thread = drawJoinedLines({
    firstLine: [firstEnd, firstExit],
    rightTurn,
    leftTurn,
    lastLine: [lastEntry, lastEnd],
    joined,
  })

  const solid = glide(progress, { from: 0.14, until: 0.32 })

  return {
    thread,
    inside: `${loop}Z`,
    left,
    right,
    top,
    bottom,
    solid,
    lowered,
  }
}

// The three lines in the button. They look the same whatever menu they become.
export function drawClosedThread(scale: number): string {
  const { thread } = drawThread(0, {
    scale,
    menuLeft: 0,
    menuRight: 0,
    menuTop: 0,
    menuHeight: 0,
  })

  return thread
}

// 1.5 at 24 points. A larger drawing gets a slightly stronger line.
export function readPenWidth(scale: number): number {
  return 1.5 + (scale - 1) * 0.6
}

interface ThreadParts {
  firstLine: Point[]
  rightTurn: Point[]
  leftTurn: Point[]
  lastLine: Point[]
  // From 0 to 1: how much of the turns is drawn.
  joined: number
}

// The turns grow out of the lines until they meet. From then on it is one line,
// from one end of the cross to the other.
function drawJoinedLines(parts: ThreadParts): string {
  const { firstLine, rightTurn, leftTurn, lastLine, joined } = parts

  if (joined == 1) {
    return drawThrough([...firstLine, ...rightTurn, ...leftTurn, ...lastLine])
  }

  const upperLine = [...firstLine, ...takeStart(rightTurn, joined / 2)]
  const lowestLine = [
    ...takeEnd(rightTurn, joined / 2),
    ...takeStart(leftTurn, joined / 2),
  ]
  const middleLine = [...takeEnd(leftTurn, joined / 2), ...lastLine]

  return [upperLine, lowestLine, middleLine].map(drawThrough).join('')
}

// One part of the way, with a soft start and a long calm end.
function settle(progress: number, part: Part): number {
  const share = readShare(progress, part)

  return 1 - (1 - share) ** 4 * (1 + 4 * share)
}

// The same with a start and an end that are equally soft.
export function glide(progress: number, part: Part): number {
  const share = readShare(progress, part)

  return share * share * (3 - 2 * share)
}

function readShare(progress: number, { from, until }: Part): number {
  const share = (progress - from) / (until - from)

  return Math.min(Math.max(share, 0), 1)
}

function between(start: number, end: number, share: number): number {
  return start + (end - start) * share
}

function betweenPoints(start: Point, end: Point, share: number): Point {
  return {
    x: between(start.x, end.x, share),
    y: between(start.y, end.y, share),
  }
}

function drawThrough(points: readonly Point[]): string {
  const steps = points.map(function writeStep({ x, y }) {
    return `${x.toFixed(2)} ${y.toFixed(2)}`
  })

  return `M${steps.join('L')}`
}

function takeStart(points: readonly Point[], share: number): Point[] {
  const wantedLength = measureLength(points) * share
  const taken: Point[] = []
  let length = 0

  for (const [order, point] of points.entries()) {
    const lastPoint = points[order - 1] ?? point
    const step = Math.hypot(point.x - lastPoint.x, point.y - lastPoint.y)

    if (length + step > wantedLength) {
      const stepShare = (wantedLength - length) / step

      return [...taken, betweenPoints(lastPoint, point, stepShare)]
    }

    length += step
    taken.push(point)
  }

  return taken
}

function takeEnd(points: readonly Point[], share: number): Point[] {
  const fromTheEnd = [...points].reverse()

  return takeStart(fromTheEnd, share).reverse()
}

function measureLength(points: readonly Point[]): number {
  let length = 0

  for (const [order, point] of points.entries()) {
    const lastPoint = points[order - 1] ?? point

    length += Math.hypot(point.x - lastPoint.x, point.y - lastPoint.y)
  }

  return length
}

function readDirection(from: Point, to: Point): Point {
  const length = Math.hypot(to.x - from.x, to.y - from.y)

  return { x: (to.x - from.x) / length, y: (to.y - from.y) / length }
}

// Close to a quarter of a circle when the two directions stand square.
function sampleCurve({ start, leaves, arrives, end }: Curve): Point[] {
  const reach = Math.hypot(end.x - start.x, end.y - start.y) * 0.39
  const afterStart = {
    x: start.x + leaves.x * reach,
    y: start.y + leaves.y * reach,
  }
  const beforeEnd = {
    x: end.x - arrives.x * reach,
    y: end.y - arrives.y * reach,
  }
  const points: Point[] = []

  for (let step = 0; step <= CURVE_STEPS; step += 1) {
    const share = step / CURVE_STEPS
    const firstHalf = betweenPoints(start, afterStart, share)
    const middle = betweenPoints(afterStart, beforeEnd, share)
    const lastHalf = betweenPoints(beforeEnd, end, share)
    const early = betweenPoints(firstHalf, middle, share)
    const late = betweenPoints(middle, lastHalf, share)

    points.push(betweenPoints(early, late, share))
  }

  return points
}
