import { StyleSheet } from 'react-native'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  StepperAmount,
  StepperBox,
  StepperButton,
  type StepperProps,
} from './stepper-parts'

export { clampStepperAmount, readNextAmount } from './stepper-parts'

const MINUS_MARK = '−'
const PLUS_MARK = '+'
const AMOUNT_FIELD_MIN_WIDTH = 48
const PRESSED_SCALE = 0.92
const MARK_SIZE = 20
const MARK_LINE_HEIGHT = 22

export function Stepper(settings: StepperProps) {
  const styles = useStyles(createStyles)

  return (
    <StepperBox
      {...settings}
      frameStyle={styles.frame}
      focusedFrameStyle={styles.frameFocused}
      disabledFrameStyle={styles.disabled}
    >
      <StepperButton
        direction="down"
        mark={MINUS_MARK}
        plateStyle={styles.markPlate}
        pressedPlateStyle={styles.markPlatePressed}
        limitPlateStyle={styles.markPlateAtLimit}
        markStyle={styles.mark}
        limitMarkStyle={styles.quietMark}
      />

      <StepperAmount
        narrowestWidth={AMOUNT_FIELD_MIN_WIDTH}
        style={styles.amountField}
        focusedStyle={styles.amountFocused}
        hiddenStyle={styles.hiddenAmount}
        movingPlaceStyle={styles.movingAmount}
        movingNumberStyle={styles.movingNumber}
      />

      <StepperButton
        direction="up"
        mark={PLUS_MARK}
        plateStyle={styles.markPlate}
        pressedPlateStyle={styles.markPlatePressed}
        limitPlateStyle={styles.markPlateAtLimit}
        markStyle={styles.mark}
        limitMarkStyle={styles.quietMark}
      />
    </StepperBox>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: design.captionGap,
    },
    frameFocused: {
      borderColor: design.focusRing,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    // The round button behind the minus and the plus.
    markPlate: {
      width: design.controlHeight,
      height: design.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.controlHeight / 2,
      borderWidth: 1,
      borderColor: design.secondaryPressed,
      backgroundColor: design.secondary,
    },
    markPlatePressed: {
      backgroundColor: design.secondaryPressed,
      transform: [{ scale: PRESSED_SCALE }],
    },
    markPlateAtLimit: {
      borderColor: design.border,
      backgroundColor: design.transparent,
    },
    mark: {
      color: design.foreground,
      fontSize: MARK_SIZE,
      lineHeight: MARK_LINE_HEIGHT,
      fontWeight: '500',
    },
    quietMark: {
      color: design.mutedForeground,
      opacity: design.disabledOpacity,
    },
    amountField: {
      minWidth: AMOUNT_FIELD_MIN_WIDTH,
      height: design.controlHeight,
      margin: 0,
      paddingVertical: 0,
      paddingHorizontal: design.buttonPaddingExtraSmall,
      borderWidth: 0,
      backgroundColor: design.transparent,
      color: design.foreground,
      fontSize: design.bodySize,
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
      textAlignVertical: 'center',
      outlineStyle: 'solid',
      outlineWidth: 0,
      outlineColor: design.transparent,
    },
    hiddenAmount: {
      color: design.transparent,
    },
    movingAmount: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    movingNumber: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontVariant: ['tabular-nums'],
    },
    amountFocused: {
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
  })

  return styles
}

prepareStyles(createStyles)
