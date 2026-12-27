import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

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
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { canUseNativeDriver } from './native-driver'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    cardWallet: CardWalletWords
  }
}

interface CardWalletWords {
  putBack: string
}

const englishWords = {
  putBack: 'Put back',
}

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so the page stands still while a finger pulls the card down.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

export interface CardWalletCard {
  id: string
  label: string
  content: ReactNode
}

interface CardWalletProps {
  cards: readonly CardWalletCard[]
  label: string
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (openCardId: string | null) => void
  cardHeight?: number
  variant?: CardWalletVariant
  putBackLabel?: string
  style?: StyleProp<ViewStyle>
}

interface WalletCardProps {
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

export function CardWallet({
  cards,
  label,
  value,
  defaultValue = null,
  onValueChange,
  cardHeight = 176,
  variant = 'secondary',
  putBackLabel,
  style,
}: CardWalletProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('cardWallet', englishWords, { putBack: putBackLabel })
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()

  const [storedCardId, setStoredCardId] = useState(defaultValue)
  const openCardId = pickOpenCard(value, storedCardId)
  const isWalletOpen = openCardId != null

  // The card that is out, on its way out, or on its way back.
  const [raisedCardId, setRaisedCardId] = useState(openCardId)

  const [openness] = useState(function createOpenness() {
    return new Animated.Value(Number(isWalletOpen))
  })

  const [pull] = useState(function createPull() {
    return new Animated.Value(0)
  })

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

  function openCard(nextCardId: string | null) {
    setStoredCardId(nextCardId)

    if (onValueChange != null) {
      onValueChange(nextCardId)
    }
  }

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
    <View style={[looks.wallet, { height }, style]}>
      <View style={looks.pocketShadow} />

      <View aria-label={label} role="list" style={looks.list}>
        {cards.map(function showCard(card, cardIndex) {
          const isRaised = cardIndex == raisedIndex
          const position = { cardIndex, raisedIndex, cardCount, cardHeight }

          function handlePress() {
            toggleCard(card.id)
          }

          return (
            <View
              key={card.id}
              pointerEvents="box-none"
              role="listitem"
              style={looks.listItem}
              {...(isRaised && isWalletOpen && pullDown)}
            >
              <WalletCard
                card={card}
                closedPlace={placeClosedCard(position)}
                height={cardHeight}
                isOpen={card.id == openCardId}
                isRaised={isRaised}
                isWalletOpen={isWalletOpen}
                onPress={handlePress}
                openness={openness}
                openPlace={placeOpenCard(position)}
                pull={pull}
                strip={strip}
              />
            </View>
          )
        })}
      </View>

      <CardWalletPocket
        label={label}
        openness={openness}
        putBackLabel={words.putBack}
        variant={variant}
      />

      {isWalletOpen && (
        <View
          aria-hidden={true}
          onResponderRelease={putCardBack}
          onStartShouldSetResponder={takeTouch}
          style={[looks.putBackArea, { top: TOP_ROOM + cardHeight }]}
        />
      )}
    </View>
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
}: WalletCardProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [isTouched, setIsTouched] = useState(false)
  const isLifted = isTouched && isWalletOpen == false

  const [lift] = useState(function createLift() {
    return new Animated.Value(0)
  })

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
        looks.card,
        isOpen && looks.draggable,
        { height, transform: [{ translateY }, { scale }] },
      ]}
    >
      {isRaised && (
        <Animated.View style={[looks.raisedShadow, { opacity: openness }]} />
      )}

      <View
        aria-hidden={isOpen == false}
        pointerEvents="none"
        style={looks.face}
      >
        {card.content}
        <View style={looks.edge} />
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
        style={[looks.pressArea, { height: pickPressHeight() }]}
      />
    </Animated.View>
  )
}

interface PullDown {
  pull: Animated.Value
  isMotionReduced: boolean
  onPutBack: () => void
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

    return true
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

const CLOSE_MILLISECONDS = 340
const LIFT_DISTANCE = -6
const PULL_START_DISTANCE = 5
const MEETING_PULL = 140
const MEETING_SHARE = 0.4
const CARD_INSET = 12
const POCKET_FLOOR = 20
// The app chooses the color of a card, and light on its edge suits them all.
const LIGHT_ON_EDGE = 'rgba(255, 255, 255, 0.12)'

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

// null is the app's own answer: no card is out. Only a missing value leaves the
// choice to the wallet, so this needs the strict comparison.
function pickOpenCard(
  heldCardId: string | null | undefined,
  storedCardId: string | null,
): string | null {
  if (heldCardId === undefined) {
    return storedCardId
  }

  return heldCardId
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    wallet: {
      width: '100%',
      maxWidth: 360,
      alignSelf: 'center',
    },
    pocketShadow: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      height: POCKET_HEIGHT,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      boxShadow: '0 14px 28px -10px rgba(0, 0, 0, 0.22)',
    },
    // Ends inside the pocket, so no card shows below it or in its corners.
    list: {
      ...StyleSheet.absoluteFill,
      bottom: POCKET_FLOOR,
      overflow: 'hidden',
    },
    listItem: {
      ...StyleSheet.absoluteFill,
    },
    card: {
      position: 'absolute',
      top: 0,
      start: CARD_INSET,
      end: CARD_INSET,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow:
        '0 -3px 10px -2px rgba(0, 0, 0, 0.2), 0 -1px 2px rgba(0, 0, 0, 0.08)',
      transformOrigin: 'top',
      userSelect: 'none',
    },
    draggable: {
      touchAction: 'none',
    },
    raisedShadow: {
      ...StyleSheet.absoluteFill,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      boxShadow: '0 11px 18px -8px rgba(0, 0, 0, 0.42)',
    },
    face: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
    },
    edge: {
      ...StyleSheet.absoluteFill,
      borderWidth: 1,
      borderColor: LIGHT_ON_EDGE,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
    },
    pressArea: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
    },
    putBackArea: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      cursor: 'pointer',
    },
  })

  return looks
}

prepareLooks(describeLooks)
