import { pickTrait } from 'touchmade/avatar-traits'

import type { ClothesName } from './clothes-parts'
import type {
  BrowsName,
  EyesName,
  FaceName,
  GlassesName,
  MouthName,
  NoseName,
} from './face-parts'
import type { CoverName, HairName } from './hair-parts'
import {
  BACKDROPS,
  type Backdrop,
  type ClothName,
  type HairColorName,
  type IrisName,
  type SkinName,
} from './palette'

export type FacialHair = 'none' | 'stubble' | 'short' | 'full' | 'moustache'

export interface Person {
  skin: SkinName
  face: FaceName
  eyes: EyesName
  brows: BrowsName
  iris: IrisName
  nose: NoseName
  mouth: MouthName
  hasPaleLips: boolean
  hair: HairName
  hairColor: HairColorName
  cover: CoverName | 'none'
  coverCloth: ClothName
  facialHair: FacialHair
  glasses: GlassesName | 'none'
  hasEarrings: boolean
  hasAgeLines: boolean
  clothes: ClothesName
  cloth: ClothName
  // How many degrees the head leans to a side.
  lean: number
  backdrop: Backdrop
}

// What goes together. A name picks one of these first, then the details, so no
// combination looks like a mistake.
interface HeadChoice {
  hair: HairName
  cover: CoverName | 'none'
  canHaveBeard: boolean
  alwaysHasBeard?: boolean
  canHaveEarrings?: boolean
  isAlwaysOlder?: boolean
}

const HEAD_CHOICES: readonly HeadChoice[] = [
  { hair: 'sidePart', cover: 'none', canHaveBeard: true },
  { hair: 'crop', cover: 'none', canHaveBeard: true },
  { hair: 'curls', cover: 'none', canHaveBeard: true },
  { hair: 'sweptBack', cover: 'none', canHaveBeard: true },
  { hair: 'bald', cover: 'none', canHaveBeard: true },
  {
    hair: 'fringeOfYears',
    cover: 'none',
    canHaveBeard: true,
    isAlwaysOlder: true,
  },
  { hair: 'sidePart', cover: 'kippah', canHaveBeard: true },
  { hair: 'crop', cover: 'cap', canHaveBeard: true },
  { hair: 'bald', cover: 'turban', canHaveBeard: true, alwaysHasBeard: true },
  { hair: 'bob', cover: 'none', canHaveBeard: false, canHaveEarrings: false },
  { hair: 'long', cover: 'none', canHaveBeard: false },
  { hair: 'fringe', cover: 'none', canHaveBeard: false },
  { hair: 'bun', cover: 'none', canHaveBeard: false, canHaveEarrings: true },
  { hair: 'pixie', cover: 'none', canHaveBeard: false, canHaveEarrings: true },
  { hair: 'afro', cover: 'none', canHaveBeard: false },
  { hair: 'curls', cover: 'none', canHaveBeard: false, canHaveEarrings: true },
  { hair: 'bald', cover: 'hijab', canHaveBeard: false },
]

const SKIN_CHOICES: readonly SkinName[] = [
  'porcelain',
  'peach',
  'sand',
  'honey',
  'chestnut',
  'cocoa',
  'espresso',
]

const FAIR_HAIR: readonly HairColorName[] = [
  'darkBrown',
  'brown',
  'blond',
  'copper',
  'black',
]
const DARK_HAIR: readonly HairColorName[] = ['black', 'darkBrown', 'black']
const OLD_HAIR: readonly HairColorName[] = ['grey', 'white']

const FAIR_IRISES: readonly IrisName[] = ['dark', 'hazel', 'blue']
const DARK_IRISES: readonly IrisName[] = ['dark']

const BEARD_CHOICES: readonly FacialHair[] = [
  'none',
  'none',
  'stubble',
  'short',
  'full',
  'moustache',
]

const FACE_CHOICES: readonly FaceName[] = ['oval', 'strong', 'soft', 'long']
const SOFT_FACE_CHOICES: readonly FaceName[] = ['oval', 'soft', 'oval']
const EYE_CHOICES: readonly EyesName[] = ['open', 'open', 'calm']
const BROW_CHOICES: readonly BrowsName[] = ['full', 'straight', 'full']
const SOFT_BROW_CHOICES: readonly BrowsName[] = ['soft', 'soft', 'straight']
const NOSE_CHOICES: readonly NoseName[] = ['straight', 'round', 'long']
const SOFT_NOSE_CHOICES: readonly NoseName[] = ['straight', 'round']
const MOUTH_CHOICES: readonly MouthName[] = [
  'quiet',
  'smile',
  'laugh',
  'level',
  'smile',
]
const GLASSES_CHOICES: readonly (GlassesName | 'none')[] = [
  'none',
  'none',
  'none',
  'round',
  'square',
]
const CLOTHES_CHOICES: readonly ClothesName[] = ['crew', 'shirt', 'roll']
const CLOTH_CHOICES: readonly ClothName[] = [
  'ink',
  'navy',
  'linen',
  'clay',
  'mist',
  'moss',
  'wine',
]
const LEAN_CHOICES: readonly number[] = [-3, -1, 0, 2, 3]

