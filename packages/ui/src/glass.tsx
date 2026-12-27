import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { type GlassVariant, pickTintOpacity } from './glass-tint'
import { useReducedTransparency } from './glass-transparency'
import { canUseNativeDriver } from './native-driver'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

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
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const isTransparencyReduced = useReducedTransparency()
  const isWeb = Platform.OS == 'web'
  const tintOpacity = pickTintOpacity({
    variant,
    hasBlur: isWeb || blur != null,
    isTransparencyReduced,
  })

  const [tint] = useState(function createTint() {
    return new Animated.Value(tintOpacity)
  })

  useEffect(
    function changeTint() {
      const change = Animated.timing(tint, {
        toValue: tintOpacity,
        duration: pickMotionMilliseconds(isMotionReduced, CHANGE_MILLISECONDS),
        useNativeDriver: canUseNativeDriver(),
      })

      change.start()
    },
    [isMotionReduced, tint, tintOpacity],
  )

  const isSolid = tintOpacity == 1
  const shape = pickShape(layout, looks)
  const ownCorners = pickCorners(style)

  return (
    <View style={[looks.frame, shape.frame, style]}>
      <View
        pointerEvents="none"
        style={[
          looks.layer,
          shape.corners,
          ownCorners,
          isWeb && isSolid == false && looks.browserBlur,
        ]}
      >
        {isWeb == false && isSolid == false && blur}
        <Animated.View style={[looks.layer, looks.tint, { opacity: tint }]} />
      </View>

      <View
        pointerEvents="none"
        style={[looks.layer, shape.corners, ownCorners, shape.rim]}
      />

      {children}
    </View>
  )
}

const CHANGE_MILLISECONDS = 260

// Light on the edge of glass is white in every theme, like light on real glass.
const LIGHT_FROM_ABOVE = 'inset 0 1px 0 rgba(255, 255, 255, 0.5)'
const LIGHT_ALL_AROUND = 'inset 0 0 0 1px rgba(255, 255, 255, 0.16)'
const LIGHT_FROM_BELOW = 'inset 0 -10px 18px -14px rgba(255, 255, 255, 0.24)'
const SOFT_SHADOW =
  '0 14px 34px -12px rgba(0, 0, 0, 0.34), 0 2px 6px rgba(0, 0, 0, 0.1)'

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    cardFrame: {
      padding: theme.dialogGap,
      borderRadius: theme.radiusExtraLarge,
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
      borderRadius: theme.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    pillCorners: {
      borderRadius: 999,
    },
    browserBlur: {
      backdropFilter: 'blur(22px) saturate(1.7)',
    },
    tint: {
      backgroundColor: theme.background,
    },
    rim: {
      boxShadow: `${LIGHT_FROM_ABOVE}, ${LIGHT_ALL_AROUND}, ${LIGHT_FROM_BELOW}`,
    },
    // A bar touches the edge of the screen, so only its inner edge shows.
    topBarRim: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
      boxShadow: LIGHT_FROM_BELOW,
    },
    bottomBarRim: {
      boxShadow: LIGHT_FROM_ABOVE,
    },
  })

  return looks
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

type Looks = ReturnType<typeof describeLooks>

function pickShape(layout: GlassLayout, looks: Looks) {
  switch (layout) {
    case 'card':
      return {
        frame: looks.cardFrame,
        corners: looks.cardCorners,
        rim: looks.rim,
      }

    case 'pill':
      return {
        frame: looks.pillFrame,
        corners: looks.pillCorners,
        rim: looks.rim,
      }

    case 'top-bar':
      return { frame: null, corners: null, rim: looks.topBarRim }

    case 'bottom-bar':
      return { frame: null, corners: null, rim: looks.bottomBarRim }
  }
}

prepareLooks(describeLooks)
