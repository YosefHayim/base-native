import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { useIsRightToLeft } from '../design/shared-direction'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { FlipCard } from '../motion/flip-card'
import { readThrownSide } from './sort-deck-rules'

export interface Flashcard {
  id: string
  // In words, also for a screen reader when the side shows something else.
  front: string
  back: string
  // Under the answer, such as an example.
  note?: string
  frontContent?: ReactNode
  backContent?: ReactNode
}

export type FlashcardThrow = 'again' | 'knew'

interface FlashcardsCardProps {
  card: Flashcard
  isTurned: boolean
  // How many cards lie on it.
  depth: number
  width: number
  height: number
  missedWords: string | null
  againWord: string
  knewWord: string
  leaving: FlashcardThrow | undefined
  arriving: FlashcardThrow | undefined
  disabled: boolean
  onPress: () => void
  onThrow: (side: 'left' | 'right') => void
  onGone: () => void
}

interface Touch {
  pageX: number
  pageY: number
  timestamp: number
}

export function FlashcardsCard({
  card,
  isTurned,
  depth,
  width,
  height,
  missedWords,
  againWord,
  knewWord,
  leaving,
  arriving,
  disabled,
  onPress,
  onThrow,
  onGone,
}: FlashcardsCardProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const isRightToLeft = useIsRightToLeft()
  const isTop = depth == 0 && leaving == null
  const forward = readForward(isRightToLeft)
  const [isSlidingUnder, setIsSlidingUnder] = useState(false)
  const [releases, setReleases] = useState(0)
  const finger = useRef({
    start: NO_TOUCH,
    previous: NO_TOUCH,
    latest: NO_TOUCH,
  })

  const [across] = useState(function createAcross() {
    return new Animated.Value(readSidePlace(arriving) * forward * width)
  })
  const [down] = useState(function createDown() {
    return new Animated.Value(0)
  })
  const [sunk] = useState(function createDepth() {
    return new Animated.Value(depth)
  })
  const [shade] = useState(function createShade() {
    return new Animated.Value(1)
  })
  const wasTurned = useRef(isTurned)

  // A card that stands on its edge has no shadow as wide as it is lying down.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a turn starts it
  useEffect(
    function liftShadowWhileTurning() {
      if (wasTurned.current == isTurned) {
        return
      }

      wasTurned.current = isTurned

      Animated.sequence([
        glide(shade, 0, SHADE_MILLISECONDS),
        Animated.delay(SHADE_MILLISECONDS * timeScale),
        glide(shade, 1, SHADE_MILLISECONDS),
      ]).start()
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isTurned],
  )

  // onGone is new on every picture and must not start the movement again.
  // releases sends a card home that was let go too early.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(
    function moveToItsPlace() {
      const movement = moveCard()

      movement.start(function endMovement({ finished }) {
        if (finished == false) {
          return
        }

        const isOutBeside = leaving == 'again' && isSlidingUnder == false

        setIsSlidingUnder(isOutBeside)

        if (leaving != null && isOutBeside == false) {
          onGone()
        }
      })
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [leaving, isSlidingUnder, releases, depth, width, timeScale, forward],
  )

  function glide(value: Animated.Value, toValue: number, milliseconds: number) {
    return Animated.timing(value, {
      toValue,
      duration: milliseconds * timeScale,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: canUseNativeDriver(),
    })
  }

  function moveCard() {
    if (leaving == 'knew') {
      return Animated.parallel([
        glide(across, SIDE_SHARE * forward * width, FLIGHT_MILLISECONDS),
        glide(down, height * 0.1, FLIGHT_MILLISECONDS),
      ])
    }

    // Out beside the deck first, and from there back in under the others.
    if (leaving == 'again' && isSlidingUnder == false) {
      return Animated.parallel([
        glide(across, -OUT_SHARE * forward * width, OUT_MILLISECONDS),
        glide(down, 0, OUT_MILLISECONDS),
      ])
    }

    if (leaving == 'again') {
      return Animated.parallel([
        glide(across, 0, UNDER_MILLISECONDS),
        glide(sunk, DEEPEST, UNDER_MILLISECONDS),
      ])
    }

    return Animated.parallel([
      glide(across, 0, FLIGHT_MILLISECONDS),
      glide(down, 0, FLIGHT_MILLISECONDS),
      glide(sunk, depth, FLIGHT_MILLISECONDS),
    ])
  }

  function takeHold(event: GestureResponderEvent) {
    const { pageX, pageY, timestamp } = event.nativeEvent
    const start = { pageX, pageY, timestamp }

    finger.current = { start, previous: start, latest: start }
    across.stopAnimation()
    down.stopAnimation()
  }

  function follow(event: GestureResponderEvent) {
    const { pageX, pageY, timestamp } = event.nativeEvent
    const { start, latest } = finger.current

    finger.current = {
      start,
      previous: latest,
      latest: { pageX, pageY, timestamp },
    }

    if (isTop) {
      across.setValue(pageX - start.pageX)
      down.setValue((pageY - start.pageY) * DOWN_FOLLOWS)
    }
  }

  function letGo(event: GestureResponderEvent) {
    const { start, previous } = finger.current
    const end = event.nativeEvent
    const movedRight = end.pageX - start.pageX
    const movedDown = end.pageY - start.pageY
    const milliseconds = Math.max(end.timestamp - previous.timestamp, 1)

    if (Math.hypot(movedRight, movedDown) < PRESS_DISTANCE) {
      giveBack()
      onPress()
      return
    }

    const side = readThrownSide({
      movedRight,
      movedDown,
      speedRight: (end.pageX - previous.pageX) / milliseconds,
      speedDown: (end.pageY - previous.pageY) / milliseconds,
      width,
      height,
      hasUp: false,
    })

    if (side == 'left' || side == 'right') {
      onThrow(side)
      return
    }

    giveBack()
  }

  function giveBack() {
    setReleases(releases + 1)
  }

  function canTake() {
    return isTop && disabled == false
  }

  // A finger that moves up or down is scrolling the page.
  function mayScrollInstead() {
    const { start, latest } = finger.current
    const movedDown = Math.abs(latest.pageY - start.pageY)
    const movedAcross = Math.abs(latest.pageX - start.pageX)

    return movedDown > movedAcross
  }

  const turn = across.interpolate({
    inputRange: [-width, width],
    outputRange: [`${-TURN_DEGREES}deg`, `${TURN_DEGREES}deg`],
  })

  const clearness = across.interpolate({
    inputRange: [-width * 1.3, -width * 0.8, width * 0.8, width * 1.3],
    outputRange: [0, 1, 1, 0],
    extrapolate: 'clamp',
  })

  const sink = sunk.interpolate({
    inputRange: [0, DEEPEST],
    outputRange: [0, DEEPEST * EDGE_STEP],
  })

  const shrink = sunk.interpolate({
    inputRange: [0, DEEPEST],
    outputRange: [1, 1 - DEEPEST * SHRINK_STEP],
  })

  const forwardShare = Animated.multiply(across, forward / width)

  const knewClearness = forwardShare.interpolate({
    inputRange: [QUIET_SHARE, CLEAR_SHARE],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  const againClearness = forwardShare.interpolate({
    inputRange: [-CLEAR_SHARE, -QUIET_SHARE],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })

  const layer = { zIndex: pickLayer() }
  const place = {
    height,
    opacity: clearness,
    transform: [
      { translateX: across },
      { translateY: Animated.add(down, sink) },
      { rotate: turn },
      { scale: shrink },
    ],
  }

  function pickLayer() {
    if (isSlidingUnder) {
      return 0
    }

    if (leaving != null) {
      return LAYER_ON_TOP
    }

    return DEEPEST + 1 - depth
  }

  return (
    <Animated.View
      onResponderGrant={takeHold}
      onResponderMove={follow}
      onResponderRelease={letGo}
      onResponderTerminate={giveBack}
      onResponderTerminationRequest={mayScrollInstead}
      onStartShouldSetResponder={canTake}
      style={[looks.card, isTop && DRAG_LOOK, layer, place]}
    >
      {depth == 0 && (
        <Animated.View style={[looks.shadow, { opacity: shade }]} />
      )}

      <FlipCard
        back={
          card.backContent ?? (
            <AnswerSide
              answer={card.back}
              note={card.note}
              question={card.front}
            />
          )
        }
        flipped={isTurned}
        front={
          <View style={looks.face}>
            {card.frontContent ?? (
              <Text style={[looks.words, pickWordSize(card.front, looks)]}>
                {card.front}
              </Text>
            )}
          </View>
        }
        pressable={false}
        style={{ height }}
      />

      {missedWords != null && isTurned == false && (
        <View pointerEvents="none" style={looks.top}>
          <Text style={looks.missed}>{missedWords}</Text>
        </View>
      )}

      <Animated.View
        pointerEvents="none"
        style={[looks.mark, looks.knewMark, { opacity: knewClearness }]}
      >
        <Text style={[looks.markWord, looks.knewWord]}>{knewWord}</Text>
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[looks.mark, looks.againMark, { opacity: againClearness }]}
      >
        <Text style={looks.markWord}>{againWord}</Text>
      </Animated.View>
    </Animated.View>
  )
}

interface AnswerSideProps {
  question: string
  answer: string
  note: string | undefined
}

// The question stays above its answer, so the two are learned together.
function AnswerSide({ question, answer, note }: AnswerSideProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.face}>
      <Text numberOfLines={2} style={looks.question}>
        {question}
      </Text>
      <Text style={[looks.words, pickWordSize(answer, looks)]}>{answer}</Text>
      {note != null && <Text style={looks.note}>{note}</Text>}
    </View>
  )
}

