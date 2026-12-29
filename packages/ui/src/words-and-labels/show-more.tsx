import { Children, type ReactNode, useEffect, useId, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { ChevronDownMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'

interface ShowMoreWords {
  showMore: string
  showLess: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    showMore: ShowMoreWords
  }
}

const englishWords = {
  showMore: 'Show more',
  showLess: 'Show less',
}

interface ShowMoreProps {
  children: ReactNode
  lines?: number
  height?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  moreLabel?: string
  lessLabel?: string
  fadeColor?: string
  // Until the content is measured, whether it is probably too long. The button
  // is then there from the first frame and pushes nothing down later.
  seemsLong?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ShowMoreContentProps {
  children: ReactNode
}

interface FadeProps {
  color: string
}

interface ShowMoreButtonProps {
  label: string
  isOpen: boolean
  openProgress: Animated.Value
  onPress: () => void
}

interface ShortHeight {
  lines: number
  lineHeight: number
  height: number | undefined
}

interface ContentHeights {
  fullHeight: number
  shortHeight: number
}

export function ShowMore({
  children,
  lines = 3,
  height,
  open,
  defaultOpen = false,
  onOpenChange,
  moreLabel,
  lessLabel,
  fadeColor,
  seemsLong = false,
  style,
  entrance,
}: ShowMoreProps) {
  const words = useWords('showMore', englishWords, {
    showMore: moreLabel,
    showLess: lessLabel,
  })
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const phoneText = useWindowDimensions()
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const openProgress = useOpenProgress(isOpen)
  const [fullHeight, setFullHeight] = useState(NOT_MEASURED)

  const lineHeight = readLineHeight(design) * phoneText.fontScale
  const shortHeight = readShortHeight({ lines, lineHeight, height })
  let isCut = isContentCut({ fullHeight, shortHeight })

  if (fullHeight == NOT_MEASURED && isOpen == false) {
    isCut = seemsLong
  }

  const shownHeight = openProgress.interpolate({
    inputRange: [CLOSED, OPENED],
    outputRange: [shortHeight, Math.max(fullHeight, shortHeight)],
  })
  const fadeOpacity = openProgress.interpolate({
    inputRange: [CLOSED, OPENED],
    outputRange: [1, 0],
  })

  function handleContentLayout(event: LayoutChangeEvent) {
    setFullHeight(event.nativeEvent.layout.height)
  }

  function pickWindowHeight() {
    if (isCut) {
      return { height: shownHeight }
    }

    if (isOpen) {
      return null
    }

    // Before the content is measured, it must not flash at its full height.
    return { maxHeight: shortHeight + ROUNDING_MARGIN }
  }

  function handlePress() {
    changeOpen(isOpen == false)
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Animated.View style={[looks.window, pickWindowHeight()]}>
        <View onLayout={handleContentLayout}>
          <ShowMoreContent>{children}</ShowMoreContent>
        </View>

        {isCut && (
          <Animated.View
            pointerEvents="none"
            style={[
              looks.fade,
              { height: readFadeHeight(shortHeight), opacity: fadeOpacity },
            ]}
          >
            <Fade color={fadeColor ?? design.background} />
          </Animated.View>
        )}
      </Animated.View>

      {isCut && (
        <ShowMoreButton
          isOpen={isOpen}
          label={pickButtonLabel(isOpen, words.showMore, words.showLess)}
          openProgress={openProgress}
          onPress={handlePress}
        />
      )}
    </Entrance>
  )
}

function useOpenProgress(isOpen: boolean): Animated.Value {
  const timeScale = useTimeScale()
  const [openProgress] = useState(function createOpenProgress() {
    return new Animated.Value(readOpenProgress(isOpen))
  })

  useEffect(
    function slideOpenOrClosed() {
      const slide = Animated.timing(openProgress, {
        toValue: readOpenProgress(isOpen),
        duration: SLIDE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        // A height cannot move on the native driver.
        useNativeDriver: false,
      })

      slide.start()

      return function stopSlide() {
        slide.stop()
      }
    },
    [isOpen, openProgress, timeScale],
  )

  return openProgress
}

function ShowMoreContent({ children }: ShowMoreContentProps) {
  const looks = useLooks(describeLooks)

  if (areOnlyWords(children)) {
    return <Text style={looks.words}>{children}</Text>
  }

  return children
}

// `Hello {name}` reaches this as a list of words, and a phone only shows words
// inside a Text.
export function areOnlyWords(children: ReactNode): boolean {
  const pieces = Children.toArray(children)

  if (pieces.length == 0) {
    return false
  }

  return pieces.every(function isWordOrNumber(piece) {
    return typeof piece == 'string' || typeof piece == 'number'
  })
}

function Fade({ color }: FadeProps) {
  // A paint address breaks on the colons that useId puts in.
  const fadeId = `show-more-fade-${useId().replaceAll(':', '')}`

  return (
    <Svg height="100%" width="100%">
      <Defs>
        <LinearGradient id={fadeId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity="0" />
          <Stop offset="1" stopColor={color} stopOpacity="1" />
        </LinearGradient>
      </Defs>
      <Rect fill={`url(#${fadeId})`} height="100%" width="100%" />
    </Svg>
  )
}

function ShowMoreButton({
  label,
  isOpen,
  openProgress,
  onPress,
}: ShowMoreButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const chevronTurn = openProgress.interpolate({
    inputRange: [CLOSED, OPENED],
    outputRange: ['0deg', '180deg'],
  })

  function pickPressedLook({ pressed }: PressableStateCallbackType) {
    if (pressed) {
      return [looks.button, looks.buttonPressed]
    }

    return looks.button
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: isOpen }}
      aria-expanded={isOpen}
      hitSlop={TOUCH_MARGIN}
      onPress={onPress}
      style={pickPressedLook}
    >
      <Text style={looks.buttonLabel}>{label}</Text>

      <Animated.View style={{ transform: [{ rotate: chevronTurn }] }}>
        <ChevronDownMark color={design.primaryInk} />
      </Animated.View>
    </Pressable>
  )
}

export function readShortHeight({
  lines,
  lineHeight,
  height,
}: ShortHeight): number {
  if (height != null) {
    return height
  }

  return lines * lineHeight
}

export function isContentCut({
  fullHeight,
  shortHeight,
}: ContentHeights): boolean {
  return fullHeight > shortHeight + ROUNDING_MARGIN
}

// The upper half always stays easy to read.
function readFadeHeight(shortHeight: number): number {
  return Math.min(shortHeight / 2, TALLEST_FADE)
}

function pickButtonLabel(
  isOpen: boolean,
  moreLabel: string,
  lessLabel: string,
): string {
  if (isOpen) {
    return lessLabel
  }

  return moreLabel
}

function readOpenProgress(isOpen: boolean): number {
  if (isOpen) {
    return OPENED
  }

  return CLOSED
}

function readLineHeight(design: Design): number {
  return Math.round(design.bodySize * LINE_SPACING)
}

// A phone lays out children no taller than a hidden box, but as tall as they
// want inside a scrolling one. Both cut what sticks out.
function pickOverflow() {
  if (Platform.OS == 'web') {
    return 'hidden'
  }

  return 'scroll'
}

const NOT_MEASURED = 0
const ROUNDING_MARGIN = 1
const CLOSED = 0
const OPENED = 1
const SLIDE_MILLISECONDS = 260
const LINE_SPACING = 1.5
const TALLEST_FADE = 48
const TOUCH_MARGIN = 6

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    window: {
      overflow: pickOverflow(),
    },
    words: {
      color: design.foreground,
      fontSize: design.bodySize,
      lineHeight: readLineHeight(design),
    },
    fade: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
    },
    button: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      height: design.controlHeightSmall,
      marginTop: design.captionGap,
    },
    buttonPressed: {
      opacity: 0.6,
    },
    buttonLabel: {
      color: design.primaryInk,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)
