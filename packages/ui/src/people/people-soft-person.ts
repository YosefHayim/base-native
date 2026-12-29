import type {
  Clothes,
  DrawnPerson,
  Expression,
  Hair,
  HeadCovering,
} from './people-description'
import {
  BACKDROPS,
  type Backdrop,
  CLOTH_COLORS,
  EYE_COLORS,
  HAIR_COLORS,
  type HairColor,
  SKIN_TONES,
  type SkinTone,
} from './people-soft-colors'
import type {
  BeardShape,
  BrowShape,
  ClothesShape,
  EyeShape,
  GlassesShape,
  HeadShape,
  MouthShape,
  NoseShape,
} from './people-soft-face'
import type { CoverStyle, HairStyle } from './people-soft-hair'

// The described person in the shapes and colors of this look.
export interface SoftPerson {
  skin: SkinTone
  hairColor: HairColor
  hairStyle: HairStyle
  cover: CoverStyle
  coverColor: string
  eyeShape: EyeShape
  eyeColor: string
  headShape: HeadShape
  browShape: BrowShape
  noseShape: NoseShape
  mouthShape: MouthShape
  beard: BeardShape
  glasses: GlassesShape
  clothes: ClothesShape
  clothesColor: string
  backdrop: Backdrop
  hasMakeup: boolean
  hasEarrings: boolean
  hasFreckles: boolean
  isOld: boolean
  hasBroadNeck: boolean
  // How far the head leans to one side, in degrees.
  lean: number
  // How far the face looks to one side.
  turn: number
}

const HAIR_STYLES: Record<Hair, HairStyle> = {
  none: 'bald',
  crop: 'crop',
  sideParting: 'sideParting',
  sweptBack: 'quiff',
  shortCurls: 'shortCurls',
  thinning: 'thinning',
  bob: 'bob',
  curls: 'curls',
  afro: 'afro',
  bun: 'bun',
  waves: 'waves',
  long: 'long',
}

const COVERS: Record<HeadCovering, CoverStyle> = {
  none: 'none',
  headscarf: 'hijab',
  turban: 'turban',
  kippah: 'kippah',
  cap: 'cap',
  beanie: 'beanie',
}

const CLOTHES_SHAPES: Record<Clothes, ClothesShape> = {
  roundNeck: 'tee',
  collar: 'shirt',
  rollNeck: 'roll',
  apron: 'apron',
}

const MOUTH_SHAPES: Record<Expression, MouthShape> = {
  calm: 'calm',
  smile: 'smile',
  laugh: 'laugh',
}

const LONG_HAIRS: readonly Hair[] = ['bob', 'curls', 'waves', 'long']

export function readSoftPerson(person: DrawnPerson): SoftPerson {
  return {
    skin: SKIN_TONES[person.skin],
    hairColor: HAIR_COLORS[person.hairColor],
    hairStyle: pickHairUnderCover(person),
    cover: COVERS[person.headCovering],
    coverColor: CLOTH_COLORS[person.headCoveringColor],
    eyeShape: person.eyeShape,
    eyeColor: EYE_COLORS[person.eyeColor],
    headShape: person.faceShape,
    browShape: person.brows,
    noseShape: person.nose,
    mouthShape: MOUTH_SHAPES[person.expression],
    beard: person.facialHair,
    glasses: person.glasses,
    clothes: CLOTHES_SHAPES[person.clothes],
    clothesColor: CLOTH_COLORS[person.clothesColor],
    backdrop: BACKDROPS[person.background],
    hasMakeup: person.hasMakeup,
    hasEarrings: person.hasEarrings,
    hasFreckles: person.hasFreckles,
    isOld: person.hasAgeLines,
    hasBroadNeck: person.faceShape == 'square' || person.facialHair != 'none',
    lean: person.lean,
    turn: person.lean / 2.5,
  }
}

// Under a cover there is only room for flat hair, or for none.
function pickHairUnderCover(person: DrawnPerson): HairStyle {
  const { headCovering, hair } = person

  if (headCovering == 'headscarf' || headCovering == 'turban') {
    return 'bald'
  }

  if (headCovering == 'none' || headCovering == 'kippah') {
    return HAIR_STYLES[hair]
  }

  if (hair == 'none') {
    return 'bald'
  }

  if (LONG_HAIRS.includes(hair)) {
    return 'long'
  }

  return 'crop'
}
