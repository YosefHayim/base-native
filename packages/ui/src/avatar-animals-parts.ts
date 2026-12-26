import { pickTrait } from './avatar-traits'

// Every shape is drawn around a middle line at x 0; y runs from 0 to 96.
export type ShapeColor = 'coat' | 'marking' | 'pale' | 'ink' | 'light'

export interface AnimalShape {
  path: string
  color: ShapeColor
  opacity: number
  // 0 fills the shape, anything else draws a line of that thickness.
  thickness: number
}

// The right ear. The left one is its mirror image.
interface AnimalEar {
  path: string
  innerPath: string
  color: ShapeColor
  innerColor: ShapeColor
  isInFront: boolean
  // The point it turns around, and how far it can turn, in degrees.
  rootX: number
  rootY: number
  largestTurn: number
}

export type Marking =
  'none' | 'patch' | 'blaze' | 'cheeks' | 'stripes' | 'brows'

export type Coat = 'main' | 'second' | 'light' | 'ink'

export interface Animal {
  name: string
  coats: Coat[]
  markings: Marking[]
  eyeLine: number
  // From the middle line to each eye.
  eyeDistance: number
  // Only for the animals that can have cheeks as a marking.
  cheeks?: { distance: number; line: number }
  headTop: number
  headPath: string
  // The side of the head turned away from the light.
  shadePath: string
  ear: AnimalEar | null
  // Only for an animal with a pale chest.
  chestPath?: string
  behindHead: AnimalShape[]
  face: AnimalShape[]
}

function fillShape(path: string, color: ShapeColor): AnimalShape {
  return { path, color, opacity: 1, thickness: 0 }
}

function drawLine(path: string, color: ShapeColor): AnimalShape {
  return { path, color, opacity: 1, thickness: 4 }
}

const EVERY_COAT: Coat[] = ['main', 'second', 'light']
const COLORED_COATS: Coat[] = ['main', 'second']

const CAT: Animal = {
  name: 'cat',
  coats: EVERY_COAT,
  markings: ['none', 'patch', 'blaze', 'stripes', 'brows'],
  eyeLine: 53,
  eyeDistance: 14,
  headTop: 28,
  headPath:
    'M0 28C20 28 32 39 32 56C32 73 18 83 0 83S-32 73-32 56C-32 39-20 28 0 28Z',
  shadePath:
    'M0 28C20 28 32 39 32 56C32 73 18 83 0 83C15 79 22 69 22 56C22 42 14 31 0 28Z',
  ear: {
    path: 'M5 34L23 12Q28 8 29 14L30 46Z',
    innerPath: 'M15 32L24 20L27 40Z',
    color: 'coat',
    innerColor: 'ink',
    isInFront: false,
    rootX: 20,
    rootY: 38,
    largestTurn: 9,
  },
  behindHead: [],
  face: [
    fillShape(
      'M0 64C4 60 16 61 16 69C16 77 7 79 0 79S-16 77-16 69C-16 61-4 60 0 64Z',
      'pale',
    ),
    fillShape('M-5 61Q0 59 5 61Q4 66 0 67Q-4 66-5 61Z', 'ink'),
    drawLine('M-8 71Q-4 75 0 70Q4 75 8 71', 'ink'),
    drawLine('M25 65L38 62M25 71L37 73M-25 65L-38 62M-25 71L-37 73', 'ink'),
  ],
}

const BEAR: Animal = {
  name: 'bear',
  coats: EVERY_COAT,
  markings: ['none', 'patch', 'blaze', 'brows'],
  eyeLine: 49,
  eyeDistance: 15,
  headTop: 23,
  headPath:
    'M0 23C21 23 33 36 33 54C33 72 20 83 0 83S-33 72-33 54C-33 36-21 23 0 23Z',
  shadePath:
    'M0 23C21 23 33 36 33 54C33 72 20 83 0 83C15 79 23 68 23 54C23 39 15 27 0 23Z',
  ear: {
    path: 'M12 27a12 12 0 1 0 24 0a12 12 0 1 0-24 0Z',
    innerPath: 'M18 27a6 6 0 1 0 12 0a6 6 0 1 0-12 0Z',
    color: 'coat',
    innerColor: 'ink',
    isInFront: false,
    rootX: 18,
    rootY: 40,
    largestTurn: 6,
  },
  behindHead: [],
  face: [
    fillShape('M-17 67a17 12.5 0 1 0 34 0a17 12.5 0 1 0-34 0Z', 'pale'),
    fillShape('M-8 60Q0 55 8 60Q7 68 0 68Q-7 68-8 60Z', 'ink'),
    drawLine('M-6 73Q0 76 6 73', 'ink'),
  ],
}

