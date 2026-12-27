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

import { Face } from './face'

const plainPerson: DrawnPerson = {
  skin: 'honey',
  faceShape: 'oval',
  eyeShape: 'open',
  eyeColor: 'brown',
  brows: 'soft',
  nose: 'straight',
  expression: 'calm',
  hair: 'crop',
  hairColor: 'darkBrown',
  facialHair: 'none',
  headCovering: 'none',
  headCoveringColor: 'moss',
  glasses: 'none',
  clothes: 'roundNeck',
  clothesColor: 'slate',
  background: 'stone',
  hasEarrings: false,
  hasFreckles: false,
  hasMakeup: false,
  hasAgeLines: false,
  lean: 0,
}

const choices: Partial<Record<keyof DrawnPerson, readonly unknown[]>> = {
  hair: HAIRS,
  headCovering: HEAD_COVERINGS,
  facialHair: FACIAL_HAIRS,
  skin: SKINS,
  hairColor: HAIR_COLORS,
  faceShape: FACE_SHAPES,
  eyeShape: EYE_SHAPES,
  eyeColor: EYE_COLORS,
  brows: BROWS,
  nose: NOSES,
  expression: EXPRESSIONS,
  glasses: GLASSES,
  clothes: CLOTHES,
  clothesColor: CLOTH_COLORS,
  headCoveringColor: CLOTH_COLORS,
  background: PERSON_BACKGROUNDS,
  hasEarrings: [true],
  hasFreckles: [true],
  hasMakeup: [true],
  hasAgeLines: [true],
  lean: [-4, 4],
}

// Every word of the description, one row for each feature.
export function EveryChoice() {
  return (
    <View style={looks.rows} testID="every-choice">
      {Object.entries(choices).map(function drawFeature([feature, options]) {
        return (
          <View key={feature} style={looks.row}>
            {options.map(function drawOption(option) {
              return (
                <Face
                  key={String(option)}
                  name={`${feature} ${option}`}
                  person={{
                    ...plainPerson,
                    ...(feature == 'headCoveringColor' && {
                      headCovering: 'beanie',
                    }),
                    [feature]: option,
                  }}
                  size={112}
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
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 40,
    rowGap: 16,
    maxWidth: 1500,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
})
