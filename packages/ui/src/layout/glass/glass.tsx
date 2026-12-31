import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { GlassBox, type GlassProps } from './glass-parts'

export type { GlassLayout, GlassVariant } from './glass-parts'

export function Glass({
  layout = 'card',
  variant = 'regular',
  style,
  ...settings
}: GlassProps) {
  const styles = useStyles(createStyles)
  const shapes = {
    card: {
      frame: styles.cardFrame,
      corners: styles.cardCorners,
      rim: styles.rim,
    },
    pill: {
      frame: styles.pillFrame,
      corners: styles.pillCorners,
      rim: styles.rim,
    },
    // A bar touches the edge of the screen, so only its inner edge shows.
    'top-bar': { frame: null, corners: null, rim: styles.topBarRim },
    'bottom-bar': { frame: null, corners: null, rim: styles.bottomBarRim },
  }
  const shape = shapes[layout]

  return (
    <GlassBox
      {...settings}
      variant={variant}
      style={[styles.frame, shape.frame, style]}
      cornerStyle={shape.corners}
      rimStyle={shape.rim}
      layerStyle={styles.layer}
      tintStyle={styles.tint}
      browserBlurStyle={styles.browserBlur}
    />
  )
}

// Light on the edge of glass is white in every design, like light on real glass.
const LIGHT_FROM_ABOVE = 'inset 0 1px 0 rgba(255, 255, 255, 0.5)'
const LIGHT_ALL_AROUND = 'inset 0 0 0 1px rgba(255, 255, 255, 0.16)'
const LIGHT_FROM_BELOW = 'inset 0 -10px 18px -14px rgba(255, 255, 255, 0.24)'
const SOFT_SHADOW =
  '0 14px 34px -12px rgba(0, 0, 0, 0.34), 0 2px 6px rgba(0, 0, 0, 0.1)'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    cardFrame: {
      padding: design.dialogGap,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      boxShadow: SOFT_SHADOW,
    },
    pillFrame: {
      alignSelf: 'center',
      borderRadius: 999,
      boxShadow: SOFT_SHADOW,
    },
    layer: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
    },
    cardCorners: {
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    pillCorners: {
      borderRadius: 999,
    },
    browserBlur: {
      backdropFilter: 'blur(22px) saturate(1.7)',
    },
    tint: {
      backgroundColor: design.background,
    },
    rim: {
      boxShadow: `${LIGHT_FROM_ABOVE}, ${LIGHT_ALL_AROUND}, ${LIGHT_FROM_BELOW}`,
    },
    topBarRim: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: design.border,
      boxShadow: LIGHT_FROM_BELOW,
    },
    bottomBarRim: {
      boxShadow: LIGHT_FROM_ABOVE,
    },
  })

  return styles
}

prepareStyles(createStyles)
