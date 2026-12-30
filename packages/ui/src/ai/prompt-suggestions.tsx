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
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useDirection } from '../design/direction'
import type { SomeWords, WordsOfControls } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type PromptSuggestion,
  type PromptSuggestionsVariant,
  SuggestionButton,
} from './prompt-suggestions-button'
import { hasMoreToShow, pickNextOffset } from './prompt-suggestions-scroll'

export type {
  PromptSuggestion,
  PromptSuggestionsVariant,
} from './prompt-suggestions-button'

export type PromptSuggestionsLayout = 'row' | 'wrap'

const englishWords = {
  // Only heard, with a screen reader.
  suggestionList: 'Suggestions',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    promptSuggestions: typeof englishWords
  }
}

interface PromptSuggestionsProps {
  suggestions: readonly PromptSuggestion[]
  onSuggestionPress: (suggestion: PromptSuggestion) => void
  variant?: PromptSuggestionsVariant
  layout?: PromptSuggestionsLayout
  // The empty space beside the row. The row scrolls through it to the edge.
  inset?: number
  title?: string
  label?: string
  disabled?: boolean
  words?: SomeWords<WordsOfControls['promptSuggestions']>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SuggestionRowProps {
  children: ReactNode
  inset: number
}

export function PromptSuggestions({
  suggestions,
  onSuggestionPress,
  variant = 'chip',
  layout = 'row',
  inset = 0,
  title,
  label,
  disabled: isDisabled = false,
  words: passedWords,
  style,
  entrance,
}: PromptSuggestionsProps) {
  const words = useWords('promptSuggestions', englishWords, {
    ...passedWords,
    suggestionList: label ?? passedWords?.suggestionList,
  })
  const styles = useStyles(createStyles)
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

  const buttons = suggestions.map(function showSuggestion(suggestion) {
    return (
      <SuggestionButton
        isDisabled={isDisabled}
        isLeftOut={pickedId != null && pickedId != suggestion.id}
        isPicked={pickedId == suggestion.id}
        key={suggestion.id}
        layout={layout}
        onPress={pick}
        suggestion={suggestion}
        variant={variant}
      />
    )
  })

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      {title != null && <Text style={styles.title}>{title}</Text>}

      <View aria-label={words.suggestionList} role="list">
        {layout == 'wrap' && <View style={styles.wrap}>{buttons}</View>}

        {layout == 'row' && (
          <SuggestionRow inset={inset}>{buttons}</SuggestionRow>
        )}
      </View>
    </Entrance>
  )
}

function SuggestionRow({ children, inset }: SuggestionRowProps) {
  const styles = useStyles(createStyles)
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
        contentContainerStyle={[styles.row, contentLook]}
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
        isRightToLeft={isRightToLeft}
        isShown={isMoreShown}
        onPress={showMore}
      />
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

interface MoreButtonProps {
  isRightToLeft: boolean
  isShown: boolean
  onPress: () => void
}

// Only for a mouse, which can't throw a row sideways. The keyboard reaches
// every question by itself, so it skips this button.
function MoreButton({ isRightToLeft, isShown, onPress }: MoreButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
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
      style={[styles.more, { opacity: ink }]}
    >
      <Pressable
        focusable={false}
        onPress={onPress}
        style={styles.moreButton}
        tabIndex={-1}
      >
        <View style={[styles.moreMark, isRightToLeft && styles.moreMarkLeft]}>
          <ChevronDownIcon color={design.foreground} width={14} />
        </View>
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

const PICKED_MILLISECONDS = 700
const INK_MILLISECONDS = 160
const MORE_SIDE = 32

// The questions fade out before the button, so it never covers one.
const CLEARED_RIGHT = {
  flexShrink: 1,
  maskImage: 'linear-gradient(to left, transparent 44px, black 84px)',
}
const CLEARED_LEFT = {
  flexShrink: 1,
  maskImage: 'linear-gradient(to right, transparent 44px, black 84px)',
}

// The scrolling row cuts off what is outside, so a focus ring needs room.
const FOCUS_RING_ROOM = 5

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      gap: 10,
    },
    title: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    row: {
      gap: 8,
      paddingVertical: FOCUS_RING_ROOM,
    },
    wrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    more: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      end: 6,
      justifyContent: 'center',
    },
    moreButton: {
      width: MORE_SIDE,
      height: MORE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: MORE_SIDE / 2,
      backgroundColor: design.background,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
    },
    moreMark: {
      transform: [{ rotate: '-90deg' }],
    },
    moreMarkLeft: {
      transform: [{ rotate: '90deg' }],
    },
  })

  return styles
}

prepareStyles(createStyles)
