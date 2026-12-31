// How a loading cover works. How it looks is in loading-cover.tsx.
import { type ReactNode, useEffect, useLayoutEffect } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { Announcement } from '../../device/announcement'
import { rememberFocus } from '../../device/loading-cover-focus'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useCoverVisible } from '../use-cover-visible'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

export interface LoadingCoverProps {
  children: ReactNode
  busy: boolean
  label: string
  // Milliseconds until the cover shows. Touches stop at once.
  delay?: number
  style?: StyleProp<ViewStyle>
}

interface LoadingCoverBoxProps extends LoadingCoverProps {
  // What comes over the content while it waits.
  plate: ReactNode
  coverStyle: StyleProp<ViewStyle>
  // How much of the content stays to be seen under the cover.
  coveredOpacity: number
}

interface CoverArrivalProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

const FADE_MILLISECONDS = 200

// The content only fades back, with nothing drawn over it, so the cover fits
// every shape and the size never changes.
export function LoadingCoverBox({
  children,
  busy,
  label,
  delay = 300,
  style,
  plate,
  coverStyle,
  coveredOpacity,
}: LoadingCoverBoxProps) {
  const timeScale = useTimeScale()
  const isVisible = useCoverVisible(busy, delay)
  const contentOpacity = useAnimatedValue(1)

  // Nothing can be pressed from the first moment until the cover is gone.
  const isBlocked = busy || isVisible

  useLayoutEffect(
    function keepFocusForLater() {
      if (isBlocked == false) {
        return
      }

      const giveFocusBack = rememberFocus()

      return giveFocusBack
    },
    [isBlocked],
  )

  useEffect(
    function fadeContent() {
      let opacity = 1

      if (isVisible) {
        opacity = coveredOpacity
      }

      const fade = Animated.timing(contentOpacity, {
        toValue: opacity,
        duration: FADE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      fade.start()

      return function stopFade() {
        fade.stop()
      }
    },
    [contentOpacity, coveredOpacity, isVisible, timeScale],
  )

  let spokenWords = ''

  if (isVisible) {
    spokenWords = label
  }

  return (
    <View aria-busy={busy} style={style}>
      <Animated.View
        aria-hidden={isBlocked}
        inert={isBlocked}
        pointerEvents={pickPointerEvents(isBlocked)}
        style={[
          styles.content,
          hasOwnHeight(style) && styles.fillingContent,
          { opacity: contentOpacity },
        ]}
      >
        {children}
      </Animated.View>

      {isBlocked && <View style={coverStyle}>{isVisible && plate}</View>}

      <Announcement words={spokenWords} />
    </View>
  )
}

// Grows and fades in when it appears.
export function CoverArrival({ style, children }: CoverArrivalProps) {
  const timeScale = useTimeScale()
  const arrival = useAnimatedValue(0)

  useEffect(
    function arrive() {
      const arriving = Animated.timing(arrival, {
        toValue: 1,
        duration: FADE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      arriving.start()

      return function stopArriving() {
        arriving.stop()
      }
    },
    [arrival, timeScale],
  )

  const scale = arrival.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1],
  })

  return (
    <Animated.View
      style={[style, { opacity: arrival, transform: [{ scale }] }]}
    >
      {children}
    </Animated.View>
  )
}

// The content fills a place with a height, such as a whole screen. Without one
// a phone would stretch it over all the room that is left.
function hasOwnHeight(style: StyleProp<ViewStyle>): boolean {
  const outside = StyleSheet.flatten(style) ?? {}

  return (
    outside.height != null ||
    outside.minHeight != null ||
    outside.flex != null ||
    outside.flexGrow != null
  )
}

function pickPointerEvents(isBlocked: boolean): 'none' | 'auto' {
  if (isBlocked) {
    return 'none'
  }

  return 'auto'
}

const styles = StyleSheet.create({
  content: {
    flexShrink: 1,
  },
  fillingContent: {
    flexGrow: 1,
  },
})
