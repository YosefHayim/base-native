import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  FlipCardPressArea,
  type FlipCardProps,
  FlipCardRoot,
  FlipCardSides,
} from './flip-card-parts'

export type { FlipDirection } from './flip-card-parts'

export function FlipCard(settings: FlipCardProps) {
  const styles = useStyles(createStyles)

  return (
    <FlipCardRoot
      {...settings}
      frameStyle={styles.frame}
      turnMilliseconds={TURN_MILLISECONDS}
    >
      <FlipCardSides eyeDistance={EYE_DISTANCE} sideStyle={styles.side} />
      <FlipCardPressArea style={styles.pressArea} />
    </FlipCardRoot>
  )
}

const TURN_MILLISECONDS = 480
const EYE_DISTANCE = 1100

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    side: {
      flexGrow: 1,
      minHeight: 160,
      justifyContent: 'center',
      padding: design.dialogPadding,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    pressArea: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
  })

  return styles
}

prepareStyles(createStyles)
