// How "show more" works. How it looks is in show-more.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'

import type { SomeWords } from '../../design/language'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useControlledOpen } from '../../hooks/use-controlled-open'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { areOnlyWords } from '../plain-words'
import { Text } from '../text/text'
import { englishShowMoreWords, type ShowMoreWords } from './words'

export interface ShowMoreProps {
  children: ReactNode
  lines?: number
  height?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  words?: SomeWords<ShowMoreWords>
  fadeColor?: string
  // Until the content is measured, whether it is probably too long. The button
  // is then there from the first frame and pushes nothing down later.
  seemsLong?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ShowMoreBoxProps extends Omit<ShowMoreProps, 'fadeColor'> {
  // The height of one line of words, before the phone makes its text larger.
  lineHeight: number
  slideMilliseconds: number
}

interface ShowMoreState {
  isOpen: boolean
  isCut: boolean
  openProgress: Animated.Value
  fullHeight: number
  shortHeight: number
  setFullHeight: (fullHeight: number) => void
  label: string
  toggle: () => void
}

const NOT_MEASURED = 0
const ROUNDING_MARGIN = 1
const TOUCH_MARGIN = 6

const SharedShowMore = createContext<ShowMoreState | null>(null)

function useShared() {
  const shared = useContext(SharedShowMore)

  if (shared == null) {
    throw new Error('This piece belongs inside a ShowMore')
  }

  return shared
}

export function ShowMoreBox({
  children,
  lines = 3,
  height,
  open,
  defaultOpen = false,
  onOpenChange,
  words: passedWords,
  seemsLong = false,
  style,
  entrance,
  lineHeight,
  slideMilliseconds,
}: ShowMoreBoxProps) {
  const words = useWords('showMore', englishShowMoreWords, passedWords)
  const phoneText = useWindowDimensions()
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const openProgress = useOpenProgress(isOpen, slideMilliseconds)
  const [fullHeight, setFullHeight] = useState(NOT_MEASURED)

  const scaledLineHeight = lineHeight * phoneText.fontScale
  const shortHeight = readShortHeight({
    lines,
    lineHeight: scaledLineHeight,
    height,
  })
  let isCut = isContentCut({ fullHeight, shortHeight })

  if (fullHeight == NOT_MEASURED && isOpen == false) {
    isCut = seemsLong
  }

  let label = words.showMore

  if (isOpen) {
    label = words.showLess
  }

  function toggle() {
    changeOpen(isOpen == false)
  }

  const shown = {
    isOpen,
    isCut,
    openProgress,
    fullHeight,
    shortHeight,
    setFullHeight,
    label,
    toggle,
  }

  return (
    <SharedShowMore value={shown}>
      <Entrance preset={entrance} style={style}>
        {children}
      </Entrance>
    </SharedShowMore>
  )
}

interface ShowMoreWindowProps {
  children: ReactNode
  // Used when the content is nothing but words.
  wordsStyle: StyleProp<TextStyle>
  fadeStyle: StyleProp<ViewStyle>
  fadeColor: string
  tallestFade: number
}

// Cuts the content short, and lets its end fade away.
export function ShowMoreWindow({
  children,
  wordsStyle,
  fadeStyle,
  fadeColor,
  tallestFade,
}: ShowMoreWindowProps) {
  const {
    isOpen,
    isCut,
    openProgress,
    fullHeight,
    shortHeight,
    setFullHeight,
  } = useShared()

  const shownHeight = openProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [shortHeight, Math.max(fullHeight, shortHeight)],
  })
  const fadeOpacity = openProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  })
  // The upper half always stays easy to read.
  const fadeHeight = Math.min(shortHeight / 2, tallestFade)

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

  let shownContent = children

  if (areOnlyWords(children)) {
    shownContent = <Text style={wordsStyle}>{children}</Text>
  }

  return (
    <Animated.View style={[{ overflow: pickOverflow() }, pickWindowHeight()]}>
      <View onLayout={handleContentLayout}>{shownContent}</View>

      {isCut && (
        <Animated.View
          pointerEvents="none"
          style={[fadeStyle, { height: fadeHeight, opacity: fadeOpacity }]}
        >
          <Fade color={fadeColor} />
        </Animated.View>
      )}
    </Animated.View>
  )
}

interface ShowMoreButtonProps {
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
  // The sign after the words. It turns over while the content opens.
  children: ReactNode
}

// Only there when something is cut off.
export function ShowMoreButton({
  style,
  pressedStyle,
  labelStyle,
  children,
}: ShowMoreButtonProps) {
  const { isCut, isOpen, openProgress, label, toggle } = useShared()

  if (isCut == false) {
    return null
  }

  const turn = openProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  })

  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={isOpen}
      hitSlop={TOUCH_MARGIN}
      onPress={toggle}
      style={function pickButtonLook({ pressed }) {
        return [style, pressed && pressedStyle]
      }}
    >
      <Text style={labelStyle}>{label}</Text>

      <Animated.View style={{ transform: [{ rotate: turn }] }}>
        {children}
      </Animated.View>
    </Pressable>
  )
}

function useOpenProgress(
  isOpen: boolean,
  slideMilliseconds: number,
): Animated.Value {
  const timeScale = useTimeScale()
  const openProgress = useAnimatedValue(readOpenProgress(isOpen))

  useEffect(
    function slideOpenOrClosed() {
      const slide = Animated.timing(openProgress, {
        toValue: readOpenProgress(isOpen),
        duration: slideMilliseconds * timeScale,
        easing: Easing.out(Easing.cubic),
        // A height cannot move on the native driver.
        useNativeDriver: false,
      })

      slide.start()

      return function stopSlide() {
        slide.stop()
      }
    },
    [isOpen, openProgress, timeScale, slideMilliseconds],
  )

  return openProgress
}

function Fade({ color }: { color: string }) {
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

export function readShortHeight({
  lines,
  lineHeight,
  height,
}: {
  lines: number
  lineHeight: number
  height: number | undefined
}): number {
  if (height != null) {
    return height
  }

  return lines * lineHeight
}

export function isContentCut({
  fullHeight,
  shortHeight,
}: {
  fullHeight: number
  shortHeight: number
}): boolean {
  return fullHeight > shortHeight + ROUNDING_MARGIN
}

function readOpenProgress(isOpen: boolean): number {
  if (isOpen) {
    return 1
  }

  return 0
}

// A phone lays out children no taller than a hidden box, but as tall as they
// want inside a scrolling one. Both cut what sticks out.
function pickOverflow() {
  if (Platform.OS == 'web') {
    return 'hidden'
  }

  return 'scroll'
}
