import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  Dimensions,
  type GestureResponderEvent,
  Linking,
  Platform,
  Pressable,
  type PressableInstance,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import type { SharedWords } from '../design/language'
import { Text } from '../design/text'
import { readStatusBarHeight, useModalSize } from '../device/status-bar-height'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useWords } from '../hooks/use-words'
import { followPageMoves } from '../overlays/feature-tour-page'
import { type PeekSource, SourcePeekCard } from './source-peek-card'
import {
  isOnScreen,
  type PeekPlace,
  type ScreenSize,
} from './source-peek-rules'

export type { PeekSource } from './source-peek-card'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    sourcePeek: SourcePeekWords
  }
}

interface SourcePeekWords extends Pick<SharedWords, 'close'> {
  open: string
  sourceNumber: (number: string) => string
  previousSource: string
  nextSource: string
}

const englishWords = {
  open: 'Open',
  // Only heard, with a screen reader.
  sourceNumber(number: string) {
    return `Source ${number}`
  },
  previousSource: 'Previous source',
  nextSource: 'Next source',
}

interface SourcePeekProps {
  label: string
  sources: PeekSource[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onSourcePress?: (source: PeekSource) => void
  sourceLabel?: string
  openLabel?: string
  closeLabel?: string
  previousLabel?: string
  nextLabel?: string
  style?: StyleProp<TextStyle>
}

export function SourcePeek({
  label,
  sources,
  open,
  defaultOpen = false,
  onOpenChange,
  onSourcePress = openInBrowser,
  sourceLabel,
  openLabel,
  closeLabel,
  previousLabel,
  nextLabel,
  style,
}: SourcePeekProps) {
  const looks = useLooks(describeLooks)
  const screen = useModalSize()
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const [chipPlace, setChipPlace] = useState<PeekPlace | null>(null)
  const chip = useRef<PressableInstance | null>(null)
  const pressedPlace = useRef<PeekPlace | null>(null)
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [isOnlyHovered, setIsOnlyHovered] = useState(false)

  const isPinned = isOpen && isOnlyHovered == false
  let writeOwnSourceNumber: ((number: string) => string) | undefined

  // The app's own word for "Source" stands before the number.
  if (sourceLabel != null) {
    writeOwnSourceNumber = function writeSourceNumber(number: string) {
      return `${sourceLabel} ${number}`
    }
  }

  const words = useWords('sourcePeek', englishWords, {
    sourceNumber: writeOwnSourceNumber,
    open: openLabel,
    close: closeLabel,
    previousSource: previousLabel,
    nextSource: nextLabel,
  })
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
        chip.current?.measureInWindow(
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
      left: nativeEvent.pageX - CHIP_HEIGHT / 2,
      top: nativeEvent.pageY - CHIP_HEIGHT / 2,
      width: CHIP_HEIGHT,
      height: CHIP_HEIGHT + readStatusBarHeight(),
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

  return (
    <Text
      accessibilityRole={pickIphoneRole()}
      // The web would still start a new line between the space and the chip.
      numberOfLines={1}
      style={style}
    >
      {STAYS_WITH_LAST_WORD}
      <View style={looks.place}>
        <Pressable
          accessibilityLabel={spokenName}
          accessibilityRole="button"
          accessibilityState={{ expanded: isOpen }}
          aria-expanded={isOpen}
          hitSlop={TOUCH_MARGIN}
          onHoverIn={startHover}
          onHoverOut={stopHover}
          onPress={handlePress}
          ref={chip}
          style={[looks.chip, isOpen && looks.litChip]}
        >
          <Text
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            style={[looks.number, isOpen && looks.litNumber]}
          >
            {label}
          </Text>
        </Pressable>

        {chipPlace != null && (
          <SourcePeekCard
            chip={chipPlace}
            label={spokenName}
            number={chip}
            onClose={close}
            onClosed={forgetCard}
            onPointerEnter={stayOpen}
            onPointerLeave={stopHover}
            onSourcePress={onSourcePress}
            open={isOpen}
            pinned={isPinned}
            sources={sources}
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
        <Text style={looks.spokenName}>{spokenName}</Text>
      )}
    </Text>
  )
}

// A space where no new line may start, so the number never stands alone at the
// start of one.
const STAYS_WITH_LAST_WORD = '\u00A0'

const HOVER_OPEN_MILLISECONDS = 140
const HOVER_CLOSE_MILLISECONDS = 260
const TOUCH_MARGIN = 14
const LETTER_HEIGHT = 11
const CHIP_HEIGHT = 16

function describeLooks(design: Design) {
  const overhang = (LETTER_HEIGHT - CHIP_HEIGHT) / 2

  const looks = StyleSheet.create({
    // As high as a capital letter, so the line keeps its height. The chip hangs
    // over it evenly.
    place: {
      height: LETTER_HEIGHT,
    },
    chip: {
      minWidth: CHIP_HEIGHT,
      height: CHIP_HEIGHT,
      marginVertical: overhang,
      paddingHorizontal: 5,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: CHIP_HEIGHT / 2,
      backgroundColor: design.secondary,
      ...drawInsideRing(CHIP_HEIGHT / 2, 2),
    },
    litChip: {
      backgroundColor: design.primary,
      outlineColor: design.primaryForeground,
    },
    number: {
      color: design.secondaryForeground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: 0,
      lineHeight: CHIP_HEIGHT,
      textAlign: 'center',
      writingDirection: 'ltr',
    },
    litNumber: {
      color: design.primaryForeground,
    },
    // VoiceOver reads a sentence as one piece and finds only the buttons that
    // are words in it. These are the words of the drawn number.
    spokenName: {
      color: design.transparent,
      fontSize: 1,
    },
  })

  return looks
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

prepareLooks(describeLooks)