const SHARE_OF_OLDER_PEOPLE = 5

export function pickPerson(personName: string): Person {
  function pick<Choice>(
    trait: string,
    choices: readonly Choice[],
    fallback: Choice,
  ) {
    const choiceCount = choices.length
    const place = pickTrait({ personName, trait, choiceCount })
    const chosen = choices[place]

    if (chosen == null) {
      return fallback
    }

    return chosen
  }

  const head = pick('head', HEAD_CHOICES, {
    hair: 'crop',
    cover: 'none',
    canHaveBeard: true,
  })
  const skin = pick('skin', SKIN_CHOICES, 'honey')
  const ageShare = pickTrait({
    personName,
    trait: 'years',
    choiceCount: SHARE_OF_OLDER_PEOPLE,
  })
  const isOlder = head.isAlwaysOlder == true || ageShare == 0
  const isFair = skin == 'porcelain' || skin == 'peach'
  let hairColors = DARK_HAIR
  let irises = DARK_IRISES

  if (isFair) {
    hairColors = FAIR_HAIR
    irises = FAIR_IRISES
  }

  if (isOlder) {
    hairColors = OLD_HAIR
  }

  let faces = SOFT_FACE_CHOICES
  let brows = SOFT_BROW_CHOICES
  let noses = SOFT_NOSE_CHOICES
  let facialHair: FacialHair = 'none'

  if (head.canHaveBeard) {
    faces = FACE_CHOICES
    brows = BROW_CHOICES
    noses = NOSE_CHOICES
    facialHair = pick('beard', BEARD_CHOICES, 'none')
  }

  if (head.alwaysHasBeard) {
    facialHair = 'full'
  }

  const cloth = pick('cloth', CLOTH_CHOICES, 'ink')
  const coverCloths = CLOTH_CHOICES.filter(function isSeenOnThem(choice) {
    const isLostInHair = head.cover == 'kippah' && choice == 'ink'

    return choice != cloth && isLostInHair == false
  })

  return {
    skin,
    face: pick('face', faces, 'oval'),
    eyes: pick('eyes', EYE_CHOICES, 'open'),
    brows: pick('brows', brows, 'soft'),
    iris: pick('iris', irises, 'dark'),
    nose: pick('nose', noses, 'straight'),
    mouth: pick('mouth', MOUTH_CHOICES, 'quiet'),
    hasPaleLips: head.canHaveBeard,
    hair: head.hair,
    hairColor: pick('hair color', hairColors, 'black'),
    cover: head.cover,
    coverCloth: pick('cover', coverCloths, 'navy'),
    facialHair,
    glasses: pick('glasses', GLASSES_CHOICES, 'none'),
    hasEarrings: head.canHaveEarrings == true,
    hasAgeLines: isOlder,
    clothes: pick('clothes', CLOTHES_CHOICES, 'crew'),
    cloth,
    lean: pick('lean', LEAN_CHOICES, 0),
    backdrop: pick('backdrop', BACKDROPS, { wall: '#c9cdd1', lit: '#dde0e3' }),
  }
}

export const NOA: Person = {
  skin: 'peach',
  face: 'oval',
  eyes: 'open',
  brows: 'soft',
  iris: 'hazel',
  nose: 'straight',
  mouth: 'smile',
  hasPaleLips: false,
  hair: 'bun',
  hairColor: 'darkBrown',
  cover: 'none',
  coverCloth: 'linen',
  facialHair: 'none',
  glasses: 'none',
  hasEarrings: true,
  hasAgeLines: false,
  clothes: 'apron',
  cloth: 'navy',
  lean: 1,
  backdrop: { wall: '#c9bfb2', lit: '#e2dacd' },
}

export const YOU: Person = {
  skin: 'honey',
  face: 'strong',
  eyes: 'calm',
  brows: 'full',
  iris: 'dark',
  nose: 'long',
  mouth: 'smile',
  hasPaleLips: true,
  hair: 'sidePart',
  hairColor: 'black',
  cover: 'none',
  coverCloth: 'ink',
  facialHair: 'stubble',
  glasses: 'none',
  hasEarrings: false,
  hasAgeLines: false,
  clothes: 'crew',
  cloth: 'ink',
  lean: -1,
  backdrop: { wall: '#aeb6bb', lit: '#ccd3d7' },
}