const FOX: Animal = {
  name: 'fox',
  coats: COLORED_COATS,
  markings: ['none', 'blaze', 'stripes', 'brows'],
  eyeLine: 53,
  eyeDistance: 13,
  headTop: 30,
  headPath:
    'M0 30C14 30 24 34 28 46L38 62Q22 67 13 78Q6 87 0 87T-13 78Q-22 67-38 62L-28 46C-24 34-14 30 0 30Z',
  shadePath:
    'M0 30C14 30 24 34 28 46L38 62Q22 67 13 78Q6 87 0 87C8 74 19 64 19 52C19 42 12 32 0 30Z',
  ear: {
    path: 'M4 38L21 11Q25 6 27 12L30 50Z',
    innerPath: 'M15 26L22 15Q25 11 25.5 16L27.5 37Z',
    color: 'coat',
    innerColor: 'ink',
    isInFront: false,
    rootX: 20,
    rootY: 40,
    largestTurn: 9,
  },
  behindHead: [],
  face: [
    fillShape(
      'M38 62C24 57 9 62 0 74C-9 62-24 57-38 62Q-22 67-13 78Q-6 87 0 87T13 78Q22 67 38 62Z',
      'pale',
    ),
    fillShape('M-7 78Q0 73 7 78Q6 87 0 87Q-6 87-7 78Z', 'ink'),
  ],
}

const OWL: Animal = {
  name: 'owl',
  coats: COLORED_COATS,
  markings: ['none', 'stripes', 'blaze'],
  eyeLine: 50,
  eyeDistance: 15,
  headTop: 22,
  headPath:
    'M0 22C8 22 12 22 17 19Q24 15 28 9Q34 19 34 32C36 40 36 46 36 54C36 74 20 86 0 86S-36 74-36 54C-36 46-36 40-34 32Q-34 19-28 9Q-24 15-17 19C-12 22-8 22 0 22Z',
  shadePath:
    'M28 9Q34 19 34 32C36 40 36 46 36 54C36 74 20 86 0 86C16 81 26 70 26 54C26 40 24 28 28 9Z',
  ear: null,
  behindHead: [],
  face: [
    fillShape(
      'M0 42C6 32 32 32 32 51C32 66 10 71 0 60C-10 71-32 66-32 51C-32 32-6 32 0 42Z',
      'pale',
    ),
    fillShape('M-6.5 57Q0 51 6.5 57Q5 67 0 73Q-5 67-6.5 57Z', 'ink'),
  ],
}

const RABBIT: Animal = {
  name: 'rabbit',
  coats: EVERY_COAT,
  markings: ['none', 'patch', 'blaze', 'cheeks'],
  cheeks: { distance: 20, line: 71 },
  eyeLine: 59,
  eyeDistance: 14,
  headTop: 39,
  headPath:
    'M0 39C18 39 28 48 28 63C28 77 16 86 0 86S-28 77-28 63C-28 48-18 39 0 39Z',
  shadePath:
    'M0 39C18 39 28 48 28 63C28 77 16 86 0 86C13 82 19 74 19 63C19 51 12 42 0 39Z',
  ear: {
    path: 'M3 46C0 26 3 4 12 4S25 26 21 50Z',
    innerPath: 'M9 42C7 26 9 12 12.500 12S19 26 16 42Z',
    color: 'coat',
    innerColor: 'marking',
    isInFront: false,
    rootX: 12,
    rootY: 44,
    largestTurn: 16,
  },
  behindHead: [],
  face: [
    fillShape(
      'M0 69C4 65 15 66 15 73C15 80 7 82 0 82S-15 80-15 73C-15 66-4 65 0 69Z',
      'pale',
    ),
    fillShape('M-5 66Q0 64 5 66Q4 70 0 72Q-4 70-5 66Z', 'ink'),
    drawLine('M0 71V74M-6 77Q-3 78 0 75Q3 78 6 77', 'ink'),
  ],
}

