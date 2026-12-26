import {
  BROWS,
  COLLARS,
  EYES,
  GLASSES,
  MOUTHS,
  NOSES,
} from './avatar-characters-face'
import { HEADS } from './avatar-characters-heads'
import { TOPPERS } from './avatar-characters-toppers'
import { pickTrait } from './avatar-traits'

// How far the face is turned to one side.
const FACE_TURNS = [-6, 0, 6]

export type HeadColor = 'main' | 'second'

export type TopperColor = 'ink' | 'other'

export type CheekMark = 'none' | 'freckles' | 'blush'

export type FacialHair = 'none' | 'moustache' | 'beard'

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
  collarNumber: number
  faceTurn: number
  facialHair: FacialHair
  cheekMark: CheekMark
  hasEars: boolean
  hasEarrings: boolean
  eyesBlink: boolean
}

const NAMELESS_CHARACTER: Character = {
  headColor: 'main',
  topperColor: 'ink',
  headNumber: 0,
  topperNumber: 0,
  eyesNumber: 2,
  browsNumber: 0,
  noseNumber: 0,
  mouthNumber: 0,
  glassesNumber: 0,
  collarNumber: 0,
  faceTurn: 0,
  facialHair: 'none',
  cheekMark: 'none',
  hasEars: false,
  hasEarrings: false,
  eyesBlink: false,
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
  const topperNumber = pickNumber('hair or hat', TOPPERS.length)
  const eyesNumber = pickNumber('eyes', EYES.length)
  const mouthNumber = pickNumber('mouth', MOUTHS.length)
  const topper = TOPPERS[topperNumber]
  const coversEars = topper?.coversEars == true
  const coversNeck = topper?.coversNeck == true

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

  let facialHair: FacialHair = 'none'
  const facialHairNumber = pickNumber('facial hair', 10)
  const hasClosedMouth = MOUTHS[mouthNumber]?.isOpen == false

  if (facialHairNumber == 0 && hasClosedMouth && !coversNeck) {
    facialHair = 'beard'
  }

  if (facialHairNumber == 1) {
    facialHair = 'moustache'
    noseNumber = 0
  }

  const cheekMarks: CheekMark[] = ['freckles', 'blush']
  const cheekNumber = pickNumber('cheeks', 8)
  let collarNumber = pickNumber('collar', COLLARS.length)
  let faceTurn = FACE_TURNS[turnNumber] ?? 0

  if (coversNeck) {
    collarNumber = 0
  }

  // A turned face would slip under the cloth around it.
  if (topper?.framesFace) {
    faceTurn = 0
  }

  const hasDarkGlasses = GLASSES[glassesNumber]?.isDark == true
  const hasOpenEyes = EYES[eyesNumber]?.isClosed == false

  return {
    headColor: headColors[headColorNumber] ?? 'main',
    topperColor: topperColors[topperColorNumber] ?? 'ink',
    headNumber: pickNumber('head shape', HEADS.length),
    topperNumber,
    eyesNumber,
    browsNumber,
    noseNumber,
    mouthNumber,
    glassesNumber,
    collarNumber,
    faceTurn,
    facialHair,
    cheekMark: cheekMarks[cheekNumber] ?? 'none',
    hasEars: !coversEars && pickNumber('ears', 2) == 1,
    hasEarrings: !coversEars && pickNumber('earrings', 4) == 0,
    eyesBlink: hasOpenEyes && !hasDarkGlasses,
  }
}
