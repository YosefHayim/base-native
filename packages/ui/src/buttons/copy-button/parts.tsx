// How a copy button works. How it looks is in copy-button.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { TOUCH_SIDE } from '../../design/design/design'
import type { SharedWords, SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { type CopyForApp, copyText } from '../../device/copy-text'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useSharedWords } from '../../hooks/use-words'
import { CheckMark } from '../../icons/check-mark'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'

export interface CopyButtonSettings {
  text: string
  label?: string
  words?: SomeWords<Pick<SharedWords, 'copy' | 'copied'>>
  disabled?: boolean
  onCopy?: CopyForApp
  onCopyFailed?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CopyButtonBoxProps extends CopyButtonSettings {
  // The room around the plate that also takes the press is read from this.
  plateHeight: number
  plateStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface CopyState {
  isCopied: boolean
  copyLabel: string
  copiedLabel: string
}

const SharedCopy = createContext<CopyState>({
  isCopied: false,
  copyLabel: '',
  copiedLabel: '',
})

export function CopyButtonBox({
  text,
  label,
  words: passedWords,
  disabled = false,
  onCopy,
  onCopyFailed,
  style,
  entrance,
  plateHeight,
  plateStyle,
  pressedStyle,
  disabledStyle,
  children,
}: CopyButtonBoxProps) {
  const words = useSharedWords({
    ...passedWords,
    copy: label ?? passedWords?.copy,
  })
  const [isCopied, setIsCopied] = useState(false)
  const [copyCount, setCopyCount] = useState(0)

  useEffect(
    function goBackAfterAWhile() {
      if (copyCount == 0) {
        return
      }

      const copiedTimer = setTimeout(function showCopyAgain() {
        setIsCopied(false)
      }, COPIED_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(copiedTimer)
      }
    },
    [copyCount],
  )

  async function handlePress() {
    const didCopy = await copyText(text, onCopy)

    if (didCopy) {
      setIsCopied(true)
      setCopyCount(copyCount + 1)
      return
    }

    onCopyFailed?.()
  }

  function pickPressedLook({ pressed }: PressableStateCallbackType) {
    if (disabled) {
      return [plateStyle, disabledStyle]
    }

    if (pressed) {
      return [plateStyle, pressedStyle]
    }

    return plateStyle
  }

  let shownLabel = words.copy
  let spokenNews = ''

  if (isCopied) {
    shownLabel = words.copied
    spokenNews = words.copied
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Pressable
        accessibilityLabel={shownLabel}
        accessibilityRole="button"
        aria-disabled={disabled}
        disabled={disabled}
        hitSlop={readTouchMargin(plateHeight)}
        onPress={handlePress}
        style={pickPressedLook}
      >
        <SharedCopy
          value={{
            isCopied,
            copyLabel: words.copy,
            copiedLabel: words.copied,
          }}
        >
          {children}
        </SharedCopy>
      </Pressable>

      <Announcement words={spokenNews} />
    </Entrance>
  )
}

// "Copy", and for a moment "Copied".
export function CopyLabel({ style }: { style: StyleProp<TextStyle> }) {
  const { isCopied, copyLabel, copiedLabel } = useContext(SharedCopy)
  let shownLabel = copyLabel

  if (isCopied) {
    shownLabel = copiedLabel
  }

  return (
    <Text numberOfLines={1} style={style}>
      {shownLabel}
    </Text>
  )
}

// Both words hold the width open, so the button keeps its size when they swap.
export function WidthHolders({
  style,
  labelStyle,
}: {
  style: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
}) {
  const { copyLabel, copiedLabel } = useContext(SharedCopy)

  return (
    <View aria-hidden={true} style={style}>
      <Text style={labelStyle}>{copyLabel}</Text>
      <Text style={labelStyle}>{copiedLabel}</Text>
    </View>
  )
}

interface CopyGlyphProps {
  side: number
  sheetsColor: string
  checkColor: string
  style: StyleProp<ViewStyle>
  checkStyle: ViewStyle
}

// Two sheets of paper, which turn into a check once the text is copied.
export function CopyGlyph({
  side,
  sheetsColor,
  checkColor,
  style,
  checkStyle,
}: CopyGlyphProps) {
  const { isCopied } = useContext(SharedCopy)
  const timeScale = useTimeScale()
  const checkProgress = useAnimatedValue(HIDDEN)

  useEffect(
    function swapGlyphs() {
      const swap = Animated.timing(checkProgress, {
        toValue: readCheckProgress(isCopied),
        duration: SWAP_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      swap.start()

      return function stopSwap() {
        swap.stop()
      }
    },
    [checkProgress, isCopied, timeScale],
  )

  const sheetsOpacity = checkProgress.interpolate({
    inputRange: [HIDDEN, SHOWN],
    outputRange: [SHOWN, HIDDEN],
  })

  const checkScale = checkProgress.interpolate({
    inputRange: [HIDDEN, SHOWN],
    outputRange: [SMALL_CHECK_SCALE, 1],
  })

  const checkMotion = {
    opacity: checkProgress,
    transform: [{ scale: checkScale }],
  }

  return (
    <View style={style}>
      <Animated.View style={{ opacity: sheetsOpacity }}>
        <TwoSheets color={sheetsColor} side={side} />
      </Animated.View>

      <Animated.View style={[checkStyle, checkMotion]}>
        <CheckMark color={checkColor} />
      </Animated.View>
    </View>
  )
}

function TwoSheets({ color, side }: { color: string; side: number }) {
  return (
    <Svg aria-hidden fill="none" height={side} viewBox="0 0 16 16" width={side}>
      <Rect
        height="8.5"
        rx="2"
        stroke={color}
        strokeWidth={GLYPH_STROKE_WIDTH}
        width="8.5"
        x="5.5"
        y="5.5"
      />
      <Path
        d="M3.4 10.4A1.5 1.5 0 0 1 2 8.9V4a2 2 0 0 1 2-2h4.9a1.5 1.5 0 0 1 1.5 1.4"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={GLYPH_STROKE_WIDTH}
      />
    </Svg>
  )
}

function readCheckProgress(isCopied: boolean): number {
  if (isCopied) {
    return SHOWN
  }

  return HIDDEN
}

function readTouchMargin(plateHeight: number): number {
  const missingHeight = TOUCH_SIDE - plateHeight

  return Math.max(missingHeight / 2, 0)
}

const COPIED_MILLISECONDS = 2000
const SWAP_MILLISECONDS = 160
const HIDDEN = 0
const SHOWN = 1
const SMALL_CHECK_SCALE = 0.5
const GLYPH_STROKE_WIDTH = 1.5
