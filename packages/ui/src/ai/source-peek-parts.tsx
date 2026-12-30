// How a source peek works. How its number looks is in source-peek.tsx.
import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Dimensions,
  type GestureResponderEvent,
  Linking,
  Platform,
  Pressable,
  type PressableInstance,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { readStatusBarHeight, useModalSize } from '../device/status-bar-height'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useWords } from '../hooks/use-words'
import { followPageMoves } from '../overlays/feature-tour-page'
import { Text } from '../words-and-labels/text'
import { type PeekSource, SourcePeekCard } from './source-peek-card'
import {
  isOnScreen,
  type PeekPlace,
  type ScreenSize,
} from './source-peek-rules'
import {
  englishSourcePeekWords,
  type SourcePeekWords,
} from './source-peek-words'

export interface SourcePeekProps {
  label: string
  sources: PeekSource[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onSourcePress?: (source: PeekSource) => void
  words?: SomeWords<SourcePeekWords>
  style?: StyleProp<TextStyle>
}

export type SourcePeekState = ReturnType<typeof useSourcePeek>

interface SourcePeekInSentenceProps {
  peek: SourcePeekState
  style: StyleProp<TextStyle>
  placeStyle: StyleProp<ViewStyle>
  spokenNameStyle: StyleProp<TextStyle>
  children: ReactNode
}

interface SourcePeekChipProps {
  peek: SourcePeekState
  // How far around the number a finger still finds it.
  touchMargin: number
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// A space where no new line may start, so the number never stands alone at the
// start of one.
const STAYS_WITH_LAST_WORD = '\u00A0'

const HOVER_OPEN_MILLISECONDS = 140
const HOVER_CLOSE_MILLISECONDS = 260
// As high as the chip is drawn.
const PRESSED_SIDE = 16

export function useSourcePeek({
  label,
  sources,
  open,
  defaultOpen = false,
  onOpenChange,
  onSourcePress = openInBrowser,
  words: passedWords,
}: SourcePeekProps) {
  const screen = useModalSize()
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const [chipPlace, setChipPlace] = useState<PeekPlace | null>(null)
  const chipRef = useRef<PressableInstance | null>(null)
  const pressedPlace = useRef<PeekPlace | null>(null)
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [isOnlyHovered, setIsOnlyHovered] = useState(false)

  const isPinned = isOpen && isOnlyHovered == false
  const words = useWords('sourcePeek', englishSourcePeekWords, passedWords)
  const spokenName = words.sourceNumber(label)

  // A card that the mouse only visits lets the page scroll on without it.
  const leaveVisitedCard = useEffectEvent(function leaveVisitedCard() {
    if (isOnlyHovered) {
      close()
    }
  })

  const keepChipPlace = useEffectEvent(function keepChipPlace(
    place: PeekPlace,
  ) {
    if (isOnScreen(place, screen)) {
      setChipPlace(place)
      return
    }

    changeOpen(false)
  })

  const keepPressedPlace = useEffectEvent(function keepPressedPlace() {
    setChipPlace(pressedPlace.current ?? pickMiddle(screen))
  })

  useEffect(
    function followChip() {
      if (isOpen == false) {
        return
      }

      function measureChip() {
        chipRef.current?.measureInWindow(
          function keepPlace(left, measuredTop, width, height) {
            // Android can't measure a chip that stands inside a sentence.
            if (width == 0) {
              keepPressedPlace()
              return
            }

            const top = measuredTop + readStatusBarHeight()

            keepChipPlace({ left, top, width, height })
          },
        )
      }

      function followPage() {
        leaveVisitedCard()
        measureChip()
      }

      function followTurn() {
        pressedPlace.current = null
        measureChip()
      }

      measureChip()

      const stopFollowingPage = followPageMoves(followPage)
      const phoneTurns = Dimensions.addEventListener('change', followTurn)

      return function stopFollowing() {
        stopFollowingPage()
        phoneTurns.remove()
      }
    },
    [isOpen],
  )

  useEffect(function forgetHoverWhenGone() {
    return function forgetHover() {
      clearTimeout(hoverTimer.current)
    }
  }, [])

  function close() {
    clearTimeout(hoverTimer.current)
    setIsOnlyHovered(false)
    changeOpen(false)
  }

  // The page can scroll before the app opens the card again.
  function forgetCard() {
    pressedPlace.current = null
    setChipPlace(null)
  }

  // A press on a card that the mouse only visits keeps it open. The next press
  // closes it.
  function handlePress({ nativeEvent }: GestureResponderEvent) {
    // A press doesn't tell whether the page starts above or below the status
    // bar. So the place is high enough for both, and the card never covers it.
    pressedPlace.current = {
      left: nativeEvent.pageX - PRESSED_SIDE / 2,
      top: nativeEvent.pageY - PRESSED_SIDE / 2,
      width: PRESSED_SIDE,
      height: PRESSED_SIDE + readStatusBarHeight(),
    }

    if (isPinned) {
      close()
      return
    }

    clearTimeout(hoverTimer.current)
    setIsOnlyHovered(false)

    if (isOpen == false) {
      changeOpen(true)
    }
  }

  function openByHover() {
    setIsOnlyHovered(true)
    changeOpen(true)
  }

  function startHover() {
    clearTimeout(hoverTimer.current)

    if (isOpen == false && Platform.OS == 'web') {
      hoverTimer.current = setTimeout(openByHover, HOVER_OPEN_MILLISECONDS)
    }
  }

  function stayOpen() {
    clearTimeout(hoverTimer.current)
  }

  function stopHover() {
    clearTimeout(hoverTimer.current)

    if (isOpen && isOnlyHovered) {
      hoverTimer.current = setTimeout(close, HOVER_CLOSE_MILLISECONDS)
    }
  }

  return {
    words,
    spokenName,
    sources,
    isOpen,
    isPinned,
    chipPlace,
    chipRef,
    onSourcePress,
    close,
    forgetCard,
    handlePress,
    startHover,
    stayOpen,
    stopHover,
  }
}

export function SourcePeekChip({
  peek,
  touchMargin,
  style,
  children,
}: SourcePeekChipProps) {
  const { chipRef, spokenName, isOpen, startHover, stopHover, handlePress } =
    peek

  return (
    <Pressable
      accessibilityLabel={spokenName}
      accessibilityRole="button"
      aria-expanded={isOpen}
      hitSlop={touchMargin}
      onHoverIn={startHover}
      onHoverOut={stopHover}
      onPress={handlePress}
      ref={chipRef}
      style={style}
    >
      {children}
    </Pressable>
  )
}

// Keeps the number at the end of a sentence, and its card beside it.
export function SourcePeekInSentence({
  peek,
  style,
  placeStyle,
  spokenNameStyle,
  children,
}: SourcePeekInSentenceProps) {
  const { words, chipPlace, spokenName } = peek

  return (
    <Text
      accessibilityRole={pickIphoneRole()}
      // The web would still start a new line between the space and the chip.
      numberOfLines={1}
      style={style}
    >
      {STAYS_WITH_LAST_WORD}
      <View style={placeStyle}>
        {children}

        {chipPlace != null && (
          <SourcePeekCard
            chip={chipPlace}
            label={spokenName}
            number={peek.chipRef}
            onClose={peek.close}
            onClosed={peek.forgetCard}
            onPointerEnter={peek.stayOpen}
            onPointerLeave={peek.stopHover}
            onSourcePress={peek.onSourcePress}
            open={peek.isOpen}
            pinned={peek.isPinned}
            sources={peek.sources}
            words={{
              openLabel: words.open,
              closeLabel: words.close,
              previousLabel: words.previousSource,
              nextLabel: words.nextSource,
            }}
          />
        )}
      </View>

      {Platform.OS == 'ios' && (
        <Text style={spokenNameStyle}>{spokenName}</Text>
      )}
    </Text>
  )
}

function pickMiddle(screen: ScreenSize): PeekPlace {
  return { left: screen.width / 2, top: screen.height / 2, width: 0, height: 0 }
}

function pickIphoneRole() {
  if (Platform.OS == 'ios') {
    return 'button'
  }

  return undefined
}

function openInBrowser(source: PeekSource) {
  if (source.url != null) {
    Linking.openURL(source.url)
  }
}
