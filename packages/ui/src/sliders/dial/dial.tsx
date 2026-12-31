import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { neverScrolls } from '../../device/web-touches'
import { Text } from '../../words-and-labels/text/text'
import {
  DialFace,
  DialKnobShadow,
  DialMiddle,
  DialNumber,
  type DialProps,
  DialRoot,
  DialUnit,
} from './parts'

export type { DialSize } from './parts'

export function Dial(settings: DialProps) {
  const styles = useStyles(createStyles)

  return (
    <DialRoot
      {...settings}
      dialStyle={styles.dial}
      disabledStyle={styles.disabled}
      frameStyle={styles.frame}
      sides={SIDES}
    >
      <DialKnobShadow style={styles.knobShadow} />

      <DialFace />

      <DialMiddle style={styles.middle}>
        <View style={styles.amount}>
          <DialNumber share={NUMBER_SHARE} style={styles.number} />
          <DialUnit
            share={UNIT_SHARE}
            signStyle={styles.sign}
            style={styles.unit}
          />
        </View>

        <Text
          maxFontSizeMultiplier={1.2}
          numberOfLines={2}
          style={styles.label}
        >
          {settings.label}
        </Text>
      </DialMiddle>
    </DialRoot>
  )
}

const SIDES = { sm: 160, md: 216, lg: 280 }

// The height of the letters, as a share of the dial's width.
const NUMBER_SHARE = 0.2
const UNIT_SHARE = 0.08

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignItems: 'center',
    },
    dial: {
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    disabled: {
      cursor: 'auto',
      opacity: design.disabledOpacity,
    },
    knobShadow: {
      boxShadow: design.panelShadow,
    },
    middle: {
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    amount: {
      flexDirection: 'row',
      gap: 3,
    },
    number: {
      color: design.foreground,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -1,
      textAlign: 'center',
    },
    unit: {
      paddingTop: 3,
      color: design.mutedForeground,
      fontWeight: '500',
    },
    // A sign hangs beside the number, so the number itself stays in the middle.
    // Signs such as ° and % stand on the right in right-to-left languages too.
    sign: {
      position: 'absolute',
      left: '100%',
      marginLeft: 2,
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
