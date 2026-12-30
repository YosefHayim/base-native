import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  RadioChoice,
  RadioDot,
  RadioGroupBox,
  type RadioGroupItemProps,
  type RadioGroupOrientation,
  type RadioGroupProps,
  RadioWords,
} from './radio-group-parts'

export {
  isRadioSelected,
  type RadioGroupOrientation,
} from './radio-group-parts'

export function RadioGroup({
  orientation = 'vertical',
  style,
  ...settings
}: RadioGroupProps) {
  const styles = useStyles(createStyles)
  const directionStyle = pickGroupDirection(orientation, styles)

  return (
    <RadioGroupBox
      {...settings}
      travellingDotStyle={styles.travellingDot}
      style={[styles.group, directionStyle, style]}
    />
  )
}

export function RadioGroupItem({ children, ...settings }: RadioGroupItemProps) {
  const styles = useStyles(createStyles)

  return (
    <RadioChoice
      {...settings}
      choiceStyle={styles.choice}
      blockedStyle={styles.blocked}
    >
      <View style={styles.circle}>
        <RadioDot style={styles.dot} shownStyle={styles.shownDot} />
      </View>
      <RadioWords style={styles.words}>{children}</RadioWords>
    </RadioChoice>
  )
}

const CIRCLE_BORDER_WIDTH = 1.5

function createStyles(design: Design) {
  // The selected mark is half the ring, matching the shadcn size-2 dot.
  const circleRadius = design.switchThumb / 2
  const selectedDotRadius = circleRadius / 2

  const styles = StyleSheet.create({
    group: {
      gap: design.dialogGap,
    },
    column: {
      flexDirection: 'column',
      alignItems: 'flex-start',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    circle: {
      width: design.switchThumb,
      height: design.switchThumb,
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: CIRCLE_BORDER_WIDTH,
      borderColor: design.emptyControl,
      borderRadius: circleRadius,
      backgroundColor: design.transparent,
    },
    dot: {
      width: circleRadius,
      height: circleRadius,
    },
    // Android draws a square when the color comes later than the round corners.
    shownDot: {
      borderRadius: selectedDotRadius,
      backgroundColor: design.chosenControl,
    },
    travellingDot: {
      backgroundColor: design.chosenControl,
    },
    blocked: {
      opacity: design.disabledOpacity,
    },
    words: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickGroupDirection(
  orientation: RadioGroupOrientation,
  styles: Styles,
) {
  switch (orientation) {
    case 'vertical':
      return styles.column

    case 'horizontal':
      return styles.row
  }
}

prepareStyles(createStyles)
