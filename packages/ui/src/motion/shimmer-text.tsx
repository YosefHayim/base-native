import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { type ShimmerTextProps, ShimmerTextRoot } from './shimmer-text-parts'

export { planLightPath, type ShimmerTextSize } from './shimmer-text-parts'

export function ShimmerText(settings: ShimmerTextProps) {
  const styles = useStyles(createStyles)

  return (
    <ShimmerTextRoot
      {...settings}
      frameStyle={styles.frame}
      letterStyles={{
        sm: styles.lettersSmall,
        md: styles.lettersMedium,
        lg: styles.lettersLarge,
      }}
      lightStyle={styles.lightInk}
      passMilliseconds={PASS_MILLISECONDS}
      pauseMilliseconds={PAUSE_MILLISECONDS}
      restingStyle={styles.restingInk}
    />
  )
}

const PASS_MILLISECONDS = 1650
const PAUSE_MILLISECONDS = 550

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'flex-start',
    },
    lettersSmall: {
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: design.labelSize * 1.5,
    },
    lettersMedium: {
      fontSize: design.bodySize,
      fontWeight: '500',
      lineHeight: design.bodySize * 1.5,
    },
    lettersLarge: {
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.6,
      lineHeight: design.pageTitleSize * 1.25,
    },
    restingInk: {
      color: design.mutedForeground,
    },
    lightInk: {
      color: design.primaryInk,
      opacity: 0.35,
      userSelect: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