const DOG: Animal = {
  name: 'dog',
  coats: EVERY_COAT,
  markings: ['none', 'patch', 'blaze', 'brows'],
  eyeLine: 46,
  eyeDistance: 13,
  headTop: 21,
  headPath:
    'M0 21C18 21 28 31 28 48C28 72 18 84 0 84S-28 72-28 48C-28 31-18 21 0 21Z',
  shadePath:
    'M0 21C18 21 28 31 28 48C28 72 18 84 0 84C12 78 19 66 19 48C19 35 12 25 0 21Z',
  ear: {
    path: 'M13 23C27 17 39 27 41 44C43 60 38 70 32 70C25 70 26 57 23 46C21 37 18 30 13 23Z',
    innerPath: '',
    color: 'marking',
    innerColor: 'ink',
    isInFront: true,
    rootX: 18,
    rootY: 26,
    largestTurn: -12,
  },
  behindHead: [],
  face: [
    fillShape(
      'M0 58C6 55 18 58 18 68C18 78 9 81 0 81S-18 78-18 68C-18 58-6 55 0 58Z',
      'pale',
    ),
    fillShape('M-8.5 60Q0 56 8.5 60Q7.5 68 0 68Q-7.5 68-8.5 60Z', 'ink'),
    drawLine('M0 67V72M-9 72Q-4 77 0 72Q4 77 9 72', 'ink'),
  ],
}

const DEER: Animal = {
  name: 'deer',
  coats: COLORED_COATS,
  markings: ['none', 'blaze', 'stripes'],
  eyeLine: 54,
  eyeDistance: 14,
  headTop: 32,
  headPath:
    'M0 32C15 32 23 40 23 51C23 62 16 66 14 76C12 84 7 88 0 88S-12 84-14 76C-16 66-23 62-23 51C-23 40-15 32 0 32Z',
  shadePath:
    'M0 32C15 32 23 40 23 51C23 62 16 66 14 76C12 84 7 88 0 88C5 78 14 64 14 51C14 42 9 35 0 32Z',
  ear: {
    path: 'M16 43C22 32 34 28 43 31C41 42 31 51 19 51Z',
    innerPath: 'M23 44C27 38 33 35 38 35C36 41 30 45 23 44Z',
    color: 'coat',
    innerColor: 'pale',
    isInFront: false,
    rootX: 18,
    rootY: 46,
    largestTurn: 14,
  },
  behindHead: [
    {
      path: 'M8 36C8 26 22 27 23 9M15 25C12 21 11 16 12 10M-8 36C-8 26-22 27-23 9M-15 25C-12 21-11 16-12 10',
      color: 'ink',
      opacity: 1,
      thickness: 5,
    },
  ],
  face: [
    fillShape(
      'M0 70C6 70 13 72 13 78C12 85 6 88 0 88S-12 85-13 78C-13 72-6 70 0 70Z',
      'pale',
    ),
    fillShape('M-8 74Q0 69 8 74Q7 82 0 82Q-7 82-8 74Z', 'ink'),
  ],
}

const KOALA: Animal = {
  name: 'koala',
  coats: COLORED_COATS,
  markings: ['none', 'cheeks', 'brows', 'stripes'],
  cheeks: { distance: 19, line: 66 },
  eyeLine: 50,
  eyeDistance: 18,
  headTop: 25,
  headPath:
    'M0 25C19 25 29 37 29 55C29 73 18 83 0 83S-29 73-29 55C-29 37-19 25 0 25Z',
  shadePath:
    'M0 25C19 25 29 37 29 55C29 73 18 83 0 83C14 79 20 69 20 55C20 41 13 29 0 25Z',
  ear: {
    path: 'M12 38a17 17 0 1 0 34 0a17 17 0 1 0-34 0Z',
    innerPath: 'M20 39a10 10 0 1 0 20 0a10 10 0 1 0-20 0Z',
    color: 'coat',
    innerColor: 'pale',
    isInFront: false,
    rootX: 20,
    rootY: 44,
    largestTurn: 8,
  },
  behindHead: [],
  face: [
    fillShape('M-7 61C-7 51 7 51 7 61C7 68 5 72 0 72S-7 68-7 61Z', 'ink'),
    drawLine('M-7 76Q0 79 7 76', 'ink'),
  ],
}

