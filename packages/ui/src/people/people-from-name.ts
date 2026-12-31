import { pickTrait } from './avatar/traits'
import {
  CLOTH_COLORS,
  type Clothes,
  type DrawnPerson,
  type Expression,
  EYE_SHAPES,
  FACE_SHAPES,
  type Glasses,
  type Hair,
  type HairColor,
  NOSES,
  PERSON_BACKGROUNDS,
  type Skin,
} from './people-description'

// A name says nothing about how somebody looks. So these faces are neutral: no
// facial hair, head covering, religious sign, baldness, makeup or signs of age,
// and hair that suits anybody. An app that knows more passes it.
const NEUTRAL_HAIRS: readonly Hair[] = [
  'crop',
  'sideParting',
  'sweptBack',
  'shortCurls',
  'bob',
  'curls',
]

// Darker than every neutral skin, so short hair is never mistaken for a bald head.
const NEUTRAL_HAIR_COLORS: readonly HairColor[] = ['black', 'darkBrown']

const NEUTRAL_SKINS: readonly Skin[] = ['fair', 'honey', 'tan', 'brown', 'deep']
const NEUTRAL_CLOTHES: readonly Clothes[] = ['roundNeck', 'collar', 'rollNeck']
const EXPRESSIONS: readonly Expression[] = ['calm', 'smile', 'smile']
const LEANS: readonly number[] = [-3, -1, 0, 1, 3]

// One in four wears glasses.
const GLASSES: readonly Glasses[] = [
  'none',
  'none',
  'none',
  'round',
  'none',
  'none',
  'none',
  'square',
]

// The same name gets the same face on every device, and nothing is stored.
// Everything in known replaces what the name would give.
export function describePerson(
  name: string,
  known: Partial<DrawnPerson> = {},
): DrawnPerson {
  function pick<Choice>(trait: string, choices: readonly Choice[]): Choice {
    const place = pickTrait({
      personName: name,
      trait: `person ${trait}`,
      choiceCount: choices.length,
    })

    // The place is always smaller than the number of choices.
    return choices[place] as Choice
  }

  return {
    skin: pick('skin', NEUTRAL_SKINS),
    faceShape: pick('faceShape', FACE_SHAPES),
    eyeShape: pick('eyeShape', EYE_SHAPES),
    eyeColor: 'brown',
    brows: pick('brows', ['soft', 'straight']),
    nose: pick('nose', NOSES),
    expression: pick('expression', EXPRESSIONS),
    hair: pick('hair', NEUTRAL_HAIRS),
    hairColor: pick('hairColor', NEUTRAL_HAIR_COLORS),
    facialHair: 'none',
    headCovering: 'none',
    headCoveringColor: 'slate',
    glasses: pick('glasses', GLASSES),
    clothes: pick('clothes', NEUTRAL_CLOTHES),
    clothesColor: pick('clothesColor', CLOTH_COLORS),
    background: pick('background', PERSON_BACKGROUNDS),
    hasEarrings: false,
    hasFreckles: false,
    hasMakeup: false,
    hasAgeLines: false,
    lean: pick('lean', LEANS),
    ...known,
  }
}