function readForward(isRightToLeft: boolean) {
  if (isRightToLeft) {
    return -1
  }

  return 1
}

function readSidePlace(thrown: FlashcardThrow | undefined) {
  switch (thrown) {
    case 'knew':
      return SIDE_SHARE

    case 'again':
      return -SIDE_SHARE

    case undefined:
      return 0
  }
}

const NO_TOUCH: Touch = { pageX: 0, pageY: 0, timestamp: 0 }
const PRESS_DISTANCE = 8
const FLIGHT_MILLISECONDS = 320
const OUT_MILLISECONDS = 240
const UNDER_MILLISECONDS = 300
const SHADE_MILLISECONDS = 160
// Shares of the width of the card.
const SIDE_SHARE = 1.4
const OUT_SHARE = 0.72
const QUIET_SHARE = 0.08
// The word is clear where letting go counts.
const CLEAR_SHARE = 0.34
const TURN_DEGREES = 12
// A card is thrown sideways, so it follows the finger down only a little.
const DOWN_FOLLOWS = 0.25
const EDGE_STEP = 15
const SHRINK_STEP = 0.05
const LAYER_ON_TOP = 10

export const DEEPEST = 2
// Room under the top card for the edges of the two below it.
export const EDGES_HEIGHT = 22

interface WebDragLook extends ViewStyle {
  touchAction: 'pan-y'
  cursor: 'pointer'
}

