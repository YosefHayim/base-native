import {
  type ComponentRef,
  type ReactNode,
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
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { KEEP_FINGER } from '../device/keep-finger'
import { canUseNativeDriver } from '../device/native-driver'
import { neverScrolls } from '../device/web-touches'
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
  FOIL_SIZE,
  findScratchedCells,
  pickCoinWidth,
  placeOnFoil,
  readFoilScale,
  readScratchedShare,
  type ScratchCardSize,
  type ScratchPoint,
} from './scratch-card-grid'

const englishWords = {
  scratchHere: 'Scratch here',
  reveal: 'Reveal',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    scratchCard: typeof englishWords
  }
}

export type { ScratchCardVariant } from './scratch-card-foil'
export type { ScratchPoint } from './scratch-card-grid'

// React Native's types leave out inert, which keeps the keyboard out. React
// Native Web gives it to the browser.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

interface ScratchCardProps {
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

interface ScratchCoverProps {
  isRevealed: boolean
  onScratchedEnough: () => void
  onRevealPress: () => void
  revealAt: number
  defaultScratch: readonly ScratchPoint[]
  variant: ScratchCardVariant
  label: string
  revealLabel: string
}

export function ScratchCard({
  children,
  revealed,
  defaultRevealed = false,
  onReveal,
  revealAt = 0.55,
  defaultScratch = NO_SCRATCH,
  variant = 'secondary',
  label,
  words: passedWords,
  style,
}: ScratchCardProps) {
  const words = useWords('scratchCard', englishWords, {
    ...passedWords,
    scratchHere: label ?? passedWords?.scratchHere,
  })
  const styles = useStyles(createStyles)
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

  return (
    <View style={[styles.frame, style]}>
      <View accessibilityLiveRegion="polite" style={styles.card}>
        <View
          aria-hidden={isRevealed == false}
          inert={isRevealed == false}
          ref={contentPlace}
          style={styles.content}
          tabIndex={-1}
        >
          {children}
        </View>
      </View>

      <ScratchCover
        defaultScratch={defaultScratch}
        isRevealed={isRevealed}
        label={words.scratchHere}
        onRevealPress={revealByButton}
        onScratchedEnough={reveal}
        revealAt={revealAt}
        revealLabel={words.reveal}
        variant={variant}
      />
    </View>
  )
}

function ScratchCover({
  isRevealed,
  onScratchedEnough,
  onRevealPress,
  revealAt,
  defaultScratch,
  variant,
  label,
  revealLabel,
}: ScratchCoverProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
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
      onScratchedEnough()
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
      style={[styles.cover, isRevealed && styles.coverGone]}
    >
      <Animated.View style={[styles.cover, { opacity: cover }]}>
        <View
          accessibilityLabel={label}
          accessibilityRole="image"
          accessible
          onLayout={rememberSize}
          onResponderGrant={startScratch}
          onResponderMove={growScratch}
          onResponderTerminationRequest={keepScratching}
          onStartShouldSetResponder={canScratch}
          style={styles.pad}
        >
          <Animated.View
            style={[styles.foil, { transform: [{ scale: lift }] }]}
          >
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

        <Button
          entrance="none"
          label={revealLabel}
          onPress={onRevealPress}
          size="xs"
          style={styles.button}
          variant="outline"
        />
      </Animated.View>

      <FallingFlakes
        color={pickFoilColors(variant, design).foil}
        flakes={flakes}
      />
    </View>
  )
}

const FADE_MILLISECONDS = 520
const SHORTEST_STEP = 3
const NO_SCRATCH: readonly ScratchPoint[] = []
const NOT_MEASURED: ScratchCardSize = { width: 0, height: 0 }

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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      minHeight: 160,
    },
    card: {
      flexGrow: 1,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: design.dialogPadding,
      borderRadius: design.radiusExtraLarge,
    },
    cover: {
      ...StyleSheet.absoluteFill,
    },
    coverGone: {
      pointerEvents: 'none',
    },
    pad: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      ...neverScrolls,
      userSelect: 'none',
    },
    foil: {
      width: FOIL_SIZE.width,
      height: FOIL_SIZE.height,
      minWidth: '100%',
      minHeight: '100%',
      flexShrink: 0,
      pointerEvents: 'none',
    },
    button: {
      position: 'absolute',
      end: 12,
      bottom: 12,
    },
  })

  return styles
}

prepareStyles(createStyles)
