// How prompt suggestions work. How they look is in prompt-suggestions.tsx.
import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  type FocusEvent,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  type PointerEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import { useDirection } from '../design/direction'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import type {
  PromptSuggestion,
  PromptSuggestionsVariant,
} from './prompt-suggestions-button'
import { hasMoreToShow, pickNextOffset } from './prompt-suggestions-scroll'
import {
  englishPromptSuggestionsWords,
  type PromptSuggestionsWords,
} from './prompt-suggestions-words'

export type PromptSuggestionsLayout = 'row' | 'wrap'

export interface PromptSuggestionsProps {
  suggestions: readonly PromptSuggestion[]
  onSuggestionPress: (suggestion: PromptSuggestion) => void
  variant?: PromptSuggestionsVariant
  layout?: PromptSuggestionsLayout
  // The empty space beside the row. The row scrolls through it to the edge.
  inset?: number
  title?: string
  label?: string
  disabled?: boolean
  words?: SomeWords<PromptSuggestionsWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SuggestionListProps {
  label: string | undefined
  words: SomeWords<PromptSuggestionsWords> | undefined
  children: ReactNode
}

interface SuggestionRowProps {
  children: ReactNode
  inset: number
  contentStyle: StyleProp<ViewStyle>
  moreStyle: StyleProp<ViewStyle>
  moreButtonStyle: StyleProp<ViewStyle>
  drawMoreSign: (isRightToLeft: boolean) => ReactNode
}

interface MoreButtonProps {
  isShown: boolean
  onPress: () => void
  style: StyleProp<ViewStyle>
  buttonStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface SuggestionsBoxProps {
  entrance: EntrancePreset | undefined
  style: StyleProp<ViewStyle>
  children: ReactNode
}

const PICKED_MILLISECONDS = 700
const INK_MILLISECONDS = 160

// The questions fade out before the button, so it never covers one.
const CLEARED_RIGHT = {
  flexShrink: 1,
  maskImage: 'linear-gradient(to left, transparent 44px, black 84px)',
}
const CLEARED_LEFT = {
  flexShrink: 1,
  maskImage: 'linear-gradient(to right, transparent 44px, black 84px)',
}

// Which question was just asked. For a moment no other one can be.
export function usePickedSuggestion(
  onSuggestionPress: (suggestion: PromptSuggestion) => void,
) {
  const [pickedId, setPickedId] = useState<string | null>(null)

  useEffect(
    function forgetPick() {
      if (pickedId == null) {
        return
      }

      const waiting = setTimeout(function offerAllAgain() {
        setPickedId(null)
      }, PICKED_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(waiting)
      }
    },
    [pickedId],
  )

  function pick(suggestion: PromptSuggestion) {
    // Two quick taps are still one question.
    if (pickedId != null) {
      return
    }

    setPickedId(suggestion.id)
    onSuggestionPress(suggestion)
  }

  return { pickedId, pick }
}

export function SuggestionsBox({
  entrance,
  style,
  children,
}: SuggestionsBoxProps) {
  return (
    <Entrance preset={entrance} style={style}>
      {children}
    </Entrance>
  )
}

export function SuggestionList({
  label,
  words: passedWords,
  children,
}: SuggestionListProps) {
  const words = useWords('promptSuggestions', englishPromptSuggestionsWords, {
    ...passedWords,
    suggestionList: label ?? passedWords?.suggestionList,
  })

  return (
    <View aria-label={words.suggestionList} role="list">
      {children}
    </View>
  )
}

// One line that scrolls sideways, with a button for a mouse.
export function SuggestionRow({
  children,
  inset,
  contentStyle,
  moreStyle,
  moreButtonStyle,
  drawMoreSign,
}: SuggestionRowProps) {
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useDirection() == 'rtl'
  const scroller = useRef<ScrollViewInstance>(null)
  const [offset, setOffset] = useState(0)
  const [rowWidth, setRowWidth] = useState(0)
  const [contentWidth, setContentWidth] = useState(0)
  const [hasMouse, setHasMouse] = useState(false)
  const place = { offset, rowWidth, contentWidth }
  const isMoreShown = hasMouse && hasMoreToShow(place)
  const runLook = { marginHorizontal: -inset }
  const contentLook = { paddingHorizontal: inset }

  function measureRow({ nativeEvent }: LayoutChangeEvent) {
    setRowWidth(nativeEvent.layout.width)
  }

  function followScroll({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) {
    // A browser counts below zero when the row runs from right to left.
    setOffset(Math.abs(nativeEvent.contentOffset.x))
  }

  function showMore() {
    const nextOffset = pickNextOffset(place)

    scroller.current?.scrollTo({
      x: pickBrowserOffset(nextOffset, isRightToLeft),
      animated: isMotionReduced == false,
    })
  }

  function handlePointerEnter({ nativeEvent }: PointerEvent) {
    setHasMouse(nativeEvent.pointerType == 'mouse')
  }

  function handlePointerLeave() {
    setHasMouse(false)
  }

  // A browser leaves a question that is half cut off where it is.
  function showWholeQuestion({ target }: FocusEvent) {
    if (target instanceof Object == false) {
      return
    }

    // Only for the keyboard. Moving under a finger or a mouse loses the press.
    if (
      'matches' in target &&
      typeof target.matches == 'function' &&
      target.matches(':focus-visible') &&
      'scrollIntoView' in target &&
      typeof target.scrollIntoView == 'function'
    ) {
      target.scrollIntoView({ block: 'nearest', inline: 'center' })
    }
  }

  return (
    <View
      onFocus={showWholeQuestion}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={runLook}
    >
      <ScrollView
        contentContainerStyle={[contentStyle, contentLook]}
        horizontal
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={setContentWidth}
        onLayout={measureRow}
        onScroll={followScroll}
        ref={scroller}
        scrollEventThrottle={32}
        showsHorizontalScrollIndicator={false}
        style={isMoreShown && pickClearedEnd(isRightToLeft)}
      >
        {children}
      </ScrollView>

      <MoreButton
        buttonStyle={moreButtonStyle}
        isShown={isMoreShown}
        onPress={showMore}
        style={moreStyle}
      >
        {drawMoreSign(isRightToLeft)}
      </MoreButton>
    </View>
  )
}

function pickBrowserOffset(offset: number, isRightToLeft: boolean): number {
  if (isRightToLeft) {
    return -offset
  }

  return offset
}

function pickClearedEnd(isRightToLeft: boolean) {
  if (isRightToLeft) {
    return CLEARED_LEFT
  }

  return CLEARED_RIGHT
}

// Only for a mouse, which can't throw a row sideways. The keyboard reaches
// every question by itself, so it skips this button.
function MoreButton({
  isShown,
  onPress,
  style,
  buttonStyle,
  children,
}: MoreButtonProps) {
  const timeScale = useTimeScale()
  const ink = useAnimatedValue(0)

  useEffect(
    function changeInk() {
      const change = Animated.timing(ink, {
        toValue: Number(isShown),
        duration: INK_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      change.start()

      return function stopChange() {
        change.stop()
      }
    },
    [ink, isShown, timeScale],
  )

  if (Platform.OS != 'web') {
    return null
  }

  return (
    <Animated.View
      aria-hidden
      pointerEvents={pickPointerEvents(isShown)}
      style={[style, { opacity: ink }]}
    >
      <Pressable
        focusable={false}
        onPress={onPress}
        style={buttonStyle}
        tabIndex={-1}
      >
        {children}
      </Pressable>
    </Animated.View>
  )
}

function pickPointerEvents(isShown: boolean): 'auto' | 'none' {
  if (isShown) {
    return 'auto'
  }

  return 'none'
}
