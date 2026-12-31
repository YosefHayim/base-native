import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { prepareStyles, useStyles } from '../design/touchmade'
import { isNecessary, type PrivacyPurpose } from './privacy-choices-rules'
import { PurposeRow } from './privacy-choices-screen/row'
import {
  type PrivacyChoicesWords,
  usePrivacyChoicesWords,
} from './privacy-choices-screen/words'
import { ScreenRowGroup } from './screen-row'

interface PrivacySwitchesProps {
  purposes: readonly PrivacyPurpose[]
  // The purposes that are on. A purpose that isn't necessary is off without it.
  acceptedIds: readonly string[]
  disabled?: boolean
  words?: Partial<PrivacyChoicesWords> | undefined
  onSwitch: (purposeId: string) => void
  style?: StyleProp<ViewStyle>
}

// One switch for each purpose, and under them what is always on.
export function PrivacySwitches({
  purposes,
  acceptedIds,
  disabled = false,
  words: passedWords,
  onSwitch,
  style,
}: PrivacySwitchesProps) {
  const styles = useStyles(createStyles)
  const words = usePrivacyChoicesWords(passedWords)
  const optionalPurposes = purposes.filter(function isOptional(purpose) {
    return isNecessary(purpose) == false
  })
  const necessaryPurposes = purposes.filter(isNecessary)

  if (purposes.length == 0) {
    return null
  }

  function showPurpose(purpose: PrivacyPurpose) {
    return (
      <PurposeRow
        accepted={acceptedIds.includes(purpose.id)}
        disabled={disabled}
        key={purpose.id}
        purpose={purpose}
        words={words}
        onSwitch={onSwitch}
      />
    )
  }

  return (
    <View style={[styles.groups, style]}>
      {optionalPurposes.length > 0 && (
        <ScreenRowGroup>{optionalPurposes.map(showPurpose)}</ScreenRowGroup>
      )}

      {necessaryPurposes.length > 0 && (
        <ScreenRowGroup title={words.alwaysOn}>
          {necessaryPurposes.map(showPurpose)}
        </ScreenRowGroup>
      )}
    </View>
  )
}

function createStyles() {
  const styles = StyleSheet.create({
    groups: {
      gap: 28,
    },
  })

  return styles
}

prepareStyles(createStyles)