const PENGUIN: Animal = {
  name: 'penguin',
  coats: ['ink'],
  markings: ['none', 'stripes'],
  eyeLine: 46,
  eyeDistance: 12,
  headTop: 16,
  headPath:
    'M0 16C18 16 30 28 30 47C30 67 18 79 0 79S-30 67-30 47C-30 28-18 16 0 16Z',
  shadePath:
    'M0 16C18 16 30 28 30 47C30 67 18 79 0 79C14 75 21 63 21 47C21 32 13 20 0 16Z',
  ear: null,
  chestPath: 'M-20 100C-20 84-12 78 0 78S20 84 20 100Z',
  behindHead: [],
  face: [
    fillShape(
      'M0 47C1 26 25 26 25 45C25 62 13 73 0 73S-25 62-25 45C-25 26-1 26 0 47Z',
      'pale',
    ),
    fillShape('M-8 53Q0 47 8 53Q6 62 0 69Q-6 62-8 53Z', 'marking'),
  ],
}

const FROG: Animal = {
  name: 'frog',
  coats: COLORED_COATS,
  markings: ['none', 'cheeks'],
  cheeks: { distance: 28, line: 55 },
  eyeLine: 31,
  eyeDistance: 20,
  headTop: 36,
  headPath:
    'M0 36C24 36 40 45 40 61C40 76 23 84 0 84S-40 76-40 61C-40 45-24 36 0 36Z',
  shadePath:
    'M0 36C24 36 40 45 40 61C40 76 23 84 0 84C18 81 30 73 30 61C30 48 18 39 0 36Z',
  ear: null,
  behindHead: [
    fillShape(
      'M6 31a14 14 0 1 0 28 0a14 14 0 1 0-28 0ZM-34 31a14 14 0 1 0 28 0a14 14 0 1 0-28 0Z',
      'coat',
    ),
  ],
  face: [
    fillShape(
      'M10.500 31a9.500 9.500 0 1 0 19 0a9.500 9.500 0 1 0-19 0ZM-29.500 31a9.500 9.500 0 1 0 19 0a9.500 9.500 0 1 0-19 0Z',
      'light',
    ),
    drawLine('M-5 52h.1M5 52h.1', 'ink'),
    drawLine('M-25 63Q0 74 25 63', 'ink'),
  ],
}

const TIGER: Animal = {
  name: 'tiger',
  coats: EVERY_COAT,
  markings: ['none', 'patch', 'brows'],
  eyeLine: 51,
  eyeDistance: 14,
  headTop: 23,
  headPath:
    'M0 23C20 23 32 34 32 50L37 64L29 68C24 79 13 84 0 84S-24 79-29 68L-37 64L-32 50C-32 34-20 23 0 23Z',
  shadePath:
    'M0 23C20 23 32 34 32 50L37 64L29 68C24 79 13 84 0 84C14 79 22 68 22 52C22 38 14 27 0 23Z',
  ear: {
    path: 'M13 27a11 11 0 1 0 22 0a11 11 0 1 0-22 0Z',
    innerPath: 'M18.500 27a5.500 5.500 0 1 0 11 0a5.500 5.500 0 1 0-11 0Z',
    color: 'coat',
    innerColor: 'ink',
    isInFront: false,
    rootX: 18,
    rootY: 38,
    largestTurn: 6,
  },
  behindHead: [],
  face: [
    fillShape(
      'M0 63C5 58 19 60 19 70C19 79 8 81 0 81S-19 79-19 70C-19 60-5 58 0 63Z',
      'pale',
    ),
    fillShape('M-7 60Q0 57 7 60Q5 67 0 68Q-5 67-7 60Z', 'ink'),
    drawLine('M-8 72Q-4 76 0 71Q4 76 8 72', 'ink'),
    fillShape(
      'M-3 23H3L0 40ZM-14 25L-8 23.5L-7 36ZM14 25L8 23.5L7 36ZM32 47L33 54L22 54ZM35 60L36 65L31 68L22 63ZM-32 47L-33 54L-22 54ZM-35 60L-36 65L-31 68L-22 63Z',
      'ink',
    ),
  ],
}

