import { pickTrait } from './avatar-traits'

// Head, hair and hat shapes rise from below the drawing, which is 96 by 96.
// The shade is the side of the head turned away from the light.
export const HEADS = [
  {
    halfWidth: 32,
    top: 24,
    path: 'M16 100V56C16 36 30 24 48 24S80 36 80 56V100Z',
    shadePath: 'M48 24C66 24 80 36 80 56V100H68V56C68 40 61 29 48 24Z',
  },
  {
    halfWidth: 27,
    top: 19,
    path: 'M21 100V44C21 29 33 19 48 19S75 29 75 44V100Z',
    shadePath: 'M48 19C63 19 75 29 75 44V100H64V44C64 33 58 23 48 19Z',
  },
  {
    halfWidth: 35,
    top: 28,
    path: 'M13 100V54C13 36 26 28 48 28S83 36 83 54V100Z',
    shadePath: 'M48 28C70 28 83 36 83 54V100H71V54C71 40 62 31 48 28Z',
  },
  {
    halfWidth: 30,
    top: 23,
    path: 'M18 100V39C18 29 25 23 36 23H60C71 23 78 29 78 39V100Z',
    shadePath: 'M60 23C71 23 78 29 78 39V100H67V39C67 32 65 26 60 23Z',
  },
]

// Drawn for a head 64 wide whose top middle is at 0 0, then fitted to each.
export const TOPPERS = [
  { shapePath: '', linePath: '', lineThickness: 0 },
  {
    shapePath:
      'M-33 30C-35 2-25-3 0-3S35 2 33 30C27 16 15 12 0 12S-27 16-33 30Z',
    linePath: '',
    lineThickness: 0,
  },
  {
    shapePath:
      'M-33 34C-36 0-22-5 4-4C28-3 36 6 33 30C23 20 13 15 9 6C1 18-19 17-33 34Z',
    linePath: '',
    lineThickness: 0,
  },
  {
    shapePath: 'M-34 36V20C-35-1-23-5 0-5S35-1 34 20V36H25V16H-25V36Z',
    linePath: '',
    lineThickness: 0,
  },
  {
    shapePath:
      'M-32 22C-41 15-37 2-27 3C-27-7-14-11-8-5C-4-13 9-13 12-5C19-10 30-4 28 4C38 3 41 16 32 22C25 12 14 10 0 10S-25 12-32 22Z',
    linePath: '',
    lineThickness: 0,
  },
  {
    shapePath:
      'M-11-3C-13-20 13-20 11-3C31-3 35 6 33 28C26 15 14 11 0 11S-26 15-33 28C-35 6-31-3-11-3Z',
    linePath: '',
    lineThickness: 0,
  },
  {
    shapePath: '',
    linePath: 'M-2 1C-5-8 1-14 10-12M7 1C8-4 12-6 17-5',
    lineThickness: 4.5,
  },
  {
    shapePath: 'M-32 16C-32-18 32-18 32 16Z',
    linePath: 'M-30 16H30',
    lineThickness: 8,
  },
  {
    shapePath: 'M-31 14C-31-13 29-13 31 14Z',
    linePath: 'M-28 14H40',
    lineThickness: 6,
  },
  {
    shapePath: 'M-31 12V-4C-31-14-11-8 0-8S31-14 31-4V12Z',
    linePath: 'M-39 13H39',
    lineThickness: 7,
  },
]

export const EYES = [
  { path: 'M37 57h.1M59 57h.1', thickness: 7.5 },
  { path: 'M32 56Q37 61 42 56M54 56Q59 61 64 56', thickness: 4 },
  { path: 'M33 56H42M36 59h3M55 56H64M58 59h3', thickness: 4.5 },
  { path: 'M37 55v4M55 57Q59 61 63 57', thickness: 4.5 },
  { path: 'M37 55v4M59 55v4', thickness: 6 },
]

export const BROWS = [
  '',
  'M32 47H42M54 47H64',
  'M32 49L42 48M54 46Q59 42 64 46',
  'M32 48Q37 44 42 48M54 48Q59 44 64 48',
]

export const NOSES = ['', 'M49 58V66H45', 'M45 66Q49 69 53 65']

// Nobody chose their drawing, so nobody gets a sad or an angry one.
export const MOUTHS = [
  { path: 'M42 76H54', thickness: 4 },
  { path: 'M40 74Q48 81 56 74', thickness: 4 },
  { path: 'M41 77Q50 78 56 72', thickness: 4 },
  { path: 'M48 76h.1', thickness: 8 },
  { path: 'M40 73H56Q55 81 48 81T40 73Z', thickness: 4 },
]

export const GLASSES = [
  '',
  'M26 57a10 10 0 1 0 20 0a10 10 0 1 0-20 0M50 57a10 10 0 1 0 20 0a10 10 0 1 0-20 0M46 56h4',
  'M31 49h10q5 0 5 5v6q0 5-5 5H31q-5 0-5-5v-6q0-5 5-5ZM55 49h10q5 0 5 5v6q0 5-5 5H55q-5 0-5-5v-6q0-5 5-5ZM46 55h4',
]

// How far the face is turned to one side.
const FACE_TURNS = [-6, 0, 6]

export type HeadColor = 'main' | 'second'

export type TopperColor = 'ink' | 'other'

export interface Character {
  headColor: HeadColor
  topperColor: TopperColor
  headNumber: number
  topperNumber: number
  eyesNumber: number
  browsNumber: number
  noseNumber: number
  mouthNumber: number
  glassesNumber: number
  faceTurn: number
  hasEars: boolean
}

const NAMELESS_CHARACTER: Character = {
  headColor: 'main',
  topperColor: 'ink',
  headNumber: 0,
  topperNumber: 0,
  eyesNumber: 1,
  browsNumber: 0,
  noseNumber: 0,
  mouthNumber: 0,
  glassesNumber: 0,
  faceTurn: 0,
  hasEars: false,
}

export function pickCharacter(personName: string): Character {
  if (personName.trim() == '') {
    return NAMELESS_CHARACTER
  }

  function pickNumber(trait: string, choiceCount: number) {
    return pickTrait({ personName, trait, choiceCount })
  }

  const headColors: HeadColor[] = ['main', 'second']
  const topperColors: TopperColor[] = ['ink', 'other']
  const headColorNumber = pickNumber('head color', headColors.length)
  const topperColorNumber = pickNumber('hair color', topperColors.length)
  const turnNumber = pickNumber('face turn', FACE_TURNS.length)
  // Two in five people wear glasses; more would make everyone look alike.
  const wearsGlasses = pickNumber('wears glasses', 5) < 2
  let glassesNumber = 0

  if (wearsGlasses) {
    glassesNumber = 1 + pickNumber('glasses', GLASSES.length - 1)
  }

  let browsNumber = pickNumber('brows', BROWS.length)
  let noseNumber = pickNumber('nose', NOSES.length)

  // Brows and nose would run into the frames.
  if (wearsGlasses) {
    browsNumber = 0
    noseNumber = 0
  }

  return {
    headColor: headColors[headColorNumber] ?? 'main',
    topperColor: topperColors[topperColorNumber] ?? 'ink',
    headNumber: pickNumber('head shape', HEADS.length),
    topperNumber: pickNumber('hair or hat', TOPPERS.length),
    eyesNumber: pickNumber('eyes', EYES.length),
    browsNumber,
    noseNumber,
    mouthNumber: pickNumber('mouth', MOUTHS.length),
    glassesNumber,
    faceTurn: FACE_TURNS[turnNumber] ?? 0,
    hasEars: pickNumber('ears', 2) == 1,
  }
}
