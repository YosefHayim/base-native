// How a card wallet works. How it looks is in card-wallet.tsx.
import {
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
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { KEEP_FINGER } from '../device/keep-finger'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import {
  type CardPlace,
  isPutBack,
  measureWallet,
  POCKET_HEIGHT,
  placeClosedCard,
  placeOpenCard,
  readPull,
  TOP_ROOM,
} from './card-wallet-layout'
import { CardWalletPocket, type CardWalletVariant } from './card-wallet-pocket'
import { type CardWalletWords, englishWords } from './card-wallet-words'

export interface CardWalletCard {
  id: string
  label: string
  content: ReactNode
}

export interface CardWalletProps {
  cards: readonly CardWalletCard[]
  label: string
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (openCardId: string | null) => void
  cardHeight?: number
  variant?: CardWalletVariant
  words?: SomeWords<CardWalletWords>
  style?: StyleProp<ViewStyle>
}

interface CardWalletRootProps extends CardWalletProps {
  walletStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface CardStyles {
  cardStyle: StyleProp<ViewStyle>
  // Only for the open card.
  draggableStyle: StyleProp<ViewStyle>
  raisedShadowStyle: StyleProp<ViewStyle>
  faceStyle: StyleProp<ViewStyle>
  edgeStyle: StyleProp<ViewStyle>
  pressAreaStyle: StyleProp<ViewStyle>
}

interface CardWalletCardsProps extends CardStyles {
  listStyle: StyleProp<ViewStyle>
  listItemStyle: StyleProp<ViewStyle>
}

interface CardWalletPutBackAreaProps {
  style: StyleProp<ViewStyle>
}

interface WalletCardProps extends CardStyles {
  card: CardWalletCard
  height: number
  strip: number
  closedPlace: CardPlace
  openPlace: CardPlace
  isOpen: boolean
  isRaised: boolean
  isWalletOpen: boolean
  openness: Animated.Value
  pull: Animated.Value
  onPress: () => void
}

interface SpringMove {
  toValue: number
  isMotionReduced: boolean
}

interface PullDown {
  pull: Animated.Value
  isMotionReduced: boolean
  onPutBack: () => void
}

interface SharedWalletState {
  cards: readonly CardWalletCard[]
  label: string
  cardHeight: number
  strip: number
  variant: CardWalletVariant
  putBackLabel: string
  openCardId: string | null
  raisedIndex: number
  openness: Animated.Value
  openCard: (cardId: string | null) => void
}

const SharedCardWallet = createContext<SharedWalletState | null>(null)

function useCardWallet() {
  const wallet = useContext(SharedCardWallet)

  if (wallet == null) {
    throw new Error('A part of a card wallet has to lie inside CardWalletRoot.')
  }

  return wallet
}

const CLOSE_MILLISECONDS = 340
const LIFT_DISTANCE = -6
const PULL_START_DISTANCE = 5
const MEETING_PULL = 140
const MEETING_SHARE = 0.4
// How much of the pocket lies below the cards.
export const POCKET_FLOOR = 20

export function CardWalletRoot({
  cards,
  label,
  value,
  defaultValue = null,
  onValueChange,
  cardHeight = 176,
  variant = 'secondary',
  words: passedWords,
  style,
  walletStyle,
  children,
}: CardWalletRootProps) {
  const words = useWords('cardWallet', englishWords, passedWords)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()

  const [openCardId, openCard] = useOwnValue(value, defaultValue, onValueChange)
  const isWalletOpen = openCardId != null

  // The card that is out, on its way out, or on its way back.
  const [raisedCardId, setRaisedCardId] = useState(openCardId)

  const openness = useAnimatedValue(Number(isWalletOpen))

  if (raisedCardId == null && openCardId != null) {
    setRaisedCardId(openCardId)
  }

  const cardCount = cards.length
  const { height, strip } = measureWallet({ cardCount, cardHeight })
  const raisedIndex = cards.findIndex(function isRaisedCard(card) {
    return card.id == raisedCardId
  })

  useEffect(
    function followOpenCard() {
      if (raisedCardId != null && raisedCardId == openCardId) {
        moveWithSpring(openness, { toValue: 1, isMotionReduced }).start()
        return
      }

      const closing = Animated.timing(openness, {
        toValue: 0,
        duration: CLOSE_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      // One card goes back before the next one comes out.
      closing.start(function raiseNextCard({ finished }) {
        if (finished) {
          setRaisedCardId(openCardId)
        }
      })
    },
    [isMotionReduced, openCardId, openness, raisedCardId, timeScale],
  )

  const wallet = {
    cards,
    label,
    cardHeight,
    strip,
    variant,
    putBackLabel: words.putBack,
    openCardId,
    raisedIndex,
    openness,
    openCard,
  }

  return (
    <View style={[walletStyle, { height }, style]}>
      <SharedCardWallet value={wallet}>{children}</SharedCardWallet>
    </View>
  )
}

export function CardWalletCards({
  listStyle,
  listItemStyle,
  ...cardStyles
}: CardWalletCardsProps) {
  const wallet = useCardWallet()
  const { cards, cardHeight, openCardId, raisedIndex, openCard } = wallet
  const isWalletOpen = openCardId != null
  const isMotionReduced = useReducedMotion()
  const pull = useAnimatedValue(0)

  function putCardBack() {
    openCard(null)
  }

  function toggleCard(cardId: string) {
    if (cardId == openCardId) {
      putCardBack()
      return
    }

    openCard(cardId)
  }

  const pullDown = usePullDown({
    pull,
    isMotionReduced,
    onPutBack: putCardBack,
  })

  return (
    <View aria-label={wallet.label} role="list" style={listStyle}>
      {cards.map(function showCard(card, cardIndex) {
        const isRaised = cardIndex == raisedIndex
        const cardCount = cards.length
        const position = { cardIndex, raisedIndex, cardCount, cardHeight }

        function handlePress() {
          toggleCard(card.id)
        }

        return (
          <View
            key={card.id}
            pointerEvents="box-none"
            role="listitem"
            style={listItemStyle}
            {...(isRaised && isWalletOpen && pullDown)}
          >
            <WalletCard
              {...cardStyles}
              card={card}
              closedPlace={placeClosedCard(position)}
              height={cardHeight}
              isOpen={card.id == openCardId}
              isRaised={isRaised}
              isWalletOpen={isWalletOpen}
              onPress={handlePress}
              openness={wallet.openness}
              openPlace={placeOpenCard(position)}
              pull={pull}
              strip={wallet.strip}
            />
          </View>
        )
      })}
    </View>
  )
}

// The pocket in front of the cards.
export function CardWalletFront() {
  const wallet = useCardWallet()

  return (
    <CardWalletPocket
      label={wallet.label}
      openness={wallet.openness}
      putBackLabel={wallet.putBackLabel}
      variant={wallet.variant}
    />
  )
}

// While a card is out, a press below it puts it back.
export function CardWalletPutBackArea({ style }: CardWalletPutBackAreaProps) {
  const { openCardId, openCard, cardHeight } = useCardWallet()

  function putCardBack() {
    openCard(null)
  }

  if (openCardId == null) {
    return null
  }

  return (
    <View
      aria-hidden={true}
      onResponderRelease={putCardBack}
      onStartShouldSetResponder={takeTouch}
      style={[style, { top: TOP_ROOM + cardHeight }]}
    />
  )
}

function WalletCard({
  card,
  height,
  strip,
  closedPlace,
  openPlace,
  isOpen,
  isRaised,
  isWalletOpen,
  openness,
  pull,
  onPress,
  cardStyle,
  draggableStyle,
  raisedShadowStyle,
  faceStyle,
  edgeStyle,
  pressAreaStyle,
}: WalletCardProps) {
  const isMotionReduced = useReducedMotion()
  const [isTouched, setIsTouched] = useState(false)
  const isLifted = isTouched && isWalletOpen == false

  const lift = useAnimatedValue(0)

  useEffect(
    function liftUnderFinger() {
      const toValue = Number(isLifted) * LIFT_DISTANCE

      moveWithSpring(lift, { toValue, isMotionReduced }).start()
    },
    [isLifted, isMotionReduced, lift],
  )

  function handleTouch() {
    setIsTouched(true)
  }

  function handleTouchEnd() {
    setIsTouched(false)
  }

  const top = openness.interpolate({
    inputRange: [0, 1],
    outputRange: [closedPlace.top, openPlace.top],
  })

  const scale = openness.interpolate({
    inputRange: [0, 1],
    outputRange: [closedPlace.scale, openPlace.scale],
  })

  // While the open card is pulled down, the others already rise to meet it.
  const riseToMeet = (closedPlace.top - openPlace.top) * MEETING_SHARE

  const meeting = pull.interpolate({
    inputRange: [0, MEETING_PULL],
    outputRange: [0, riseToMeet],
    extrapolate: 'clamp',
  })

  const topUnderFinger = Animated.add(top, pickPullMove())
  const translateY = Animated.add(topUnderFinger, lift)

  function pickPullMove() {
    if (isRaised) {
      return pull
    }

    return meeting
  }

  // Only as much as shows. A browser scrolls the wallet inside to a button that
  // reaches out of it.
  function pickPressHeight() {
    if (isOpen) {
      return height
    }

    if (isWalletOpen) {
      return POCKET_HEIGHT - POCKET_FLOOR
    }

    return strip
  }

  return (
    <Animated.View
      style={[
        cardStyle,
        isOpen && draggableStyle,
        { height, transform: [{ translateY }, { scale }] },
      ]}
    >
      {isRaised && (
        <Animated.View style={[raisedShadowStyle, { opacity: openness }]} />
      )}

      <View
        aria-hidden={isOpen == false}
        pointerEvents="none"
        style={faceStyle}
      >
        {card.content}
        <View style={edgeStyle} />
      </View>

      <Pressable
        accessibilityActions={[{ name: 'activate' }]}
        accessibilityLabel={card.label}
        accessibilityRole="button"
        aria-expanded={isOpen}
        onAccessibilityAction={onPress}
        onHoverIn={handleTouch}
        onHoverOut={handleTouchEnd}
        onPress={onPress}
        onPressIn={handleTouch}
        onPressOut={handleTouchEnd}
        style={[pressAreaStyle, { height: pickPressHeight() }]}
      />
    </Animated.View>
  )
}

function usePullDown({ pull, isMotionReduced, onPutBack }: PullDown) {
  const start = useRef({ pageY: 0, time: 0 })
  const [isPulling, setIsPulling] = useState(false)

  function readMovedDown(event: GestureResponderEvent) {
    return event.nativeEvent.pageY - start.current.pageY
  }

  function rememberStart(event: GestureResponderEvent) {
    const { pageY, timestamp } = event.nativeEvent

    start.current = { pageY, time: timestamp }

    return false
  }

  function claimPull(event: GestureResponderEvent) {
    const movedDown = readMovedDown(event)

    return Math.abs(movedDown) >= PULL_START_DISTANCE
  }

  // Saying yes also keeps a phone from scrolling the page meanwhile.
  function startPull() {
    setIsPulling(true)

    return KEEP_FINGER
  }

  function followFinger(event: GestureResponderEvent) {
    const movedDown = readMovedDown(event)

    pull.setValue(readPull(movedDown))
  }

  function letGo() {
    setIsPulling(false)
    moveWithSpring(pull, { toValue: 0, isMotionReduced }).start()
  }

  function endPull(event: GestureResponderEvent) {
    const movedDown = readMovedDown(event)
    const milliseconds = event.nativeEvent.timestamp - start.current.time

    letGo()

    if (isPutBack({ movedDown, milliseconds })) {
      onPutBack()
    }
  }

  return {
    onStartShouldSetResponderCapture: rememberStart,
    onMoveShouldSetResponderCapture: claimPull,
    onResponderGrant: startPull,
    onResponderMove: followFinger,
    onResponderRelease: endPull,
    onResponderTerminate: letGo,
    onResponderTerminationRequest: keepTouch,
    pointerEvents: pickPointerEvents(isPulling),
  }
}

function moveWithSpring(
  moving: Animated.Value,
  { toValue, isMotionReduced }: SpringMove,
) {
  if (isMotionReduced) {
    return Animated.timing(moving, {
      toValue,
      duration: 0,
      useNativeDriver: canUseNativeDriver(),
    })
  }

  return Animated.spring(moving, {
    toValue,
    stiffness: 210,
    damping: 24,
    mass: 1,
    useNativeDriver: canUseNativeDriver(),
  })
}

// The mouse button that ends a pull would also press the card, so the card
// hears nothing until then.
function pickPointerEvents(isPulling: boolean): 'box-only' | 'box-none' {
  if (isPulling) {
    return 'box-only'
  }

  return 'box-none'
}

function takeTouch() {
  return true
}

function keepTouch() {
  return false
}
