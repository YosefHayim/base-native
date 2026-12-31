import {
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import {
  CARD_GAP,
  type CardHeights,
  type CardPlace,
  type CardSize,
  COLUMN_PADDING,
  type KanbanCard,
} from './rules'

export interface KanbanCardActions {
  followFinger: (place: CardPlace, lean: number) => void
}

interface KanbanCardFrameProps {
  children: ReactNode
  ref: Ref<KanbanCardActions>
  place: CardPlace
  // 1 where reading starts on the left, -1 where it starts on the right.
  readingSide: number
  width: number
  measured: boolean
  lifted: boolean
  followsFinger: boolean
  grip: ViewProps | null
  moveButton: ReactNode
  heights: CardHeights
  onSizeChange: (size: CardSize) => void
}

interface KanbanGapProps {
  place: CardPlace
  readingSide: number
  width: number
  height: number
}

interface PlainCardStackProps<Card extends KanbanCard> {
  cards: readonly Card[]
  drawInside: (card: Card) => ReactNode
}

interface CardWordsProps {
  card: KanbanCard
}

interface PlaceMove {
  across: Animated.Value
  down: Animated.Value
  place: CardPlace
  isMotionReduced: boolean
}

export function KanbanCardFrame({
  children,
  ref,
  place,
  readingSide,
  width,
  measured,
  lifted,
  followsFinger,
  grip,
  moveButton,
  heights,
  onSizeChange,
}: KanbanCardFrameProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [isOnTop, setIsOnTop] = useState(lifted)
  const [placedHeights, setPlacedHeights] = useState(heights)
  const [wasMeasured, setWasMeasured] = useState(measured)
  const { start, top } = place

  const [move, setMove] = useState(function createFirstMove() {
    return createCardMove(place, lifted)
  })

  const hasNewHeights = placedHeights != heights || wasMeasured != measured

  // When a height becomes known or a title gets longer, the cards make room at
  // once. They start from new values, because an iPhone sometimes doesn't draw
  // a value that is only set while the board is being drawn.
  if (hasNewHeights && followsFinger == false) {
    setPlacedHeights(heights)
    setWasMeasured(measured)
    setMove(createCardMove(place, lifted))
  }

  // A card that was let go stays above the others until it has landed.
  if (lifted && isOnTop == false) {
    setIsOnTop(true)
  }

  useImperativeHandle(
    ref,
    function shareActions() {
      return {
        followFinger(nextPlace: CardPlace, lean: number) {
          move.across.setValue(nextPlace.start)
          move.down.setValue(nextPlace.top)
          move.lean.setValue(lean)
        },
      }
    },
    [move],
  )

  useLayoutEffect(
    function goToPlace() {
      if (followsFinger || measured == false) {
        return
      }

      const glide = createCardGlide({
        across: move.across,
        down: move.down,
        place: { start, top },
        isMotionReduced,
      })

      glide.start(function rememberLanding({ finished }) {
        if (finished && lifted == false) {
          setIsOnTop(false)
        }
      })
    },
    [followsFinger, isMotionReduced, lifted, measured, move, start, top],
  )

  useEffect(
    function riseOrSink() {
      const milliseconds = 180 * timeScale

      const rise = Animated.parallel([
        Animated.timing(move.lift, {
          toValue: Number(lifted),
          duration: milliseconds,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: canUseNativeDriver(),
        }),
        Animated.timing(move.lean, {
          toValue: 0,
          duration: milliseconds,
          useNativeDriver: canUseNativeDriver(),
        }),
      ])

      rise.start()
    },
    [lifted, move, timeScale],
  )

  function measureCard(event: LayoutChangeEvent) {
    const { height, width: measuredWidth } = event.nativeEvent.layout

    onSizeChange({ width: measuredWidth, height })
  }

  const scale = move.lift.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.03],
  })

  const lean = move.lean.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-7deg', '7deg'],
    extrapolate: 'clamp',
  })

  return (
    <Animated.View
      onLayout={measureCard}
      style={[
        styles.placed,
        {
          width,
          transform: [
            { translateX: Animated.multiply(move.across, readingSide) },
            { translateY: move.down },
            { rotate: lean },
            { scale },
          ],
        },
        isOnTop && styles.onTop,
        measured == false && styles.unseen,
      ]}
    >
      <Animated.View style={[styles.shadow, { opacity: move.lift }]} />

      <View style={[styles.card, grip != null && styles.grip]} {...grip}>
        {children}
      </View>

      {moveButton}
    </Animated.View>
  )
}

