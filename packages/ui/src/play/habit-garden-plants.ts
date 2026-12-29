export type HabitPlantKind = 'poppy' | 'bellflower' | 'daisy' | 'tulip'

type Side = 1 | -1

// `at` is the height on the grown stem, from 0 at the ground to 1 at the top.
export interface PlantLeaf {
  at: number
  side: Side
  length: number
  degrees: number
}

export interface PlantBloom {
  at: number
  side: Side
  size: number
  neckLength: number
  neckDegrees: number
  budDegrees: number
  openDegrees: number
  opensAt: number
}

export interface LeafShape {
  upper: string
  lower: string
  veins: string
}

interface Petal {
  degrees: number
  length: number
  isBehind: boolean
}

export interface FlowerShape {
  petal: string
  petalLine: string
  petals: readonly Petal[]
  // A flower seen from above is flattened, one seen from the side is not.
  openFlatness: number
  hasCone: boolean
  openCupSize: number
}

export interface PlantDesign {
  height: number
  bend: number
  leafShape: LeafShape
  leaves: readonly PlantLeaf[]
  blooms: readonly PlantBloom[]
  flower: FlowerShape
}

// Leaves are drawn 100 long, from the stem at 0,0 to the right. Petals are drawn
// 100 high, from the stem at 0,0 upwards.
export const roundLeaf: LeafShape = {
  upper: 'M0 0C12 -36 62 -38 100 12Q46 -9 0 0Z',
  lower: 'M0 0C20 20 64 30 100 12Q46 -9 0 0Z',
  veins:
    'M0 0Q46 -9 100 12M20 -3L36 -22M42 -4L60 -20M64 0L80 -9M20 -3L38 12M42 -4L62 15M64 0L82 14',
}

const lobedLeaf: LeafShape = {
  upper:
    'M0 0L12 -3C14 -16 22 -26 33 -30C32 -20 34 -13 40 -9C45 -21 54 -28 65 -29C63 -19 65 -12 70 -7C78 -13 88 -10 100 8Q48 -8 0 0Z',
  lower:
    'M0 0L12 2C16 14 24 22 37 23C35 15 37 9 42 5C49 15 59 21 71 19C69 13 71 9 75 6C83 11 91 11 100 8Q48 -8 0 0Z',
  veins:
    'M0 0Q48 -8 100 8M14 -2L30 -22M42 -4L60 -22M14 -2L31 17M42 -4L63 14M72 0L84 -5',
}

const bladeLeaf: LeafShape = {
  upper: 'M0 0C22 -20 68 -22 100 20Q50 -9 0 0Z',
  lower: 'M0 0C24 12 66 16 100 20Q50 -9 0 0Z',
  veins: 'M0 0Q50 -9 100 20M10 -4Q50 -17 84 6M12 3Q50 1 84 14',
}

const poppy: PlantDesign = {
  height: 128,
  bend: 9,
  leafShape: lobedLeaf,
  leaves: [
    { at: 0.06, side: 1, length: 50, degrees: -22 },
    { at: 0.1, side: -1, length: 54, degrees: -30 },
    { at: 0.27, side: 1, length: 42, degrees: -38 },
    { at: 0.42, side: -1, length: 32, degrees: -44 },
  ],
  blooms: [
    {
      at: 0.5,
      side: -1,
      size: 21,
      neckLength: 46,
      neckDegrees: 30,
      budDegrees: 150,
      openDegrees: 14,
      opensAt: 2,
    },
    {
      at: 0.3,
      side: 1,
      size: 27,
      neckLength: 66,
      neckDegrees: 26,
      budDegrees: 145,
      openDegrees: 16,
      opensAt: 1.5,
    },
    {
      at: 1,
      side: 1,
      size: 37,
      neckLength: 24,
      neckDegrees: 6,
      budDegrees: 155,
      openDegrees: 8,
      opensAt: 1,
    },
  ],
  flower: {
    petal:
      'M0 0C-26 -14 -56 -48 -48 -84C-42 -99 -22 -94 -8 -99C10 -103 36 -98 46 -86C56 -50 26 -14 0 0Z',
    petalLine: 'M0 -14L-3 -52M0 -14L-19 -44M0 -14L17 -46',
    petals: [
      { degrees: -20, length: 1, isBehind: true },
      { degrees: 24, length: 1, isBehind: true },
      { degrees: -58, length: 0.92, isBehind: false },
      { degrees: 60, length: 0.92, isBehind: false },
      { degrees: 3, length: 0.8, isBehind: false },
    ],
    openFlatness: 1,
    hasCone: false,
    openCupSize: 0,
  },
}

const bellflower: PlantDesign = {
  height: 172,
  bend: -13,
  leafShape: roundLeaf,
  leaves: [
    { at: 0.05, side: -1, length: 44, degrees: -20 },
    { at: 0.13, side: 1, length: 42, degrees: -26 },
    { at: 0.26, side: -1, length: 33, degrees: -32 },
    { at: 0.38, side: 1, length: 26, degrees: -36 },
    { at: 0.5, side: -1, length: 19, degrees: -40 },
  ],
  blooms: [
    {
      at: 1,
      side: -1,
      size: 17,
      neckLength: 7,
      neckDegrees: 20,
      budDegrees: 24,
      openDegrees: 58,
      opensAt: 2,
    },
    makeBell(0.94, 1, 1.9),
    makeBell(0.87, -1, 1.7),
    makeBell(0.79, 1, 1.5),
    makeBell(0.71, -1, 1.25),
    makeBell(0.62, 1, 1),
    makeBell(0.54, -1, 1),
  ],
  flower: {
    petal:
      'M0 0C-20 -4 -25 -34 -21 -62C-19 -78 -8 -90 0 -104C8 -90 19 -78 21 -62C25 -34 20 -4 0 0Z',
    petalLine: 'M0 -12L0 -88',
    petals: [
      { degrees: -13, length: 0.92, isBehind: true },
      { degrees: 13, length: 0.92, isBehind: true },
      { degrees: -24, length: 0.96, isBehind: false },
      { degrees: 24, length: 0.96, isBehind: false },
      { degrees: 0, length: 1, isBehind: false },
    ],
    openFlatness: 1,
    hasCone: false,
    openCupSize: 0.5,
  },
}

