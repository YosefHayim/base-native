import { pickTrait } from 'touchmade/avatar-traits'

import type { BrowName, JawName } from './face-shapes'
import type { BeardName, HairStyleName } from './hair-shapes'
import type { ClothName, HairName, SkinName } from './palettes'
import type { ClothesName, GlassesName, HeadwearName } from './worn-shapes'

export interface Person {
  skin: SkinName
  jaw: JawName
  hair: HairStyleName
  hairColor: HairName
  brows: BrowName
  // Which nose, mouth and paper behind them, counted from 0.
  nose: number
  mouth: number
  ground: number
  hasAgeLines: boolean
  hasFreckles: boolean
  hasEarring: boolean
  hasFullLips: boolean
  clothes: ClothesName
  clothesColor: ClothName
  trimColor: ClothName
  headwearColor: ClothName
  beard?: BeardName
  glasses?: GlassesName
  headwear?: HeadwearName
}

export const noa: Person = {
  skin: 'fair',
  jaw: 'oval',
  hair: 'knot',
  hairColor: 'darkBrown',
  brows: 'fine',
  nose: 0,
  mouth: 0,
  ground: 0,
  hasAgeLines: false,
  hasFreckles: true,
  hasEarring: true,
  hasFullLips: true,
  clothes: 'apron',
  clothesColor: 'paper',
  trimColor: 'slate',
  headwearColor: 'ink',
}

export const you: Person = {
  skin: 'honey',
  jaw: 'square',
  hair: 'sweep',
  hairColor: 'black',
  brows: 'strong',
  nose: 1,
  mouth: 3,
  ground: 1,
  hasAgeLines: false,
  hasFreckles: false,
  hasEarring: false,
  hasFullLips: false,
  clothes: 'roundNeck',
  clothesColor: 'ink',
  trimColor: 'paper',
  headwearColor: 'ink',
  beard: 'short',
}

// What belongs together on one head, so no name gets parts that fight.
interface HeadOfHair {
  hair: HairStyleName
  face: 'soft' | 'strong'
  headwear?: HeadwearName
  beards: readonly (BeardName | 'none')[]
}

const HEADS_OF_HAIR: readonly HeadOfHair[] = [
  { hair: 'knot', face: 'soft', beards: ['none'] },
  { hair: 'long', face: 'soft', beards: ['none'] },
  { hair: 'long', face: 'soft', beards: ['none'] },
  { hair: 'bob', face: 'soft', beards: ['none'] },
  { hair: 'curls', face: 'soft', beards: ['none'] },
  { hair: 'curls', face: 'strong', beards: ['none', 'short'] },
  { hair: 'shortCurls', face: 'soft', beards: ['none'] },
  { hair: 'shortCurls', face: 'strong', beards: ['none', 'short', 'full'] },
  { hair: 'crop', face: 'strong', beards: ['none', 'short', 'full'] },
  { hair: 'sweep', face: 'strong', beards: ['none', 'short', 'moustache'] },
  { hair: 'shaved', face: 'strong', beards: ['none', 'short', 'full'] },
  { hair: 'ring', face: 'strong', beards: ['none', 'moustache', 'full'] },
  { hair: 'none', face: 'strong', beards: ['short', 'full'] },
  { hair: 'none', face: 'soft', headwear: 'hijab', beards: ['none'] },
  {
    hair: 'none',
    face: 'strong',
    headwear: 'turban',
    beards: ['full', 'full', 'short'],
  },
  {
    hair: 'crop',
    face: 'strong',
    headwear: 'kippah',
    beards: ['none', 'short', 'full'],
  },
  {
    hair: 'shaved',
    face: 'strong',
    headwear: 'cap',
    beards: ['none', 'short', 'moustache'],
  },
]

const SKIN_NAMES: readonly SkinName[] = [
  'porcelain',
  'fair',
  'honey',
  'tan',
  'brown',
  'deep',
  'darkest',
]

