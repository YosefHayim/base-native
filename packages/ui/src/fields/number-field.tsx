import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Icon } from '../icons/icon'
import {
  NumberBox,
  type NumberFieldProps,
  NumberInput,
  NumberStep,
  NumberUnit,
} from './number-field-parts'

export function NumberField(settings: NumberFieldProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <NumberBox settings={settings}>
      <NumberInput style={styles.input} />
      <NumberUnit style={styles.unitSlot} wordsStyle={styles.unit} />

      <NumberStep
        direction="down"
        slotStyle={styles.stepSlot}
        style={styles.step}
        pressedStyle={styles.stepPressed}
        atLimitStyle={styles.markAtLimit}
      >
        <Icon
          color={design.foreground}
          height={STEP_MARK_SIZE}
          name="minus"
          width={STEP_MARK_SIZE}
        />
      </NumberStep>

      <NumberStep
        direction="up"
        slotStyle={styles.stepSlot}
        style={styles.step}
        pressedStyle={styles.stepPressed}
        atLimitStyle={styles.markAtLimit}
      >
        <Icon
          color={design.foreground}
          height={STEP_MARK_SIZE}
          name="plus"
          width={STEP_MARK_SIZE}
        />
      </NumberStep>
    </NumberBox>
  )
}

const STEP_MARK_SIZE = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    input: {
      flex: 1,
      minWidth: 0,
      margin: 0,
      paddingVertical: 0,
      paddingHorizontal: design.fieldPaddingHorizontal,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    unitSlot: {
      justifyContent: 'center',
      paddingEnd: design.fieldPaddingHorizontal,
    },
    unit: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    stepSlot: {
      width: design.controlHeightLarge,
      borderStartWidth: 1,
      borderColor: design.input,
    },
    step: {
      flex: 1,
      margin: 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Math.max(design.radiusMedium - 3, 0),
    },
    stepPressed: {
      backgroundColor: design.secondary,
    },
    markAtLimit: {
      opacity: 0.3,
    },
  })

  return styles
}

prepareStyles(createStyles)