const daisy: PlantDesign = {
  height: 138,
  bend: 6,
  leafShape: roundLeaf,
  leaves: [
    { at: 0.05, side: 1, length: 48, degrees: -18 },
    { at: 0.14, side: -1, length: 46, degrees: -28 },
    { at: 0.32, side: 1, length: 34, degrees: -36 },
    { at: 0.5, side: -1, length: 26, degrees: -42 },
  ],
  blooms: [
    {
      at: 0.56,
      side: -1,
      size: 20,
      neckLength: 40,
      neckDegrees: 34,
      budDegrees: 10,
      openDegrees: 18,
      opensAt: 2,
    },
    {
      at: 0.38,
      side: 1,
      size: 23,
      neckLength: 52,
      neckDegrees: 36,
      budDegrees: 12,
      openDegrees: 20,
      opensAt: 1.5,
    },
    {
      at: 1,
      side: 1,
      size: 33,
      neckLength: 10,
      neckDegrees: 2,
      budDegrees: 4,
      openDegrees: 7,
      opensAt: 1,
    },
  ],
  flower: {
    petal:
      'M0 0C-12 -26 -19 -72 -11 -95Q-5 -101 0 -95Q5 -101 11 -95C19 -72 12 -26 0 0Z',
    petalLine: 'M-4 -34L-5 -84M4 -34L5 -84',
    petals: [
      { degrees: 0, length: 1, isBehind: true },
      { degrees: -30, length: 1, isBehind: true },
      { degrees: 30, length: 1, isBehind: true },
      { degrees: -60, length: 1, isBehind: true },
      { degrees: 60, length: 1, isBehind: true },
      { degrees: -90, length: 1, isBehind: false },
      { degrees: 90, length: 1, isBehind: false },
      { degrees: -120, length: 1, isBehind: false },
      { degrees: 120, length: 1, isBehind: false },
      { degrees: -150, length: 1, isBehind: false },
      { degrees: 150, length: 1, isBehind: false },
      { degrees: 180, length: 1, isBehind: false },
    ],
    openFlatness: 0.5,
    hasCone: true,
    openCupSize: 0,
  },
}

const tulip: PlantDesign = {
  height: 122,
  bend: -5,
  leafShape: bladeLeaf,
  leaves: [
    { at: 0.01, side: 1, length: 92, degrees: -66 },
    { at: 0.02, side: -1, length: 80, degrees: -58 },
    { at: 0.18, side: 1, length: 56, degrees: -64 },
  ],
  blooms: [
    {
      at: 0.12,
      side: -1,
      size: 28,
      neckLength: 76,
      neckDegrees: 24,
      budDegrees: 10,
      openDegrees: 14,
      opensAt: 2,
    },
    {
      at: 0.16,
      side: 1,
      size: 31,
      neckLength: 70,
      neckDegrees: 32,
      budDegrees: 16,
      openDegrees: 20,
      opensAt: 1.5,
    },
    {
      at: 1,
      side: 1,
      size: 42,
      neckLength: 8,
      neckDegrees: -2,
      budDegrees: 0,
      openDegrees: 3,
      opensAt: 1,
    },
  ],
  flower: {
    petal:
      'M0 0C-34 -6 -46 -52 -26 -82C-18 -93 -6 -95 0 -104C6 -95 18 -93 26 -82C46 -52 34 -6 0 0Z',
    petalLine: 'M0 -14L0 -84M-6 -18Q-22 -50 -10 -80M6 -18Q22 -50 10 -80',
    petals: [
      { degrees: -9, length: 0.96, isBehind: true },
      { degrees: 9, length: 0.96, isBehind: true },
      { degrees: -21, length: 0.98, isBehind: false },
      { degrees: 21, length: 0.98, isBehind: false },
      { degrees: 0, length: 0.9, isBehind: false },
    ],
    openFlatness: 1,
    hasCone: false,
    openCupSize: 0,
  },
}

const PLANT_KINDS: readonly HabitPlantKind[] = [
  'poppy',
  'bellflower',
  'daisy',
  'tulip',
]

export function pickPlantKind(habitIndex: number): HabitPlantKind {
  return PLANT_KINDS[habitIndex % PLANT_KINDS.length] ?? 'poppy'
}

export function pickPlantDesign(kind: HabitPlantKind): PlantDesign {
  switch (kind) {
    case 'poppy':
      return poppy

    case 'bellflower':
      return bellflower

    case 'daisy':
      return daisy

    case 'tulip':
      return tulip
  }
}

// Bells hang from the stem, the lowest open first.
function makeBell(at: number, side: Side, opensAt: number): PlantBloom {
  return {
    at,
    side,
    size: 27 - at * 8,
    neckLength: 15,
    neckDegrees: 62,
    budDegrees: 100,
    openDegrees: 142,
    opensAt,
  }
}
