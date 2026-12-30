import { type ReactNode, useEffect } from 'react'
import {
  Animated,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { type GlassVariant, pickTintOpacity } from './glass-tint'
import { useReducedTransparency } from './glass-transparency'

export type { GlassVariant } from './glass-tint'
export type GlassLayout = 'card' | 'pill' | 'top-bar' | 'bottom-bar'

// React Native's styles leave out backdropFilter. React Native Web gives it to
// the browser, which blurs what lies behind.
declare module 'react-native' {
  interface ViewStyle {
    backdropFilter?: string
  }
}

interface GlassProps {
  children?: ReactNode
  blur?: ReactNode
  layout?: GlassLayout
  variant?: GlassVariant
  style?: StyleProp<ViewStyle>
}

export function Glass({
  children,
  blur,
  layout = 'card',
  variant = 'regular',
  style,
}: GlassProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const isTransparencyReduced = useReducedTransparency()
  const isWeb = Platform.OS == 'web'
  const tintOpacity = pickTintOpacity({
    variant,
    hasBlur: isWeb || blur != null,
    isTransparencyReduced,
  })

  const tint = useAnimatedValue(tintOpacity)

  useEffect(
    function changeTint() {
      const change = Animated.timing(tint, {
        toValue: tintOpacity,
        duration: CHANGE_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      change.start()
    },
    [tint, tintOpacity, timeScale],
  )

  const isSolid = tintOpacity == 1
  const shape = pickShape(layout, styles)
  const ownCorners = pickCorners(style)

  return (
    <View style={[styles.frame, shape.frame, style]}>
      <View
        pointerEvents="none"
        style={[
          styles.layer,
          shape.corners,
          ownCorners,
          isWeb && isSolid == false && styles.browserBlur,
        ]}
      >
        {isWeb == false && isSolid == false && blur}
        <Animated.View style={[styles.layer, styles.tint, { opacity: tint }]} />
      </View>

      <View
        pointerEvents="none"
        style={[styles.layer, shape.corners, ownCorners, shape.rim]}
      />

      {children}
    </View>
  )
}

const CHANGE_MILLISECONDS = 260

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
    // A bar touches the edge of the screen, so only its inner edge shows.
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

const CORNER_NAMES = [
  'borderRadius',
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomLeftRadius',
  'borderBottomRightRadius',
  'borderTopStartRadius',
  'borderTopEndRadius',
  'borderBottomStartRadius',
  'borderBottomEndRadius',
] as const

// Browsers don't always cut a blur along the corners of the card around it, so
// the blur, the tint and the rim get the corners the app gives the glass.
function pickCorners(style: StyleProp<ViewStyle>): ViewStyle {
  const frame = StyleSheet.flatten(style)
  let corners: ViewStyle = {}

  if (frame == null) {
    return corners
  }

  for (const cornerName of CORNER_NAMES) {
    if (frame[cornerName] != null) {
      corners = { ...corners, [cornerName]: frame[cornerName] }
    }
  }

  return corners
}

type Styles = ReturnType<typeof createStyles>

function pickShape(layout: GlassLayout, styles: Styles) {
  switch (layout) {
    case 'card':
      return {
        frame: styles.cardFrame,
        corners: styles.cardCorners,
        rim: styles.rim,
      }

    case 'pill':
      return {
        frame: styles.pillFrame,
        corners: styles.pillCorners,
        rim: styles.rim,
      }

    case 'top-bar':
      return { frame: null, corners: null, rim: styles.topBarRim }

    case 'bottom-bar':
      return { frame: null, corners: null, rim: styles.bottomBarRim }
  }
}

prepareStyles(createStyles)
