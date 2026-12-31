// How a scratch card works. How it looks is in scratch-card.tsx.
import {
  type ComponentRef,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign, useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { KEEP_FINGER } from '../device/keep-finger'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { FallingFlakes, useFlakes } from './scratch-card-flakes'
import {
  pickFoilColors,
  type ScratchCardVariant,
  ScratchFoil,
} from './scratch-card-foil'
import {
  findScratchedCells,
  pickCoinWidth,
  placeOnFoil,
  readFoilScale,
  readScratchedShare,
  type ScratchCardSize,
  type ScratchPoint,
} from './scratch-card-grid'
import { englishWords } from './scratch-card-words'

// React Native's types leave out inert, which keeps the keyboard out. React
// Native Web gives it to the browser.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

export interface ScratchCardProps {
  children: ReactNode
  revealed?: boolean
  defaultRevealed?: boolean
  onReveal?: () => void
  revealAt?: number
  defaultScratch?: readonly ScratchPoint[]
  variant?: ScratchCardVariant
  label?: string
  words?: SomeWords<typeof englishWords>
  style?: StyleProp<ViewStyle>
}

interface ScratchCardRootProps extends Omit<ScratchCardProps, 'children'> {
  frameStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface ScratchCardContentProps {
  cardStyle: StyleProp<ViewStyle>
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ScratchCardCoverProps {
  style: StyleProp<ViewStyle>
  goneStyle: StyleProp<ViewStyle>
  padStyle: StyleProp<ViewStyle>
  foilStyle: StyleProp<ViewStyle>
  // What lies on the foil and fades away with it, such as a button.
  children: ReactNode
}

interface SharedCardState {
  isRevealed: boolean
  reveal: () => void
  revealByButton: () => void
  revealAt: number
  defaultScratch: readonly ScratchPoint[]
  variant: ScratchCardVariant
  label: string
  revealLabel: string
  contentPlace: React.RefObject<ComponentRef<typeof View> | null>
}

const SharedScratchCard = createContext<SharedCardState | null>(null)

function useScratchCard() {
  const card = useContext(SharedScratchCard)

  if (card == null) {
    throw new Error(
      'A part of a scratch card has to lie inside ScratchCardRoot.',
    )
  }

  return card
}

const FADE_MILLISECONDS = 520
const SHORTEST_STEP = 3
const NO_SCRATCH: readonly ScratchPoint[] = []
const NOT_MEASURED: ScratchCardSize = { width: 0, height: 0 }

export function ScratchCardRoot({
  revealed,
  defaultRevealed = false,
  onReveal,
  revealAt = 0.55,
  defaultScratch = NO_SCRATCH,
  variant = 'secondary',
  label,
  words: passedWords,
  style,
  frameStyle,
  children,
}: ScratchCardRootProps) {
  const words = useWords('scratchCard', englishWords, {
    ...passedWords,
    scratchHere: label ?? passedWords?.scratchHere,
  })
  const vibrate = useVibration()
  const [isRevealed, setIsRevealed] = useOwnValue(revealed, defaultRevealed)
  const contentPlace = useRef<ComponentRef<typeof View>>(null)
  const hasPressedButton = useRef(false)

  // The button goes away with the cover, so the keyboard and the screen reader
  // move on to what was under it.
  useEffect(
    function moveFocusToContent() {
      if (isRevealed && hasPressedButton.current) {
        contentPlace.current?.focus()
      }

      hasPressedButton.current = false
    },
    [isRevealed],
  )

  function reveal() {
    vibrate('success')
    setIsRevealed(true)
    onReveal?.()
  }

  function revealByButton() {
    hasPressedButton.current = true
    reveal()
  }

  const card = {
    isRevealed,
    reveal,
    revealByButton,
    revealAt,
    defaultScratch,
    variant,
    label: words.scratchHere,
    revealLabel: words.reveal,
    contentPlace,
  }

  return (
    <View style={[frameStyle, style]}>
      <SharedScratchCard value={card}>{children}</SharedScratchCard>
    </View>
  )
}

// What lies under the foil.
export function ScratchCardContent({
  cardStyle,
  style,
  children,
}: ScratchCardContentProps) {
  const { isRevealed, contentPlace } = useScratchCard()

  return (
    <View accessibilityLiveRegion="polite" style={cardStyle}>
      <View
        aria-hidden={isRevealed == false}
        inert={isRevealed == false}
        ref={contentPlace}
        style={style}
        tabIndex={-1}
      >
        {children}
      </View>
    </View>
  )
}

// For a button that reveals the card without any scratching.
export function useRevealButton() {
  const { revealLabel, revealByButton } = useScratchCard()

  return { label: revealLabel, press: revealByButton }
}

export function ScratchCardCover({
  style,
  goneStyle,
  padStyle,
  foilStyle,
  children,
}: ScratchCardCoverProps) {
  const card = useScratchCard()
  const { isRevealed, revealAt, defaultScratch, variant, label } = card
  const design = useDesign()
  const timeScale = useTimeScale()
  const { flakes, dropFlake } = useFlakes()

  const [cardSize, setCardSize] = useState<ScratchCardSize>(NOT_MEASURED)
  const [scratches, setScratches] = useState('')
  // The finger moves faster than the screen is drawn again, so the last point
  // and the count are kept outside the drawing.
  const lastPoint = useRef<ScratchPoint>({ x: 0, y: 0 })
  const scratchedCells = useRef(new Set<number>())

  const cover = useAnimatedValue(Number(isRevealed == false))

  const coinWidth = pickCoinWidth(cardSize)

  useEffect(
    function followState() {
      const fading = Animated.timing(cover, {
        toValue: Number(isRevealed == false),
        duration: FADE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      fading.start(function makeCoverWhole() {
        if (isRevealed) {
          scratchedCells.current.clear()
          setScratches('')
        }
      })
    },
    [cover, isRevealed, timeScale],
  )

  function rememberSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setCardSize({ width, height })
  }

  function canScratch() {
    return isRevealed == false
  }

  function keepScratching() {
    return false
  }

  function startScratch(event: GestureResponderEvent) {
    const finger = readFinger(event)
    const start = placeOnFoil(finger, cardSize)

    lastPoint.current = finger
    // A line without length is not drawn everywhere.
    addToScratches(`M${start.x} ${start.y}l0.1 0`)
    scratchTo(finger)

    return KEEP_FINGER
  }

  function growScratch(event: GestureResponderEvent) {
    // A second finger, or the side of the hand, would pull the line away.
    if (event.nativeEvent.touches.length > 1 || isRevealed) {
      return
    }

    const finger = readFinger(event)
    const movedAcross = finger.x - lastPoint.current.x
    const movedDown = finger.y - lastPoint.current.y

    if (Math.hypot(movedAcross, movedDown) < SHORTEST_STEP) {
      return
    }

    const next = placeOnFoil(finger, cardSize)

    addToScratches(`L${next.x} ${next.y}`)
    scratchTo(finger)
    dropFlake(finger)
  }

  function addToScratches(line: string) {
    setScratches(function addLine(earlierScratches) {
      return `${earlierScratches}${line}`
    })
  }

  function scratchTo(finger: ScratchPoint) {
    const newCells = findScratchedCells({
      from: lastPoint.current,
      to: finger,
      cardSize,
      coinWidth,
    })
    const shareBefore = readScratchedShare(scratchedCells.current.size)

    for (const cellNumber of newCells) {
      scratchedCells.current.add(cellNumber)
    }

    const shareNow = readScratchedShare(scratchedCells.current.size)

    lastPoint.current = finger

    if (shareBefore < revealAt && shareNow >= revealAt) {
      card.reveal()
    }
  }

  const lift = cover.interpolate({
    inputRange: [0, 1],
    outputRange: [1.04, 1],
  })

  return (
    <View
      aria-hidden={isRevealed}
      inert={isRevealed}
      style={[style, isRevealed && goneStyle]}
    >
      <Animated.View style={[style, { opacity: cover }]}>
        <View
          accessibilityLabel={label}
          accessibilityRole="image"
          accessible
          onLayout={rememberSize}
          onResponderGrant={startScratch}
          onResponderMove={growScratch}
          onResponderTerminationRequest={keepScratching}
          onStartShouldSetResponder={canScratch}
          style={padStyle}
        >
          <Animated.View style={[foilStyle, { transform: [{ scale: lift }] }]}>
            <ScratchFoil
              coinWidth={coinWidth / readFoilScale(cardSize)}
              label={label}
              scratches={
                writeDefaultScratch(defaultScratch, cardSize) + scratches
              }
              variant={variant}
            />
          </Animated.View>
        </View>

        {children}
      </Animated.View>

      <FallingFlakes
        color={pickFoilColors(variant, design).foil}
        flakes={flakes}
      />
    </View>
  )
}

function readFinger(event: GestureResponderEvent): ScratchPoint {
  const { locationX, locationY } = event.nativeEvent

  return { x: locationX, y: locationY }
}

function writeDefaultScratch(
  defaultScratch: readonly ScratchPoint[],
  cardSize: ScratchCardSize,
): string {
  if (defaultScratch.length == 0 || cardSize.width == 0) {
    return ''
  }

  const places = defaultScratch.map(function writePlace(shareOfCard) {
    const pointOnCard = {
      x: shareOfCard.x * cardSize.width,
      y: shareOfCard.y * cardSize.height,
    }
    const pointOnFoil = placeOnFoil(pointOnCard, cardSize)

    return `${pointOnFoil.x} ${pointOnFoil.y}`
  })

  return `M${places.join('L')}`
}