const ELEPHANT: Animal = {
  name: 'elephant',
  coats: COLORED_COATS,
  markings: ['none', 'brows', 'stripes'],
  eyeLine: 46,
  eyeDistance: 14,
  headTop: 20,
  headPath:
    'M0 20C16 20 24 30 24 45C24 58 14 62 11 72C10 78 13 80 17 78C22 76 26 84 20 88C8 95-9 90-10 74C-11 62-24 58-24 45C-24 30-16 20 0 20Z',
  shadePath:
    'M0 20C16 20 24 30 24 45C24 58 14 62 11 72C10 78 13 80 17 78C22 76 26 84 20 88C6 88 1 80 3 70C6 60 15 56 15 45C15 34 10 24 0 20Z',
  ear: {
    path: 'M14 30C24 18 45 22 46 44C47 62 34 72 25 65C18 60 16 50 14 44Z',
    innerPath: 'M24 34C32 28 39 34 39 45C39 55 33 61 28 57C24 53 24 44 24 34Z',
    color: 'coat',
    innerColor: 'marking',
    isInFront: false,
    rootX: 18,
    rootY: 40,
    largestTurn: 8,
  },
  behindHead: [],
  face: [
    fillShape('M13 63Q22 64 25 72Q17 74 11 70Z', 'light'),
    fillShape('M-13 63Q-22 64-25 72Q-17 74-11 70Z', 'light'),
    {
      path: 'M-5 66H5M-4 74H3',
      color: 'ink',
      opacity: 0.35,
      thickness: 4,
    },
  ],
}

const LION: Animal = {
  name: 'lion',
  coats: COLORED_COATS,
  markings: ['none', 'brows', 'blaze'],
  eyeLine: 48,
  eyeDistance: 12,
  headTop: 27,
  headPath:
    'M0 27C17 27 25 36 25 50C25 68 16 80 0 80S-25 68-25 50C-25 36-17 27 0 27Z',
  shadePath:
    'M0 27C17 27 25 36 25 50C25 68 16 80 0 80C11 75 17 64 17 50C17 39 11 30 0 27Z',
  ear: {
    path: 'M14 28a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0Z',
    innerPath: '',
    color: 'coat',
    innerColor: 'ink',
    isInFront: false,
    rootX: 18,
    rootY: 34,
    largestTurn: 6,
  },
  behindHead: [
    fillShape(
      'M-11.8 16.6C-11.6 10.7-5.8 7.9 3.6 6.2C8.5 8.9 11 12.6 11.8 16.6C15.8 12.2 22 13.8 30.3 18.5C32.3 23.8 31.8 28.2 29.9 31.7C35.7 31 39.5 36.2 42.8 45.1C41 50.4 37.7 53.5 34 55C38.9 58.1 38.5 64.5 35.3 73.5C30.5 76.4 26 76.7 22.2 75.4C24 81 19.5 85.6 11.3 90.5C5.7 89.6 2.1 86.9 0 83.5C-2.2 88.9-8.6 89.6-18 88C-21.7 83.8-22.8 79.4-22.2 75.4C-27.4 78.2-32.7 74.5-38.9 67.3C-39 61.7-37 57.7-34 55C-39.7 53.7-41.5 47.6-41.6 38C-38 33.6-33.9 31.9-29.9 31.8C-33.5 27.1-30.8 21.2-24.8 13.9C-19.2 12.8-15 14.1-11.8 16.6Z',
      'marking',
    ),
    {
      path: 'M-31 52a31 31 0 1 0 62 0a31 31 0 1 0-62 0Z',
      color: 'ink',
      opacity: 0.14,
      thickness: 0,
    },
  ],
  face: [
    fillShape(
      'M0 62C5 58 16 60 16 68C16 76 8 78 0 78S-16 76-16 68C-16 60-5 58 0 62Z',
      'pale',
    ),
    fillShape('M-8 58Q0 55 8 58Q6 66 0 67Q-6 66-8 58Z', 'ink'),
    drawLine('M-7 71Q-4 75 0 70Q4 75 7 71', 'ink'),
  ],
}

