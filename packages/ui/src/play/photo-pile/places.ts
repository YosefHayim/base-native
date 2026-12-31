export interface PileMeasures {
  stageWidth: number
  stageHeight: number
  printWidth: number
  printHeight: number
  // How small a print is while it lies in the pile.
  restScale: number
}

export interface PrintPlace {
  x: number
  y: number
  degrees: number
}

interface MeasureAsk {
  stageWidth: number
  restWidth: number
}

interface FanAsk {
  position: number
  total: number
  measures: PileMeasures
}

interface HeightAsk {
  order: number
  isOpen: boolean
  // Put back, but still on its way down to the pile.
  isLanding: boolean
  isMotionReduced: boolean
}

const TOP_HEIGHT = 100

export function findHeight({
  order,
  isOpen,
  isLanding,
  isMotionReduced,
}: HeightAsk): number {
  if (isOpen) {
    return TOP_HEIGHT
  }

  // With less motion a print is back at once, so there is no landing.
  if (isLanding && isMotionReduced == false) {
    return TOP_HEIGHT - 1
  }

  return order
}

// Fixed, so a pile looks the same on the server and every time it is drawn.
const PILE_ANGLES = [-8, 6, -3, 9, -6, 2, 7, -9, 4, -2, 5, -7]
const PILE_SHIFTS_X = [-7, 6, 3, -5, 8, -3, -8, 5, 2, -6, 7, -2]
const PILE_SHIFTS_Y = [3, -4, 5, 2, -3, -6, 1, 4, -5, 6, -1, -2]
const PRINT_RATIO = 1.2
const SIDE_ROOM = 12
const FAN_HEIGHT = 1.5
const FAN_STEP = 0.55
const FAN_DEGREES = 24
const FAN_DROP = 0.4
const CLOSE_PULL = 64

export function measurePile({
  stageWidth,
  restWidth,
}: MeasureAsk): PileMeasures {
  const lyingWidth = Math.min(restWidth, stageWidth * 0.5)
  // As high as the fan needs. An open photo grows to fill that.
  const stageHeight = lyingWidth * PRINT_RATIO * FAN_HEIGHT
  const widestOpen = stageWidth - SIDE_ROOM * 2
  const highestOpen = (stageHeight - SIDE_ROOM) / PRINT_RATIO
  const printWidth = Math.min(highestOpen, widestOpen)

  return {
    stageWidth,
    stageHeight,
    printWidth,
    printHeight: printWidth * PRINT_RATIO,
    restScale: lyingWidth / printWidth,
  }
}

export function findPilePlace(position: number): PrintPlace {
  const turn = position % PILE_ANGLES.length

  return {
    x: PILE_SHIFTS_X[turn] ?? 0,
    y: PILE_SHIFTS_Y[turn] ?? 0,
    degrees: PILE_ANGLES[turn] ?? 0,
  }
}

export function findFanPlace({
  position,
  total,
  measures,
}: FanAsk): PrintPlace {
  if (total < 2) {
    return { x: 0, y: 0, degrees: 0 }
  }

  const restWidth = measures.printWidth * measures.restScale
  const restHeight = measures.printHeight * measures.restScale
  const freeWidth = measures.stageWidth - restWidth - SIDE_ROOM * 3
  const wantedWidth = restWidth * FAN_STEP * (total - 1)
  const fanWidth = Math.min(freeWidth, wantedWidth)
  // From -0.5 at the start of the fan to 0.5 at its end.
  const along = position / (total - 1) - 0.5
  const drop = along * along * restHeight * FAN_DROP

  return {
    x: along * fanWidth,
    y: drop - (restHeight * FAN_DROP) / 8,
    degrees: along * FAN_DEGREES,
  }
}

// A drag opens a closed pile and folds an open one, whichever way it goes.
export function readSpread(
  isOpenAtStart: boolean,
  movedAcross: number,
  reach: number,
): number {
  const share = Math.min(Math.abs(movedAcross) / reach, 1)

  if (isOpenAtStart) {
    return 1 - share
  }

  return share
}

export function isPulledFarEnough(movedDown: number): boolean {
  return movedDown >= CLOSE_PULL
}

export function findNeighbour(
  position: number,
  key: string,
  total: number,
): number | null {
  if (key == 'ArrowRight' || key == 'ArrowDown') {
    return Math.min(position + 1, total - 1)
  }

  if (key == 'ArrowLeft' || key == 'ArrowUp') {
    return Math.max(position - 1, 0)
  }

  if (key == 'Home') {
    return 0
  }

  if (key == 'End') {
    return total - 1
  }

  return null
}
