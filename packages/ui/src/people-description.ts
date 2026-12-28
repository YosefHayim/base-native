// What a drawn person looks like, in plain words. Each look (soft, cut, ink)
// draws the same person from the same description in its own way.
export interface DrawnPerson {
  skin: Skin
  faceShape: FaceShape
  eyeShape: EyeShape
  eyeColor: EyeColor
  brows: Brows
  nose: Nose
  expression: Expression
  hair: Hair
  hairColor: HairColor
  facialHair: FacialHair
  headCovering: HeadCovering
  headCoveringColor: ClothColor
  glasses: Glasses
  clothes: Clothes
  clothesColor: ClothColor
  background: PersonBackground
  hasEarrings: boolean
  hasFreckles: boolean
  // Longer lashes and colored lips.
  hasMakeup: boolean
  // Lines around the eyes and the mouth. Grey hair is a hair color.
  hasAgeLines: boolean
  // How many degrees the head leans to a side, from -4 to 4.
  lean: number
}

export const SKINS = [
  'porcelain',
  'fair',
  'honey',
  'tan',
  'brown',
  'deep',
  'ebony',
] as const

export const FACE_SHAPES = ['oval', 'round', 'square', 'long'] as const
export const EYE_SHAPES = ['open', 'calm', 'almond'] as const
export const EYE_COLORS = ['brown', 'hazel', 'green', 'blue'] as const
export const BROWS = ['soft', 'straight', 'full'] as const
export const NOSES = ['straight', 'round', 'long'] as const
export const EXPRESSIONS = ['calm', 'smile', 'laugh'] as const

export const HAIRS = [
  'none',
  'crop',
  'sideParting',
  'sweptBack',
  'shortCurls',
  'thinning',
  'bob',
  'curls',
  'afro',
  'bun',
  'waves',
  'long',
] as const

export const HAIR_COLORS = [
  'black',
  'darkBrown',
  'brown',
  'red',
  'blond',
  'grey',
  'white',
] as const

export const FACIAL_HAIRS = [
  'none',
  'stubble',
  'moustache',
  'short',
  'long',
] as const

export const HEAD_COVERINGS = [
  'none',
  'headscarf',
  'turban',
  'kippah',
  'cap',
  'beanie',
] as const

export const GLASSES = ['none', 'round', 'square'] as const
export const CLOTHES = ['roundNeck', 'collar', 'rollNeck', 'apron'] as const

export const CLOTH_COLORS = [
  'ink',
  'navy',
  'slate',
  'moss',
  'clay',
  'wine',
  'linen',
] as const

export const PERSON_BACKGROUNDS = ['stone', 'mist', 'sand', 'sage'] as const

export type Skin = (typeof SKINS)[number]
export type FaceShape = (typeof FACE_SHAPES)[number]
export type EyeShape = (typeof EYE_SHAPES)[number]
export type EyeColor = (typeof EYE_COLORS)[number]
export type Brows = (typeof BROWS)[number]
export type Nose = (typeof NOSES)[number]
export type Expression = (typeof EXPRESSIONS)[number]
export type Hair = (typeof HAIRS)[number]
export type HairColor = (typeof HAIR_COLORS)[number]
export type FacialHair = (typeof FACIAL_HAIRS)[number]
export type HeadCovering = (typeof HEAD_COVERINGS)[number]
export type Glasses = (typeof GLASSES)[number]
export type Clothes = (typeof CLOTHES)[number]
export type ClothColor = (typeof CLOTH_COLORS)[number]
export type PersonBackground = (typeof PERSON_BACKGROUNDS)[number]
