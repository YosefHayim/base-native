import type { PlantBloom, PlantDesign, PlantLeaf } from './habit-garden-plants'

export type HabitStage = 'seed' | 'sprout' | 'leaf' | 'bud' | 'flower'

interface Position {
  x: number
  y: number
}

interface GrownPlant {
  plantDesign: PlantDesign
  growth: number
}

export interface GrownLeaf extends Position {
  side: number
  length: number
  degrees: number
  droopShare: number
}

export interface GrownBloom extends Position {
  neckPath: string
  degrees: number
  budSize: number
  openShare: number
}

// 1 is the day the first flower opens, 2 is the day all of them are open.
export const FULL_GROWTH = 2

export function measureGrowth(days: number, daysToFlower: number): number {
  const daysNeeded = Math.max(daysToFlower, 1)
  const daysKept = Math.max(days, 0)

  return Math.min(daysKept / daysNeeded, FULL_GROWTH)
}

export function pickStage(growth: number): HabitStage {
  if (growth <= 0) {
    return 'seed'
  }

  if (growth < 0.3) {
    return 'sprout'
  }

  if (growth < 0.65) {
    return 'leaf'
  }

  if (growth < 1) {
    return 'bud'
  }

  return 'flower'
}

// How far growth has come from start to end, never below 0 or above 1.
export function shareBetween(growth: number, start: number, end: number) {
  const share = (growth - start) / (end - start)

  return Math.min(Math.max(share, 0), 1)
}

export function blend(from: number, to: number, share: number): number {
  return roundForPage(from + (to - from) * share)
}

// Young plants shoot up, older ones take their time.
export function measureHeight({ plantDesign, growth }: GrownPlant): number {
  const quarterTurn = Math.PI / 2
  const shareToFlower = Math.sin(shareBetween(growth, 0, 1) * quarterTurn)
  const shareAfterFlower = shareBetween(growth, 1, FULL_GROWTH)

  return plantDesign.height * (0.93 * shareToFlower + 0.07 * shareAfterFlower)
}

export function writeStemPath(plant: GrownPlant): string {
  const middle = pickStemMiddle(plant)
  const tip = pickStemTip(plant)

  return `M0 0Q${middle.x} ${middle.y} ${tip.x} ${tip.y}`
}

export function growLeaf(
  leaf: PlantLeaf,
  plant: GrownPlant,
  droopShare: number,
): GrownLeaf {
  const height = measureHeight(plant)
  const leafHeight = leaf.at * plant.plantDesign.height
  // A long leaf waits until the stem stands a little higher.
  const startHeight = leafHeight + leaf.length * 0.2
  const grownShare = shareBetween(
    height,
    startHeight,
    startHeight + leaf.length,
  )
  const place = placeOnStem(plant, leafHeight)
  const openDegrees = blend(YOUNG_LEAF_DEGREES, leaf.degrees, grownShare)
  const droopedDegrees = measureLowestDegrees(leafHeight, leaf.length)

  return {
    ...place,
    side: leaf.side,
    length: roundForPage(leaf.length * grownShare),
    degrees: blend(openDegrees, droopedDegrees, droopShare),
    droopShare,
  }
}

// The first two leaves of every plant. They wither once the real ones are out.
export function growSeedLeaves(
  plant: GrownPlant,
  missedDays: number,
): GrownLeaf[] {
  const keptShare = 1 - shareBetween(plant.growth, 0.35, 0.7)
  const droopShare = shareBetween(missedDays, 0, 1)

  return SEED_LEAVES.map(function growSeedLeaf(leaf) {
    const grownLeaf = growLeaf(leaf, plant, droopShare)

    return { ...grownLeaf, length: roundForPage(grownLeaf.length * keptShare) }
  })
}

