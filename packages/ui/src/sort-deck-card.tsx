import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  I18nManager,
  Platform,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Direction } from './direction'
import { canUseNativeDriver } from './native-driver'
import {
  readThrownSide,
  type SortDeckSide,
  type SortDeckSides,
} from './sort-deck-rules'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

interface SortDeckCardProps {
  content: ReactNode
  // What the person has read. When it changes, a drag already begun is void.
  seenAs: string
  sides: SortDeckSides
  depth: number
  width: number
  height: number
  leavingSide?: SortDeckSide | undefined
  arrivingSide?: SortDeckSide | undefined
  disabled: boolean
  onThrow: (side: SortDeckSide) => void
  onGone: () => void
}

export function SortDeckCard({
  content,
  seenAs,
  sides,
  depth,
  width,
  height,
  leavingSide,
  arrivingSide,
  disabled,
  onThrow,
  onGone,
}: SortDeckCardProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const isTop = depth == 0 && leavingSide == null
  const restingGrab = { x: 0, y: -height / 3 }

  const [grab, setGrab] = useState(restingGrab)
  const [releases, setReleases] = useState(0)
  const [grabbedAs, setGrabbedAs] = useState(seenAs)

  const finger = useRef({
    identifier: 0,
    start: NO_TOUCH,
    previous: NO_TOUCH,
    latest: NO_TOUCH,
  })

  const [position] = useState(function createPosition() {
    const start = readPlace(arrivingSide, { width, height })

    return new Animated.ValueXY(start)
  })

  const [sunk] = useState(function createDepth() {
    return new Animated.Value(depth)
  })

  // onGone is new on every picture and must not restart the flight. releases and
  // seenAs are there to send a card home after a drag that decided nothing.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(
    function moveToItsPlace() {
      const movement = Animated.timing(position, {
        toValue: readPlace(leavingSide, { width, height }),
        duration: pickMotionMilliseconds(isMotionReduced, FLIGHT_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      movement.start(function reportGone({ finished }) {
        if (finished && leavingSide != null) {
          onGone()
        }
      })
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      leavingSide,
      releases,
      seenAs,
      depth,
      width,
      height,
      isMotionReduced,
      position,
    ],
  )

  useEffect(
    function riseToDepth() {
      const rising = Animated.timing(sunk, {
        toValue: depth,
        duration: pickMotionMilliseconds(isMotionReduced, RISE_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      rising.start()
    },
    [depth, isMotionReduced, sunk],
  )

  function takeHold(event: GestureResponderEvent) {
    const { locationX, locationY, pageX, pageY } = event.nativeEvent
    const { identifier, timestamp } = event.nativeEvent
    const start = { pageX, pageY, timestamp }

    finger.current = { identifier, start, previous: start, latest: start }
    position.stopAnimation()
    setGrabbedAs(seenAs)
    setGrab({ x: locationX - width / 2, y: locationY - height / 2 })
  }

  function follow(event: GestureResponderEvent) {
    const { pageX, pageY, timestamp } = event.nativeEvent
    const { identifier, start, latest } = finger.current

    // A second finger on the card doesn't move it.
    if (event.nativeEvent.identifier != identifier) {
      return
    }

    finger.current = {
      identifier,
      start,
      previous: latest,
      latest: { pageX, pageY, timestamp },
    }

    if (grabbedAs != seenAs || isTop == false) {
      return
    }

    position.setValue({ x: pageX - start.pageX, y: pageY - start.pageY })
  }

  function letGo(event: GestureResponderEvent) {
    const { identifier, start, previous, latest } = finger.current
    let end: Touch = event.nativeEvent

    // Another finger left last, so ours ended where it was last seen.
    if (event.nativeEvent.identifier != identifier) {
      end = latest
    }

    const elapsed = Math.max(end.timestamp - previous.timestamp, 1)

    const side = readThrownSide({
      movedRight: end.pageX - start.pageX,
      movedDown: end.pageY - start.pageY,
      speedRight: (end.pageX - previous.pageX) / elapsed,
      speedDown: (end.pageY - previous.pageY) / elapsed,
      width,
      height,
      hasUp: sides.up != null,
    })

    setReleases(releases + 1)

    if (side != null && grabbedAs == seenAs) {
      onThrow(side)
    }
  }

  function giveBack() {
    setReleases(releases + 1)
  }

  function canTake() {
    return isTop && disabled == false
  }

  // Without an up side, a finger moving up or down is scrolling the page.
  function mayScrollInstead() {
    const { start, latest } = finger.current
    const movedDown = Math.abs(latest.pageY - start.pageY)
    const movedSideways = Math.abs(latest.pageX - start.pageX)

    return sides.up == null && movedDown > movedSideways
  }

  let turnDirection = 1

  if (grab.y > 0) {
    turnDirection = -1
  }

  const turn = position.x.interpolate({
    inputRange: [-width, width],
    outputRange: [
      `${-TURN_DEGREES * turnDirection}deg`,
      `${TURN_DEGREES * turnDirection}deg`,
    ],
  })

  const fadeSideways = position.x.interpolate({
    inputRange: [-width * 1.3, -width * 0.7, width * 0.7, width * 1.3],
    outputRange: [0, 1, 1, 0],
    extrapolate: 'clamp',
  })

  const fadeUp = position.y.interpolate({
    inputRange: [-height * 1.5, -height * 0.8],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  const sink = sunk.interpolate({
    inputRange: [0, 3],
    outputRange: [0, 3 * EDGE_STEP],
  })

  const shrink = sunk.interpolate({
    inputRange: [0, 3],
    outputRange: [1, 1 - 3 * SHRINK_STEP],
  })

  const leftLooks = { wordStyle: looks.left, edgeStyle: looks.leftEdge }
  const rightLooks = { wordStyle: looks.right, edgeStyle: looks.rightEdge }
  let leftStyles: SideStyles = leftLooks
  let rightStyles: SideStyles = rightLooks

  if (isFlippedByPhone()) {
    leftStyles = rightLooks
    rightStyles = leftLooks
  }

  const marks: SideMark[] = [
    {
      side: 'left',
      word: sides.left,
      ...leftStyles,
      clearness: position.x.interpolate({
        inputRange: [-width * CLEAR_SHARE, -QUIET_DISTANCE],
        outputRange: [1, 0],
        extrapolate: 'clamp',
      }),
    },
    {
      side: 'right',
      word: sides.right,
      ...rightStyles,
      clearness: position.x.interpolate({
        inputRange: [QUIET_DISTANCE, width * CLEAR_SHARE],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      }),
    },
    {
      side: 'up',
      word: sides.up,
      wordStyle: looks.up,
      edgeStyle: looks.upEdge,
      clearness: position.y.interpolate({
        inputRange: [-height * CLEAR_SHARE, -QUIET_DISTANCE],
        outputRange: [1, 0],
        extrapolate: 'clamp',
      }),
    },
  ]

  let layer = 5 - depth

  if (leavingSide != null) {
    layer = 10
  }

  const layerStyle = { zIndex: layer }
  const flightStyle = {
    opacity: Animated.multiply(fadeSideways, fadeUp),
    transform: [
      { translateX: position.x },
      { translateY: position.y },
      { translateX: grab.x },
      { translateY: grab.y },
      { rotate: turn },
      { translateX: -grab.x },
      { translateY: -grab.y },
    ],
  }
  const depthStyle = { transform: [{ translateY: sink }, { scale: shrink }] }

  return (
    <Animated.View
      aria-hidden={isTop == false}
      importantForAccessibility={pickImportance(isTop)}
      pointerEvents={pickPointerEvents(isTop)}
      style={[looks.slot, layerStyle, depthStyle]}
    >
      <Animated.View
        style={[
          looks.card,
          isTop && DRAG_LOOK,
          isTop && sides.up == null && SCROLL_LOOK,
          flightStyle,
        ]}
        onResponderGrant={takeHold}
        onResponderMove={follow}
        onResponderRelease={letGo}
        onResponderTerminate={giveBack}
        onResponderTerminationRequest={mayScrollInstead}
        onStartShouldSetResponder={canTake}
      >
        <View
          pointerEvents="none"
          style={[looks.tone, { opacity: pickTone(depth) }]}
        />

        <View pointerEvents="none" style={looks.face}>
          {/* The word stands at the end that stays in sight, in any language. */}
          <View dir={WORDS_DIRECTION} style={looks.strip}>
            {marks.map(function drawWord(mark) {
              return (
                <Animated.View
                  aria-hidden={true}
                  key={mark.side}
                  style={[
                    looks.wordPlace,
                    mark.wordStyle,
                    { opacity: showWholly(mark.clearness) },
                  ]}
                >
                  <Text style={looks.word}>{mark.word}</Text>
                </Animated.View>
              )
            })}
          </View>

          {content}
        </View>

        {marks.map(function drawEdge(mark) {
          if (mark.word == null) {
            return null
          }

          return (
            <Animated.View
              key={mark.side}
              pointerEvents="none"
              style={[looks.edge, mark.edgeStyle, { opacity: mark.clearness }]}
            />
          )
        })}
      </Animated.View>
    </Animated.View>
  )
}

interface Touch {
  pageX: number
  pageY: number
  timestamp: number
}

interface SideStyles {
  wordStyle: ViewStyle
  edgeStyle: ViewStyle
}

interface SideMark extends SideStyles {
  side: SortDeckSide
  word?: string | undefined
  clearness: Animated.AnimatedInterpolation<number>
}

interface DeckSize {
  width: number
  height: number
}

function readPlace(
  side: SortDeckSide | undefined,
  { width, height }: DeckSize,
) {
  switch (side) {
    case 'left':
      return { x: -width * 1.4, y: height * 0.15 }

    case 'right':
      return { x: width * 1.4, y: height * 0.15 }

    case 'up':
      return { x: 0, y: -height * 1.6 }

    case undefined:
      return { x: 0, y: 0 }
  }
}

// The top card stands highest, so in the dark it is the lightest.
function pickTone(depth: number) {
  return Math.max(0.8 - depth * 0.25, 0.2)
}

// A word is either there in full ink or not there, never faint.
function showWholly(clearness: Animated.AnimatedInterpolation<number>) {
  return clearness.interpolate({
    inputRange: [0, 0.05],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })
}

function pickImportance(isTop: boolean) {
  if (isTop) {
    return 'auto'
  }

  return 'no-hide-descendants'
}

function pickPointerEvents(isTop: boolean) {
  if (isTop) {
    return 'auto'
  }

  return 'none'
}

// A phone in a right-to-left language turns every row and side around by itself.
export function isFlippedByPhone() {
  return Platform.OS != 'web' && I18nManager.getConstants().isRTL
}

const WORDS_DIRECTION: Direction = 'ltr'
const NO_TOUCH = { pageX: 0, pageY: 0, timestamp: 0 }
const FLIGHT_MILLISECONDS = 320
const RISE_MILLISECONDS = 260
const TURN_DEGREES = 16
const CLEAR_SHARE = 0.3
const QUIET_DISTANCE = 12
const EDGE_STEP = 12
const SHRINK_STEP = 0.045
const EDGE_WIDTH = 3

interface WebDragLook extends ViewStyle {
  touchAction: 'none' | 'pan-y'
  cursor: 'pointer'
}

// A browser must be told that a finger on the card drags it and doesn't scroll.
const DRAG_LOOK: WebDragLook = { touchAction: 'none', cursor: 'pointer' }
const SCROLL_LOOK: WebDragLook = { touchAction: 'pan-y', cursor: 'pointer' }

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    slot: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },
    card: {
      flex: 1,
      overflow: 'hidden',
      borderWidth: 1,
      borderBottomWidth: 2,
      borderColor: theme.border,
      borderRadius: theme.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: theme.card,
      boxShadow:
        '0 10px 24px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06)',
      userSelect: 'none',
    },
    face: {
      flex: 1,
      paddingHorizontal: 20,
      paddingBottom: 16,
    },
    tone: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: theme.accent,
    },
    // The word's own band: nothing else is written above the line.
    strip: {
      height: 44,
      marginHorizontal: -20,
      marginBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    wordPlace: {
      position: 'absolute',
      top: 15,
      left: 0,
      right: 0,
      paddingHorizontal: 20,
    },
    word: {
      color: theme.primaryInk,
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 1.4,
      textTransform: 'uppercase',
    },
    left: {
      alignItems: 'flex-end',
    },
    right: {
      alignItems: 'flex-start',
    },
    up: {
      alignItems: 'center',
    },
    edge: {
      position: 'absolute',
      backgroundColor: theme.primaryInk,
    },
    leftEdge: {
      top: 0,
      bottom: 0,
      left: 0,
      width: EDGE_WIDTH,
    },
    rightEdge: {
      top: 0,
      bottom: 0,
      right: 0,
      width: EDGE_WIDTH,
    },
    upEdge: {
      top: 0,
      left: 0,
      right: 0,
      height: EDGE_WIDTH,
    },
  })

  return looks
}

prepareLooks(describeLooks)