export const ANIMALS = [
  CAT,
  BEAR,
  FOX,
  OWL,
  RABBIT,
  DOG,
  DEER,
  KOALA,
  PENGUIN,
  FROG,
  TIGER,
  ELEPHANT,
  LION,
]

interface Eye {
  // Drawn around the middle of one eye. The other one is the same.
  path: string
  thickness: number
  isOpen: boolean
}

const ROUND_EYE: Eye = { path: 'M0 0h.1', thickness: 8.5, isOpen: true }

const EYES_BEHIND_GLASSES: Eye[] = [
  ROUND_EYE,
  { path: 'M0-1.5v3', thickness: 6.5, isOpen: true },
  { path: 'M-4.5-1Q0 4 4.5-1', thickness: 4, isOpen: false },
]

// The lids curve up: a straight one makes an animal look annoyed.
const EYES: Eye[] = [
  ...EYES_BEHIND_GLASSES,
  { path: 'M-6-1Q0-7.5 6-1M0 2h.1', thickness: 4.5, isOpen: true },
  { path: 'M-6-1Q0-7.5 6-1M-2.5 2h.1', thickness: 4.5, isOpen: true },
]

export type Neckwear = 'none' | 'collar' | 'scarf'

const NECKWEAR: Neckwear[] = ['none', 'none', 'collar', 'scarf']

// How far each ear is turned, as a share of the largest turn.
const EAR_POSES = [
  { left: 0, right: 0 },
  { left: 1, right: 1 },
  { left: 0, right: 1 },
  { left: 1, right: 0 },
]

const HEAD_TILTS = [-5, 0, 5]

export interface AnimalLook {
  animal: Animal
  coat: Coat
  marking: Marking
  eye: Eye
  neckwear: Neckwear
  hasGlasses: boolean
  leftEarTurn: number
  rightEarTurn: number
  headTilt: number
}

const NAMELESS_ANIMAL: AnimalLook = {
  animal: BEAR,
  coat: 'main',
  marking: 'none',
  eye: ROUND_EYE,
  neckwear: 'none',
  hasGlasses: false,
  leftEarTurn: 0,
  rightEarTurn: 0,
  headTilt: 0,
}

export function pickAnimalLook(personName: string): AnimalLook {
  if (personName.trim() == '') {
    return NAMELESS_ANIMAL
  }

  function pickNumber(trait: string, choiceCount: number) {
    return pickTrait({ personName, trait, choiceCount })
  }

  const animal = ANIMALS[pickNumber('animal', ANIMALS.length)] ?? BEAR
  const coatNumber = pickNumber('coat', animal.coats.length)
  const markingNumber = pickNumber('marking', animal.markings.length)
  let marking = animal.markings[markingNumber] ?? 'none'
  const hasGlasses = pickNumber('animal glasses', 5) == 0
  let eyes = EYES

  if (hasGlasses) {
    eyes = EYES_BEHIND_GLASSES
  }

  // The frames would cut through the brows.
  if (hasGlasses && marking == 'brows') {
    marking = 'none'
  }

  const eyeNumber = pickNumber('animal eyes', eyes.length)
  const neckwearNumber = pickNumber('neckwear', NECKWEAR.length)
  let neckwear = NECKWEAR[neckwearNumber] ?? 'none'

  // The mane covers the neck, so only ends of a scarf would show.
  if (animal == LION) {
    neckwear = 'none'
  }

  const tiltNumber = pickNumber('head tilt', HEAD_TILTS.length)
  const earPose = EAR_POSES[pickNumber('ear pose', EAR_POSES.length)]
  const largestEarTurn = animal.ear?.largestTurn ?? 0
  const leftEarShare = earPose?.left ?? 0
  const rightEarShare = earPose?.right ?? 0

  return {
    animal,
    coat: animal.coats[coatNumber] ?? 'main',
    marking,
    eye: eyes[eyeNumber] ?? ROUND_EYE,
    neckwear,
    hasGlasses,
    leftEarTurn: leftEarShare * largestEarTurn,
    rightEarTurn: rightEarShare * largestEarTurn,
    headTilt: HEAD_TILTS[tiltNumber] ?? 0,
  }
}
