import { APRON, CLOTHES } from './people-cut-clothes'
import {
  BACKDROPS,
  type Backdrop,
  CLOTH_COLORS,
  type Cut,
  DARKER_SKINS,
  EYE_COLORS,
  HAIR_COLORS,
  SKIN_TONES,
  type SkinTones,
  type Tones,
} from './people-cut-colors'
import {
  BEARDS,
  type BeardCut,
  BROWS,
  EYES,
  type EyePair,
  FACES,
  type FaceCut,
  GLASSES,
  type GlassesCut,
  NOSES,
  type NoseCut,
} from './people-cut-face'
import { COVERINGS, HAIR, type HeadCuts } from './people-cut-hair'
import type { ClothColor, DrawnPerson, Hair } from './people-description'

// The described person in the shapes and tones of this look.
export interface CutPerson {
  skin: SkinTones
  face: FaceCut
  eyes: EyePair
  eyeColor: string
  hasPupils: boolean
  needsEyeWhites: boolean
  brows: string
  nose: NoseCut
  expression: DrawnPerson['expression']
  hair: HeadCuts
  hairTones: Tones
  covering: HeadCuts
  coveringTones: Tones
  hasEarInSight: boolean
  beard: BeardCut | undefined
  hasStubble: boolean
  hasMoustache: boolean
  glasses: GlassesCut | undefined
  clothes: readonly Cut[]
  clothTones: Tones
  apron: readonly Cut[]
  apronTones: Tones
  backdrop: Backdrop
  hasEarrings: boolean
  hasFreckles: boolean
  hasMakeup: boolean
  hasAgeLines: boolean
  // How far the head leans to one side, in degrees.
  lean: number
  // How far the face looks towards you. Below 0 it looks to the window.
  turn: number
}

// The hair that hangs out from under a hat.
const LONG_HAIRS: readonly Hair[] = ['bob', 'curls', 'waves', 'long']

const TURN_OF_AN_UPRIGHT_HEAD = 2

export function readCutPerson(person: DrawnPerson): CutPerson {
  const visibleHair = pickVisibleHair(person)
  let apron: readonly Cut[] = []

  if (person.clothes == 'apron') {
    apron = APRON
  }

  return {
    skin: pickSkinTones(person),
    face: FACES[person.faceShape],
    eyes: EYES[person.eyeShape],
    eyeColor: EYE_COLORS[person.eyeColor],
    hasPupils: person.eyeColor != 'brown',
    needsEyeWhites: DARKER_SKINS.includes(person.skin),
    brows: BROWS[person.brows],
    nose: NOSES[person.nose],
    expression: person.expression,
    hair: HAIR[visibleHair],
    hairTones: HAIR_COLORS[person.hairColor],
    covering: COVERINGS[person.headCovering],
    coveringTones: CLOTH_COLORS[person.headCoveringColor],
    hasEarInSight: person.headCovering != 'headscarf',
    beard: BEARDS[person.facialHair],
    hasStubble: person.facialHair == 'stubble',
    hasMoustache: person.facialHair == 'moustache',
    glasses: GLASSES[person.glasses],
    clothes: CLOTHES[person.clothes],
    clothTones: CLOTH_COLORS[person.clothesColor],
    apron,
    apronTones: CLOTH_COLORS[pickApronColor(person.clothesColor)],
    backdrop: BACKDROPS[person.background],
    hasEarrings: person.hasEarrings && person.headCovering != 'headscarf',
    hasFreckles: person.hasFreckles,
    hasMakeup: person.hasMakeup,
    hasAgeLines: person.hasAgeLines,
    lean: person.lean,
    turn: TURN_OF_AN_UPRIGHT_HEAD + person.lean,
  }
}

// Under a covering there is only room for flat hair, or for none.
function pickVisibleHair({ headCovering, hair }: DrawnPerson): Hair {
  if (headCovering == 'headscarf' || headCovering == 'turban') {
    return 'none'
  }

  if (headCovering == 'none' || headCovering == 'kippah' || hair == 'none') {
    return hair
  }

  if (LONG_HAIRS.includes(hair)) {
    return 'long'
  }

  return 'crop'
}

// Lips without paint have the color of the skin in shadow.
function pickSkinTones({ skin, hasMakeup }: DrawnPerson): SkinTones {
  const skinTones = SKIN_TONES[skin]

  if (hasMakeup) {
    return skinTones
  }

  return { ...skinTones, lip: skinTones.cast }
}

// A linen apron would be lost on a linen shirt.
function pickApronColor(clothesColor: ClothColor): ClothColor {
  if (clothesColor == 'linen') {
    return 'slate'
  }

  return 'linen'
}
