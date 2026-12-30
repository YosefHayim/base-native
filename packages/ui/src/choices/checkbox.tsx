import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  CheckboxBox,
  CheckboxFilling,
  type CheckboxProps,
  CheckboxSign,
} from './checkbox-parts'

export function Checkbox({ children, ...settings }: CheckboxProps) {
  const styles = useStyles(createStyles)

  return (
    <CheckboxBox
      {...settings}
      boxStyle={[styles.box, settings.disabled && styles.disabled]}
    >
      <CheckboxFilling style={styles.filling}>
        <CheckboxSign style={styles.sign}>{children}</CheckboxSign>
      </CheckboxFilling>
    </CheckboxBox>
  )
}

const LINE_WIDTH = 1.5

// Any rounder, and it looks like a radio button.
const ROUNDEST_CORNER = 5

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    box: {
      width: design.switchThumb,
      height: design.switchThumb,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: LINE_WIDTH,
      borderRadius: Math.min(design.radiusMedium / 2, ROUNDEST_CORNER),
      borderColor: design.emptyControl,
      backgroundColor: design.background,
    },
    // Lies on top of the empty box, its line included.
    filling: {
      position: 'absolute',
      top: -LINE_WIDTH,
      left: -LINE_WIDTH,
      width: design.switchThumb,
      height: design.switchThumb,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: LINE_WIDTH,
      borderRadius: Math.min(design.radiusMedium / 2, ROUNDEST_CORNER),
      borderColor: design.chosenControl,
      backgroundColor: design.primary,
    },
    sign: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize,
      textAlign: 'center',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