// A browser must be told that a finger moving sideways drags the card.
const DRAG_LOOK: WebDragLook = { touchAction: 'pan-y', cursor: 'pointer' }

const LONG_WORDS = 24
const LONGEST_WORDS = 90

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    card: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      userSelect: 'none',
    },
    shadow: {
      ...StyleSheet.absoluteFill,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      boxShadow: design.panelShadow,
    },
    face: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    words: {
      color: design.foreground,
      fontWeight: '600',
      textAlign: 'center',
    },
    shortWords: {
      fontSize: 30,
      lineHeight: 36,
      letterSpacing: -0.7,
    },
    longWords: {
      fontSize: 22,
      lineHeight: 29,
      letterSpacing: -0.4,
    },
    longestWords: {
      fontSize: 16,
      lineHeight: 23,
      fontWeight: '500',
    },
    question: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 20,
      textAlign: 'center',
    },
    note: {
      maxWidth: 260,
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
    top: {
      position: 'absolute',
      top: 18,
      start: 0,
      end: 0,
      alignItems: 'center',
    },
    missed: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
    },
    mark: {
      position: 'absolute',
      top: 14,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderWidth: 1,
      borderRadius: 999,
    },
    // The corner that stays in sight while the card leaves.
    knewMark: {
      start: 14,
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    againMark: {
      end: 14,
      borderColor: design.border,
      backgroundColor: design.secondary,
    },
    markWord: {
      color: design.foreground,
      fontSize: 13,
      lineHeight: 17,
      fontWeight: '600',
    },
    knewWord: {
      color: design.primaryForeground,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickWordSize(words: string, looks: Looks) {
  if (words.length > LONGEST_WORDS) {
    return looks.longestWords
  }

  if (words.length > LONG_WORDS) {
    return looks.longWords
  }

  return looks.shortWords
}

prepareLooks(describeLooks)
