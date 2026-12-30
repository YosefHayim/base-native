import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  PhoneBox,
  PhoneCountries,
  PhoneCountryButton,
  type PhoneFieldProps,
  PhoneInput,
} from './phone-field-parts'

export function PhoneField(settings: PhoneFieldProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <PhoneBox settings={settings}>
      <PhoneCountryButton
        style={styles.country}
        dialStyle={styles.dial}
        arrowColor={design.mutedForeground}
        openArrowColor={design.foreground}
      />
      <PhoneInput slotStyle={styles.inputSlot} style={styles.input} />
      <PhoneCountries />
    </PhoneBox>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    country: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      paddingStart: design.fieldPaddingHorizontal,
      paddingEnd: design.captionGap,
    },
    dial: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      writingDirection: 'ltr',
    },
    // The number itself always runs from left to right, so only what is around
    // it can tell the two sides of the field apart.
    inputSlot: {
      flex: 1,
      minWidth: 0,
      paddingEnd: design.fieldPaddingHorizontal - design.captionGap,
    },
    input: {
      flex: 1,
      minWidth: 0,
      margin: 0,
      paddingVertical: 0,
      paddingHorizontal: design.captionGap,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      outlineStyle: 'solid',
      outlineWidth: 0,
      writingDirection: 'ltr',
    },
  })

  return styles
}

prepareStyles(createStyles)