const YOUNG_HAIR_ON_LIGHT_SKIN: readonly HairName[] = [
  'black',
  'darkBrown',
  'darkBrown',
  'chestnut',
  'blond',
  'ginger',
]

const YOUNG_HAIR_ON_DARK_SKIN: readonly HairName[] = [
  'black',
  'black',
  'darkBrown',
]

const OLD_HAIR: readonly HairName[] = ['grey', 'white']
const SOFT_JAWS: readonly JawName[] = ['oval', 'round', 'oval', 'long']
const STRONG_JAWS: readonly JawName[] = ['square', 'long', 'round', 'square']
const SOFT_BROWS: readonly BrowName[] = ['fine', 'raised']
const STRONG_BROWS: readonly BrowName[] = ['strong', 'strong', 'raised']
const LIGHT_SKINS: readonly SkinName[] = ['porcelain', 'fair']

const CLOTHES_NAMES: readonly ClothesName[] = [
  'roundNeck',
  'collar',
  'rollNeck',
]

const CLOTHES_COLORS: readonly ClothName[] = [
  'ink',
  'paper',
  'stone',
  'slate',
  'clay',
  'sand',
  'plum',
  'ink',
]

const HEADWEAR_COLORS: readonly ClothName[] = [
  'ink',
  'slate',
  'stone',
  'clay',
  'plum',
  'sand',
]

// The same name is the same person on every device, and any name is somebody.
export function pickPerson(personName: string): Person {
  function pick<Choice>(
    trait: string,
    choices: readonly [Choice, ...Choice[]] | readonly Choice[],
  ): Choice {
    const place = pickTrait({
      personName,
      trait: `ink ${trait}`,
      choiceCount: choices.length,
    })

    const choice = choices[place]

    if (choice == null) {
      throw new Error(`There is no ${trait} to choose from`)
    }

    return choice
  }

  function isOneIn(trait: string, howMany: number): boolean {
    return pickTrait({ personName, trait, choiceCount: howMany }) == 0
  }

  const head = pick('head', HEADS_OF_HAIR)
  const skin = pick('skin', SKIN_NAMES)
  const isOld = isOneIn('ink years lived', 4)
  const isSoft = head.face == 'soft'
  const isLightSkin = LIGHT_SKINS.includes(skin)
  const beard = pick('beard', head.beards)
  let hairColors = YOUNG_HAIR_ON_DARK_SKIN
  let jaws = STRONG_JAWS
  let brows = STRONG_BROWS

  if (isLightSkin) {
    hairColors = YOUNG_HAIR_ON_LIGHT_SKIN
  }

  if (isOld) {
    hairColors = OLD_HAIR
  }

  if (isSoft) {
    jaws = SOFT_JAWS
    brows = SOFT_BROWS
  }

  const person: Person = {
    skin,
    jaw: pick('jaw', jaws),
    hair: head.hair,
    hairColor: pick('hair color', hairColors),
    brows: pick('brows', brows),
    nose: pick('nose', [0, 1, 2]),
    mouth: pick('mouth', [0, 1, 2, 3]),
    ground: pick('ground', [0, 1, 2, 3]),
    hasAgeLines: isOld,
    hasFreckles: isLightSkin && isOneIn('freckles', 3),
    hasEarring: isSoft && isOneIn('earring', 2),
    hasFullLips: isSoft,
    clothes: pick('clothes', CLOTHES_NAMES),
    clothesColor: pick('clothes color', CLOTHES_COLORS),
    trimColor: 'paper',
    headwearColor: pick('headwear color', HEADWEAR_COLORS),
  }

  if (beard != 'none') {
    person.beard = beard
  }

  if (head.headwear != null) {
    person.headwear = head.headwear
  }

  if (isOneIn('glasses', 4)) {
    person.glasses = pick('frame', ['round', 'square'] as const)
  }

  return person
}
