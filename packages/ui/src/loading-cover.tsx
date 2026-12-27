import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Announcement } from './announcement'
import { rememberFocus } from './loading-cover-focus'
import { planCoverStep } from './loading-cover-time'
import { canUseNativeDriver } from './native-driver'
import { Spinner } from './spinner'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

interface LoadingCoverProps {
  children: ReactNode
  busy: boolean
  label: string
  // Milliseconds until the cover shows. Touches stop at once.
  delay?: number
  style?: StyleProp<ViewStyle>
}

interface CoverPlateProps {
  label: string
}

// The content only fades back, with nothing drawn over it, so the cover fits
// every shape and the size never changes.
export function LoadingCover({
  children,
  busy,
  label,
  delay = 300,
  style,
}: LoadingCoverProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const isVisible = useCoverVisible(busy, delay)
  const [contentOpacity] = useState(function createContentOpacity() {
    return new Animated.Value(1)
  })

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
      const fade = Animated.timing(contentOpacity, {
        toValue: readContentOpacity(isVisible),
        duration: pickMotionMilliseconds(isMotionReduced, FADE_MILLISECONDS),
        easing: Easing.out(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      fade.start()

      return function stopFade() {
        fade.stop()
      }
    },
    [contentOpacity, isMotionReduced, isVisible],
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
          looks.content,
          hasOwnHeight(style) && looks.fillingContent,
          { opacity: contentOpacity },
        ]}
      >
        {children}
      </Animated.View>

      {isBlocked && (
        <View style={looks.cover}>
          {isVisible && <CoverPlate label={label} />}
        </View>
      )}

      <Announcement words={spokenWords} />
    </View>
  )
}

function CoverPlate({ label }: CoverPlateProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [arrival] = useState(function createArrival() {
    return new Animated.Value(0)
  })

  useEffect(
    function arrive() {
      const arriving = Animated.timing(arrival, {
        toValue: 1,
        duration: pickMotionMilliseconds(isMotionReduced, FADE_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      arriving.start()

      return function stopArriving() {
        arriving.stop()
      }
    },
    [arrival, isMotionReduced],
  )

  const scale = arrival.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1],
  })

  return (
    <Animated.View
      style={[looks.plate, { opacity: arrival, transform: [{ scale }] }]}
    >
      <View aria-hidden={true}>
        <Spinner entrance="none" />
      </View>
      <Text numberOfLines={2} style={looks.label}>
        {label}
      </Text>
    </Animated.View>
  )
}

function useCoverVisible(busy: boolean, delay: number): boolean {
  const [isVisible, setIsVisible] = useState(false)
  const visibleSince = useRef(0)

  useEffect(
    function followWork() {
      const step = planCoverStep({
        busy,
        visible: isVisible,
        delay,
        visibleMilliseconds: Date.now() - visibleSince.current,
      })

      if (step == null) {
        return
      }

      const stepTimer = setTimeout(function takeStep() {
        visibleSince.current = Date.now()
        setIsVisible(step.visible)
      }, step.afterMilliseconds)

      return function stopWaiting() {
        clearTimeout(stepTimer)
      }
    },
    [busy, delay, isVisible],
  )

  return isVisible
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

function readContentOpacity(isVisible: boolean): number {
  if (isVisible) {
    return COVERED_OPACITY
  }

  return 1
}

function pickPointerEvents(isBlocked: boolean): 'none' | 'auto' {
  if (isBlocked) {
    return 'none'
  }

  return 'auto'
}

const FADE_MILLISECONDS = 200
const COVERED_OPACITY = 0.35

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    content: {
      flexShrink: 1,
    },
    fillingContent: {
      flexGrow: 1,
    },
    cover: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    plate: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: theme.actionGap + 2,
      maxWidth: '100%',
      minHeight: theme.controlHeightLarge,
      paddingHorizontal: theme.buttonPaddingHorizontal,
      paddingVertical: theme.actionGap,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: theme.background,
      boxShadow: theme.panelShadow,
    },
    label: {
      color: theme.foreground,
      flexShrink: 1,
      fontSize: theme.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
  })

  return looks
}

prepareLooks(describeLooks)