// Two young leaves lead the stem up, until the top bud takes their place.
export function growTipLeaves(plant: GrownPlant): GrownLeaf[] {
  const topBloom = plant.plantDesign.blooms.find(function isAtTop(bloom) {
    return bloom.at == 1
  })
  const topOpensAt = topBloom?.opensAt ?? 1

  const appeared = shareBetween(plant.growth, 0.09, 0.3)
  const replaced = shareBetween(
    plant.growth,
    topOpensAt - 0.45,
    topOpensAt - 0.25,
  )
  const length = roundForPage(TIP_LEAF_LENGTH * appeared * (1 - replaced))
  const tip = pickStemTip(plant)

  return [
    { ...tip, side: -1, length, degrees: -52, droopShare: 0 },
    { ...tip, side: 1, length: length * 0.8, degrees: -66, droopShare: 0 },
  ]
}

// Each missed day takes one more leaf, from low to high. The lowest is last: it
// lies close to the ground, where nobody would see it droop.
export function measureDroop(
  missedDays: number,
  leafIndex: number,
  leafCount: number,
): number {
  if (leafIndex == 0) {
    return shareBetween(missedDays, leafCount - 1, leafCount)
  }

  return shareBetween(missedDays, leafIndex - 1, leafIndex)
}

export function growBloom(bloom: PlantBloom, plant: GrownPlant): GrownBloom {
  const { plantDesign, growth } = plant
  const firstBudAt = bloom.opensAt - 0.45
  const opensAfter = bloom.opensAt - 0.08

  const budSize = shareBetween(growth, firstBudAt, opensAfter)
  const openShare = shareBetween(growth, opensAfter, bloom.opensAt)
  const headDegrees =
    bloom.side * blend(bloom.budDegrees, bloom.openDegrees, openShare)

  const start = placeOnStem(plant, bloom.at * plantDesign.height)
  const reach = bloom.neckLength * budSize
  const knee = walk(start, bloom.side * bloom.neckDegrees, reach * 0.62)
  const head = walk(knee, headDegrees, reach * 0.38)

  return {
    x: head.x,
    y: head.y,
    neckPath: `M${start.x} ${start.y}Q${knee.x} ${knee.y} ${head.x} ${head.y}`,
    degrees: headDegrees,
    budSize,
    openShare,
  }
}

const YOUNG_LEAF_DEGREES = -82
const TIP_LEAF_LENGTH = 17

const SEED_LEAVES: readonly PlantLeaf[] = [
  { at: 0.05, side: -1, length: 18, degrees: -28 },
  { at: 0.05, side: 1, length: 18, degrees: -28 },
]

// A leaf hangs as far as it can without its tip going into the ground.
function measureLowestDegrees(leafHeight: number, leafLength: number): number {
  const drop = Math.min(leafHeight / leafLength, 1)
  const degreesToGround = (Math.asin(drop) * 180) / Math.PI

  return Math.min(degreesToGround - 6, 62)
}

function pickStemMiddle(plant: GrownPlant): Position {
  const height = measureHeight(plant)
  const bend = (plant.plantDesign.bend * height) / plant.plantDesign.height

  return { x: roundForPage(-bend), y: roundForPage(height * -0.5) }
}

function pickStemTip(plant: GrownPlant): Position {
  const height = measureHeight(plant)
  const bend = (plant.plantDesign.bend * height) / plant.plantDesign.height

  return { x: roundForPage(bend * 0.6), y: roundForPage(-height) }
}

function placeOnStem(plant: GrownPlant, wantedHeight: number): Position {
  const height = measureHeight(plant)

  if (height == 0) {
    return { x: 0, y: 0 }
  }

  const middle = pickStemMiddle(plant)
  const tip = pickStemTip(plant)
  const share = Math.min(wantedHeight / height, 1)
  const middleWeight = 2 * share * (1 - share)
  const tipWeight = share * share

  return {
    x: roundForPage(middle.x * middleWeight + tip.x * tipWeight),
    y: roundForPage(middle.y * middleWeight + tip.y * tipWeight),
  }
}

// 0 degrees is straight up, 90 is to the right.
function walk(from: Position, degrees: number, distance: number): Position {
  const radians = (degrees * Math.PI) / 180

  return {
    x: roundForPage(from.x + Math.sin(radians) * distance),
    y: roundForPage(from.y - Math.cos(radians) * distance),
  }
}

// Short numbers keep the server's page and the browser's first drawing equal.
function roundForPage(length: number): number {
  return Math.round(length * 100) / 100
}
