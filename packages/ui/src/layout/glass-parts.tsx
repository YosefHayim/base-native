// How glass works. How it looks is in glass.tsx.
import { type ReactNode, useEffect } from 'react'
import {
  Animated,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { type GlassVariant, pickTintOpacity } from './glass-tint'
import { useReducedTransparency } from './glass-transparency'

export type { GlassVariant }
export type GlassLayout = 'card' | 'pill' | 'top-bar' | 'bottom-bar'

// React Native's styles leave out backdropFilter. React Native Web gives it to
// the browser, which blurs what lies behind.
declare module 'react-native' {
  interface ViewStyle {
    backdropFilter?: string
  }
}

export interface GlassProps {
  children?: ReactNode
  blur?: ReactNode
  layout?: GlassLayout
  variant?: GlassVariant
  style?: StyleProp<ViewStyle>
}

interface GlassBoxProps extends GlassProps {
  variant: GlassVariant
  // The corners that the app gives in `style` are added to these.
  cornerStyle: StyleProp<ViewStyle>
  rimStyle: StyleProp<ViewStyle>
  layerStyle: StyleProp<ViewStyle>
  tintStyle: StyleProp<ViewStyle>
  browserBlurStyle: StyleProp<ViewStyle>
}

const CHANGE_MILLISECONDS = 260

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

export function GlassBox({
  children,
  blur,
  variant,
  style,
  cornerStyle,
  rimStyle,
  layerStyle,
  tintStyle,
  browserBlurStyle,
}: GlassBoxProps) {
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
  const ownCorners = pickCorners(style)

  return (
    <View style={style}>
      <View
        pointerEvents="none"
        style={[
          layerStyle,
          cornerStyle,
          ownCorners,
          isWeb && isSolid == false && browserBlurStyle,
        ]}
      >
        {isWeb == false && isSolid == false && blur}
        <Animated.View style={[layerStyle, tintStyle, { opacity: tint }]} />
      </View>

      <View
        pointerEvents="none"
        style={[layerStyle, cornerStyle, ownCorners, rimStyle]}
      />

      {children}
    </View>
  )
}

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
