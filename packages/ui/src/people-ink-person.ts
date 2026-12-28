import type { DrawnPerson, Hair } from './people-description'
import {
  CLOTH_TONES,
  type ClothTone,
  EYE_TONES,
  HAIR_TONES,
  type HairTone,
  PAPER_TONES,
  type PaperTone,
  SKIN_TONES,
  type SkinTone,
} from './people-ink-colors'

// Flat hair is what is left to see under a cap.
export type InkHair = Hair | 'flat'

// The described person with the tones of this look.
export interface InkPerson extends DrawnPerson {
  shownHair: InkHair
  skinTone: SkinTone
  hairTone: HairTone
  eyeTone: string
  // The shirt, and the collar or the apron on it.
  clothTone: ClothTone
  trimTone: ClothTone
  coveringTone: ClothTone
  paperTone: PaperTone
  hasBroadShoulders: boolean
  showsEar: boolean
  // How far the face looks to a side and down, so no two heads sit alike.
  turn: number
  nod: number
}

const HAIRS_OVER_THE_EAR: readonly InkHair[] = ['long', 'waves', 'bob', 'curls']
const HAIRS_BELOW_A_CAP: readonly Hair[] = ['long', 'waves', 'bob', 'curls']

export function readInkPerson(person: DrawnPerson): InkPerson {
  const shownHair = pickHairUnderCovering(person)
  const isEarFree = HAIRS_OVER_THE_EAR.includes(shownHair) == false

  return {
    ...person,
    shownHair,
    skinTone: SKIN_TONES[person.skin],
    hairTone: HAIR_TONES[person.hairColor],
    eyeTone: EYE_TONES[person.eyeColor],
    clothTone: CLOTH_TONES[person.clothesColor],
    trimTone: pickTrimTone(person),
    coveringTone: CLOTH_TONES[person.headCoveringColor],
    paperTone: PAPER_TONES[person.background],
    hasBroadShoulders:
      person.faceShape == 'square' || person.facialHair != 'none',
    showsEar: isEarFree && person.headCovering != 'headscarf',
    turn: person.lean * 0.4,
    nod: person.lean * -0.35,
  }
}

function pickHairUnderCovering({ headCovering, hair }: DrawnPerson): InkHair {
  if (headCovering == 'none' || headCovering == 'kippah') {
    return hair
  }

  if (headCovering == 'headscarf' || headCovering == 'turban') {
    return 'none'
  }

  if (hair == 'none' || hair == 'thinning') {
    return hair
  }

  if (HAIRS_BELOW_A_CAP.includes(hair)) {
    return 'long'
  }

  return 'flat'
}

function pickTrimTone({ clothes, clothesColor }: DrawnPerson): ClothTone {
  const tone = CLOTH_TONES[clothesColor]

  if (clothes == 'apron' && clothesColor == 'linen') {
    return CLOTH_TONES.slate
  }

  if (clothes == 'apron') {
    return CLOTH_TONES.linen
  }

  if (clothes == 'collar') {
    return { ...tone, base: tone.light }
  }

  return tone
}
