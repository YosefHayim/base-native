import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { HintFrame, type HintProps } from './hint-parts'

export { type HintPressPlace, isHintClosedByTap } from './hint-parts'

// A short message above a control, with a tail that points at it.
export function Hint({ style, ...settings }: HintProps) {
  const styles = useStyles(createStyles)

  return (
    <HintFrame
      {...settings}
      style={[styles.anchor, style]}
      calloutStyle={styles.callout}
      messageStyle={styles.messageWords}
      tailStyle={styles.tail}
    />
  )
}

const TAIL_SIDE = 8
const TAIL_OUTSET = TAIL_SIDE / 2
const CALLOUT_MAX_WIDTH = 240
const MESSAGE_LINE_HEIGHT = 20

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    anchor: {
      alignItems: 'flex-start',
      alignSelf: 'flex-start',
    },
    callout: {
      alignSelf: 'flex-start',
      backgroundColor: design.foreground,
      borderRadius: design.radiusMedium,
      marginBottom: design.buttonPaddingSmall,
      maxWidth: CALLOUT_MAX_WIDTH,
      paddingHorizontal: design.buttonPaddingSmall,
      paddingVertical: design.actionGap,
    },
    messageWords: {
      color: design.background,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: MESSAGE_LINE_HEIGHT,
    },
    // A square turned on its corner, half under the callout.
    tail: {
      backgroundColor: design.foreground,
      bottom: -TAIL_OUTSET,
      height: TAIL_SIDE,
      left: '50%',
      marginLeft: -TAIL_OUTSET,
      position: 'absolute',
      transform: [{ rotate: '45deg' }],
      width: TAIL_SIDE,
    },
  })

  return styles
}

prepareStyles(createStyles)
