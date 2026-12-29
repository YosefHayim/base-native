import {
  Animated,
  I18nManager,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { useDirection } from './direction'
import type { SocialButtonStatus } from './social-button'
import { useFade } from './social-button-status'
import { Text } from './text'

// The words of the app, and the words that take their place for a while.
export interface ButtonWords {
  label: string | null
  loadingLabel: string | undefined
  doneLabel: string | undefined
  failedLabel: string | undefined
}

export interface WordsWidths {
  label: number
  loading: number
  done: number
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
  const isDoneShown = shownStatus == 'done' && words.doneLabel != null
  const isFailureShown = shownStatus == 'failed' && words.failedLabel != null
  const hasOtherWords = isLoadingShown || isDoneShown || isFailureShown

  const { opacity } = useFade(hasOtherWords == false)

  function measureLabel(event: LayoutChangeEvent) {
    onMeasure({ label: event.nativeEvent.layout.width })
  }

  function measureLoading(width: number) {
    onMeasure({ loading: width })
  }

  function measureDone(width: number) {
    onMeasure({ done: width })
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
        isShown={isDoneShown}
        room={room}
        words={words.doneLabel}
        onMeasure={measureDone}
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

export function useIsRightToLeftButton(): boolean {
  return useDirection() == 'rtl' || I18nManager.isRTL
}

// A phone reads the direction from the style, and the web from `dir`, which is
// already on the page.
export function usePhoneDirection(): ViewStyle | null {
  const isRightToLeft = useIsRightToLeftButton()

  if (Platform.OS == 'web' || isRightToLeft == false) {
    return null
  }

  return { direction: 'rtl' }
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

  if (shownStatus == 'done' && words.doneLabel != null) {
    return widths.done || widths.label
  }

  if (shownStatus == 'failed' && words.failedLabel != null) {
    return widths.failed || widths.label
  }

  return widths.label
}

function describeLooks(design: Design) {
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
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)
