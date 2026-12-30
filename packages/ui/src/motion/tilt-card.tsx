import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { type TiltCardProps, TiltCardRoot } from './tilt-card-parts'

export type { PhoneAngle } from './tilt-card-lean'
export type { ListenToPhone } from './tilt-card-movement'
export { TiltLayer } from './tilt-card-parts'

export function TiltCard(settings: TiltCardProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <TiltCardRoot
      {...settings}
      cardStyle={styles.card}
      pressedScale={PRESSED_SCALE}
      shadowStyle={styles.shadow}
      shadowWay={SHADOW_WAY}
      surfaceStyle={styles.surface}
      usualRadius={design.radiusExtraLarge}
    />
  )
}

const SHADOW_WAY = 9
const SHADOW_INSET = 10
const PRESSED_SCALE = 0.98

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      flexGrow: 1,
    },
    // Smaller than the card, so only the shadow itself ever shows.
    shadow: {
      position: 'absolute',
      top: SHADOW_INSET,
      bottom: SHADOW_INSET,
      start: SHADOW_INSET,
      end: SHADOW_INSET,
      borderCurve: 'continuous',
      boxShadow: design.panelShadow,
    },
    surface: {
      flexGrow: 1,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
  })

  return styles
}

prepareStyles(createStyles)
