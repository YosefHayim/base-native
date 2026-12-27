import { StyleSheet, View } from 'react-native'
import {
  BROWS,
  CLOTH_COLORS,
  CLOTHES,
  type DrawnPerson,
  EXPRESSIONS,
  EYE_COLORS,
  EYE_SHAPES,
  FACE_SHAPES,
  FACIAL_HAIRS,
  GLASSES,
  HAIR_COLORS,
  HAIRS,
  HEAD_COVERINGS,
  NOSES,
  PERSON_BACKGROUNDS,
  SKINS,
} from 'touchmade/people-description'

import { RoundPerson } from './round-person'

const ANYBODY: Partial<DrawnPerson> = {
  skin: 'honey',
  faceShape: 'oval',
  eyeShape: 'open',
  eyeColor: 'hazel',
  brows: 'soft',
  nose: 'straight',
  expression: 'calm',
  hair: 'crop',
  hairColor: 'brown',
  facialHair: 'none',
  headCovering: 'none',
  headCoveringColor: 'moss',
  glasses: 'none',
  clothes: 'roundNeck',
  clothesColor: 'navy',
  background: 'stone',
  hasEarrings: false,
  hasFreckles: false,
  hasMakeup: false,
  hasAgeLines: false,
  lean: 0,
}

// One row for each thing that can be chosen, and nothing else changes in it.
const ROWS: readonly (readonly Partial<DrawnPerson>[])[] = [
  HAIRS.map(function wear(hair) {
    return { hair }
  }),
  HEAD_COVERINGS.map(function cover(headCovering) {
    return { headCovering, hair: 'waves' as const }
  }),
  FACIAL_HAIRS.map(function growBeard(facialHair) {
    return { facialHair }
  }),
  SKINS.map(function pickSkin(skin) {
    return { skin }
  }),
  HAIR_COLORS.map(function dye(hairColor) {
    return { hairColor, hair: 'bob' as const }
  }),
  FACE_SHAPES.map(function pickFace(faceShape) {
    return { faceShape }
  }),
  EYE_SHAPES.map(function pickEyes(eyeShape) {
    return { eyeShape }
  }),
  EYE_COLORS.map(function pickEyeColor(eyeColor) {
    return { eyeColor }
  }),
  BROWS.map(function pickBrows(brows) {
    return { brows }
  }),
  NOSES.map(function pickNose(nose) {
    return { nose }
  }),
  EXPRESSIONS.map(function pickExpression(expression) {
    return { expression }
  }),
  GLASSES.map(function pickGlasses(glasses) {
    return { glasses }
  }),
  CLOTHES.map(function dress(clothes) {
    return { clothes }
  }),
  CLOTH_COLORS.map(function pickCloth(clothesColor) {
    return { clothesColor }
  }),
  PERSON_BACKGROUNDS.map(function pickBackground(background) {
    return { background }
  }),
  [
    { hasEarrings: true },
    { hasFreckles: true },
    { hasMakeup: true },
    { hasAgeLines: true },
  ],
  [{ lean: -4 }, { lean: -2 }, { lean: 0 }, { lean: 2 }, { lean: 4 }],
]

export function EveryChoice() {
  return (
    <View style={looks.rows} testID="choices">
      {ROWS.map(function drawRow(choices) {
        return (
          <View key={JSON.stringify(choices)} style={looks.row}>
            {choices.map(function drawChoice(choice) {
              const words = JSON.stringify(choice)

              return (
                <RoundPerson
                  key={words}
                  name={words}
                  person={{ ...ANYBODY, ...choice }}
                  size={72}
                />
              )
            })}
          </View>
        )
      })}
    </View>
  )
}

const looks = StyleSheet.create({
  rows: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 40,
    rowGap: 20,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    maxWidth: '100%',
    gap: 8,
  },
})