// The gap the others leave: it shows where the card will land.
export function KanbanGap({
  place,
  readingSide,
  width,
  height,
}: KanbanGapProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const { start, top } = place
  const [move] = useState(function createGapMove() {
    return {
      across: new Animated.Value(start),
      down: new Animated.Value(top),
    }
  })

  useEffect(
    function moveAlong() {
      const glide = createCardGlide({
        ...move,
        place: { start, top },
        isMotionReduced,
      })

      glide.start()
    },
    [isMotionReduced, move, start, top],
  )

  return (
    <Animated.View
      style={[
        styles.placed,
        styles.gap,
        {
          width,
          height,
          transform: [
            { translateX: Animated.multiply(move.across, readingSide) },
            { translateY: move.down },
          ],
        },
      ]}
    />
  )
}

// What a server draws. The heights are only known on the phone or in the
// browser, so until then the cards simply lie under each other.
export function PlainCardStack<Card extends KanbanCard>({
  cards,
  drawInside,
}: PlainCardStackProps<Card>) {
  const styles = useStyles(createStyles)

  return (
    <View aria-hidden style={styles.stack}>
      {cards.map(function drawPlainCard(card) {
        return (
          <View key={card.id} style={styles.card}>
            {drawInside(card)}
          </View>
        )
      })}
    </View>
  )
}

export function CardWords({ card }: CardWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.words}>
      <Text style={styles.label}>{card.label}</Text>
      {card.description != null && (
        <Text style={styles.description}>{card.description}</Text>
      )}
    </View>
  )
}

function createCardMove(place: CardPlace, isLifted: boolean) {
  return {
    across: new Animated.Value(place.start),
    down: new Animated.Value(place.top),
    lift: new Animated.Value(Number(isLifted)),
    lean: new Animated.Value(0),
  }
}

function createCardGlide({ across, down, place, isMotionReduced }: PlaceMove) {
  if (isMotionReduced) {
    const jump = { duration: 0, useNativeDriver: canUseNativeDriver() }

    return Animated.parallel([
      Animated.timing(across, { ...jump, toValue: place.start }),
      Animated.timing(down, { ...jump, toValue: place.top }),
    ])
  }

  const spring = {
    stiffness: 380,
    damping: 34,
    mass: 0.9,
    useNativeDriver: canUseNativeDriver(),
  }

  return Animated.parallel([
    Animated.spring(across, { ...spring, toValue: place.start }),
    Animated.spring(down, { ...spring, toValue: place.top }),
  ])
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    placed: {
      position: 'absolute',
      top: 0,
      start: 0,
    },
    onTop: {
      zIndex: 2,
    },
    unseen: {
      opacity: 0,
    },
    stack: {
      gap: CARD_GAP,
      paddingBottom: CARD_GAP - 1,
      paddingHorizontal: COLUMN_PADDING - 1,
    },
    shadow: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      boxShadow:
        '0 18px 26px -12px rgba(0, 0, 0, 0.32), 0 4px 10px -2px rgba(0, 0, 0, 0.14)',
    },
    card: {
      padding: 12,
      paddingEnd: 36,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
    },
    grip: {
      cursor: 'pointer',
      userSelect: 'none',
    },
    gap: {
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondaryPressed,
    },
    words: {
      gap: 3,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      letterSpacing: -0.1,
      lineHeight: design.labelSize + 6,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: design.labelSize + 4,
    },
  })

  return styles
}

prepareStyles(createStyles)
