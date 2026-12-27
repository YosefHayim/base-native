import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  I18nManager,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { useDirection } from './direction'
import { canUseNativeDriver } from './native-driver'
import type { SocialButtonStatus } from './social-button'
import { useFade } from './social-button-status'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

// The words of the app, and the words that take their place for a while.
export interface ButtonWords {
  label: string | null
  loadingLabel: string | undefined
  failedLabel: string | undefined
}

export interface WordsWidths {
  label: number
  loading: number
  failed: number
}

interface SocialWordsProps {
  color: string
  words: ButtonWords
  shownStatus: SocialButtonStatus
  // The most the words may take, beside the logo.
  room: number
  onMeasure: (measured: Partial<WordsWidths>) => void
}

interface StatusWordsProps {
  color: string
  isShown: boolean
  room: number
  words: string | undefined
  onMeasure: (width: number) => void
}

interface ShownWords {
  words: ButtonWords
  widths: WordsWidths
  shownStatus: SocialButtonStatus
}

interface WordsShiftPlan {
  labelWidth: number
  shownWidth: number
  isRightToLeft: boolean
}

// The app's own words keep their place, so the button never changes its size.
export function SocialWords({
  color,
  words,
  shownStatus,
  room,
  onMeasure,
}: SocialWordsProps) {
  const looks = useLooks(describeLooks)
  const isLoadingShown = shownStatus == 'loading' && words.loadingLabel != null
  const isFailureShown = shownStatus == 'failed' && words.failedLabel != null

  const { opacity } = useFade(
    isLoadingShown == false && isFailureShown == false,
  )

  function measureLabel(event: LayoutChangeEvent) {
    onMeasure({ label: event.nativeEvent.layout.width })
  }

  function measureLoading(width: number) {
    onMeasure({ loading: width })
  }

  function measureFailed(width: number) {
    onMeasure({ failed: width })
  }

  if (words.label == null) {
    return null
  }

  return (
    <View onLayout={measureLabel} style={looks.label}>
      <Animated.View style={{ opacity }}>
        <Text numberOfLines={1} style={[looks.words, { color }]}>
          {words.label}
        </Text>
      </Animated.View>

      <StatusWords
        color={color}
        isShown={isLoadingShown}
        room={room}
        words={words.loadingLabel}
        onMeasure={measureLoading}
      />

      <StatusWords
        color={color}
        isShown={isFailureShown}
        room={room}
        words={words.failedLabel}
        onMeasure={measureFailed}
      />
    </View>
  )
}

// They may be longer than the label: they reach over it, up to the room there
// is, and only then end with three dots.
function StatusWords({
  color,
  isShown,
  room,
  words,
  onMeasure,
}: StatusWordsProps) {
  const looks = useLooks(describeLooks)
  const { isPresent, opacity } = useFade(isShown)

  function measureWords(event: LayoutChangeEvent) {
    onMeasure(event.nativeEvent.layout.width)
  }

  if (isPresent == false) {
    return null
  }

  return (
    <Animated.View style={[looks.statusWords, { width: room, opacity }]}>
      <Text
        numberOfLines={1}
        style={[looks.words, { color }]}
        onLayout={measureWords}
      >
        {words}
      </Text>
    </Animated.View>
  )
}

// Glides the logo and the words so that together they stand in the middle again.
export function useContentPlace(shownWidth: number, labelWidth: number) {
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useDirection() == 'rtl' || I18nManager.isRTL
  const [shift] = useState(function createShift() {
    return new Animated.Value(0)
  })

  const distance = planWordsShift({ labelWidth, shownWidth, isRightToLeft })

  useEffect(
    function glideToMiddle() {
      const gliding = Animated.timing(shift, {
        toValue: distance,
        duration: pickMotionMilliseconds(isMotionReduced, 260),
        easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        useNativeDriver: canUseNativeDriver(),
      })

      gliding.start()

      return function stopGliding() {
        gliding.stop()
      }
    },
    [distance, isMotionReduced, shift],
  )

  return [
    { transform: [{ translateX: shift }] },
    pickPhoneDirection(isRightToLeft),
  ]
}

// A phone reads the direction from the style, and the web from `dir`, which is
// already on the page.
function pickPhoneDirection(isRightToLeft: boolean): ViewStyle | null {
  if (Platform.OS == 'web' || isRightToLeft == false) {
    return null
  }

  return { direction: 'rtl' }
}

// Longer words push the logo back by half of what they are longer.
export function planWordsShift({
  labelWidth,
  shownWidth,
  isRightToLeft,
}: WordsShiftPlan): number {
  const towardTheEnd = (labelWidth - shownWidth) / 2

  if (isRightToLeft) {
    return -towardTheEnd
  }

  return towardTheEnd
}

// Words that were not measured yet count as the label, so nothing jumps.
export function pickShownWidth({
  words,
  widths,
  shownStatus,
}: ShownWords): number {
  if (shownStatus == 'loading' && words.loadingLabel != null) {
    return widths.loading || widths.label
  }

  if (shownStatus == 'failed' && words.failedLabel != null) {
    return widths.failed || widths.label
  }

  return widths.label
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    label: {
      flexShrink: 1,
    },
    statusWords: {
      position: 'absolute',
      top: 0,
      start: 0,
      alignItems: 'flex-start',
    },
    words: {
      maxWidth: '100%',
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)
