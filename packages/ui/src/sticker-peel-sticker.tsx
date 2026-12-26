import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  type AccessibilityActionInfo,
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native'

import { isScreenReaderClick } from './confirm-slider'
import { StickerFigure } from './sticker-peel-figure'
import {
  isPulledFree,
  leanWhileCarried,
  measureLength,
  type Point,
  readLifted,
  turnPoint,
} from './sticker-peel-rules'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that swipes up or down over a sticker scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

export interface StickerDrop {
  pull: Point
  angle: number
}

export interface StickerArrival {
  id: string
  // Where it comes from, seen from its new place.
  from: Point
  takesFocus: boolean
}

interface LooseStickerProps {
  children: ReactNode
  outline: string
  size: number
  spokenLabel: string
  hint?: string
  actions: AccessibilityActionInfo[]
  // The turn it lies in, and the turn it takes in the hand.
  angle: number
  carriedAngle: number
  arrival?: StickerArrival | undefined
  cornerUp?: boolean
  locked: boolean
  onGrab: () => void
  onCarry: (pull: Point) => void
  // Answers how far it still lies from its new place, or nothing to send it home.
  onDrop: (drop: StickerDrop) => Point | undefined
  onPress: () => void
  onScreenReaderPress: () => void
  onAction: (event: AccessibilityActionEvent) => void
  onKeyDown: (event: KeyDownEvent) => void
}

interface StoppableEvent {
  cancelable: boolean
  preventDefault: () => void
}

interface PageElement {
  addEventListener: (
    name: string,
    listener: (event: StoppableEvent) => void,
    options: { passive: boolean },
  ) => void
  removeEventListener: (
    name: string,
    listener: (event: StoppableEvent) => void,
  ) => void
}

interface Pose {
  pull: Point
  raised: number
  lifted: number
  milliseconds: number
}

export function LooseSticker({
  children,
  outline,
  size,
  spokenLabel,
  hint,
  actions,
  angle,
  carriedAngle,
  arrival,
  cornerUp = false,
  locked,
  onGrab,
  onCarry,
  onDrop,
  onPress,
  onScreenReaderPress,
  onAction,
  onKeyDown,
}: LooseStickerProps) {
  const isMotionReduced = useReducedMotion()
  const view = useRef<ComponentRef<typeof View>>(null)
  const [firstPose] = useState(function readFirstPose() {
    return pickFirstPose(arrival, pickRestingLift(cornerUp))
  })

  const pullX = useMovingNumber(firstPose.pull.x)
  const pullY = useMovingNumber(firstPose.pull.y)
  const raised = useMovingNumber(firstPose.raised)
  const lifted = useMovingNumber(firstPose.lifted)

  const [direction, setDirection] = useState(CORNER_DIRECTION)
  const [isTouched, setIsTouched] = useState(false)
  const grab = useRef(NO_GRAB)
  const gripTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const restingLift = pickRestingLift(cornerUp)
  const pull = { x: pullX.shown, y: pullY.shown }
  const handAngle = leanWhileCarried(carriedAngle, pull.x)
  const shownAngle = angle + (handAngle - angle) * raised.shown

  // Runs once, when the sticker appears in its new place.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(
    function arrive() {
      if (arrival?.takesFocus) {
        view.current?.focus()
      }

      moveTo({
        ...LYING,
        lifted: restingLift,
        milliseconds: LANDING_MILLISECONDS,
      })
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  // moveTo is new on every picture and must not restart the movement.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(
    function liftCornerUnderPointer() {
      if (grab.current.isHeld || raised.value.current > 0) {
        return
      }

      let nextLift = restingLift

      if (isTouched && locked == false) {
        nextLift = TOUCHED_LIFT
      }

      moveTo({ ...LYING, lifted: nextLift, milliseconds: CORNER_MILLISECONDS })
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isTouched, locked, restingLift],
  )

  function moveTo({ pull: nextPull, milliseconds, ...pose }: Pose) {
    const timing = {
      duration: pickMotionMilliseconds(isMotionReduced, milliseconds),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }

    const movement = Animated.parallel([
      Animated.timing(pullX.moving, { ...timing, toValue: nextPull.x }),
      Animated.timing(pullY.moving, { ...timing, toValue: nextPull.y }),
      Animated.timing(raised.moving, { ...timing, toValue: pose.raised }),
      Animated.timing(lifted.moving, { ...timing, toValue: pose.lifted }),
    ])

    movement.start()
  }

  // A browser asks only who listened before the finger landed, so this listens
  // all the time. The page stands still once the finger has the sticker.
  useEffect(function keepPageStill() {
    const sticker: unknown = view.current

    if (isPageElement(sticker) == false) {
      return
    }

    const element = sticker

    function stopScrolling(event: StoppableEvent) {
      const { isHeld, isGripped } = grab.current

      if (isHeld && isGripped && event.cancelable) {
        event.preventDefault()
      }
    }

    element.addEventListener('touchmove', stopScrolling, { passive: false })

    return function letPageScroll() {
      element.removeEventListener('touchmove', stopScrolling)
    }
  }, [])

  useEffect(function stopWaitingWhenGone() {
    return function stopWaiting() {
      clearTimeout(gripTimer.current)
    }
  }, [])

  function canTake() {
    return locked == false
  }

  function grip() {
    grab.current.isGripped = true
  }

  // Until the finger has rested or moved sideways, it may belong to the page.
  function mayScrollInstead() {
    return grab.current.isGripped == false
  }

  function takeHold(event: GestureResponderEvent) {
    const { identifier, pageX, pageY } = event.nativeEvent
    const isCaughtInFlight = raised.value.current > 0.5
    let startPull = { x: 0, y: 0 }

    if (isCaughtInFlight) {
      startPull = { x: pullX.value.current, y: pullY.value.current }
    }

    grab.current = {
      identifier,
      isHeld: true,
      isGripped: isCaughtInFlight || isMouse(event.nativeEvent),
      isFree: isCaughtInFlight,
      hasMoved: false,
      start: { x: pageX - startPull.x, y: pageY - startPull.y },
      pull: startPull,
    }

    clearTimeout(gripTimer.current)
    gripTimer.current = setTimeout(grip, GRIP_MILLISECONDS)

    onGrab()
  }

  function follow(event: GestureResponderEvent) {
    const { identifier, pageX, pageY } = event.nativeEvent
    const held = grab.current

    // A second finger doesn't move it.
    if (identifier != held.identifier || held.isHeld == false) {
      return
    }

    const nextPull = { x: pageX - held.start.x, y: pageY - held.start.y }

    held.pull = nextPull

    if (measureLength(nextPull) > PRESS_DISTANCE) {
      held.hasMoved = true
    }

    // The page scrolls only up and down.
    if (held.hasMoved && Math.abs(nextPull.x) > Math.abs(nextPull.y)) {
      held.isGripped = true
    }

    if (held.isGripped == false) {
      return
    }

    if (held.isFree) {
      pullX.moving.setValue(nextPull.x)
      pullY.moving.setValue(nextPull.y)
      onCarry(nextPull)
      return
    }

    peel(nextPull)
  }

  function peel(nextPull: Point) {
    const held = grab.current
    const length = measureLength(nextPull)

    if (held.hasMoved == false) {
      return
    }

    if (isPulledFree(nextPull, size)) {
      held.isFree = true
      comeOff(nextPull)
      return
    }

    const pageDirection = {
      x: nextPull.x / Math.max(length, 1),
      y: nextPull.y / Math.max(length, 1),
    }

    lifted.moving.stopAnimation()
    setDirection(turnPoint(pageDirection, -angle))
    lifted.moving.setValue(readLifted(nextPull, size))
  }

  // The glue lets go: the sticker springs to the finger and falls open again.
  function comeOff(nextPull: Point) {
    pullX.moving.setValue(nextPull.x)
    pullY.moving.setValue(nextPull.y)

    const timing = {
      duration: pickMotionMilliseconds(isMotionReduced, FREEING_MILLISECONDS),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }

    const freeing = Animated.parallel([
      Animated.timing(raised.moving, { ...timing, toValue: 1 }),
      Animated.timing(lifted.moving, { ...timing, toValue: CARRIED_LIFT }),
    ])

    freeing.start()
    onCarry(nextPull)
  }

  function letGo() {
    const held = grab.current

    if (held.isHeld == false) {
      return
    }

    held.isHeld = false

    if (held.isFree == false) {
      goHome()

      if (held.hasMoved == false) {
        onPress()
      }

      return
    }

    const dropAngle = leanWhileCarried(carriedAngle, held.pull.x)
    const restOfTheWay = onDrop({ pull: held.pull, angle: dropAngle })

    if (restOfTheWay != null) {
      pullX.moving.setValue(restOfTheWay.x)
      pullY.moving.setValue(restOfTheWay.y)
    }

    goHome()
  }

  function giveBack() {
    grab.current.isHeld = false
    goHome()
  }

  function goHome() {
    moveTo({
      ...LYING,
      lifted: restingLift,
      milliseconds: LANDING_MILLISECONDS,
    })
  }

  function handleClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      onScreenReaderPress()
    }
  }

  function noticeTouch() {
    setIsTouched(true)
  }

  function forgetTouch() {
    setIsTouched(false)
  }

  const webEvents = {
    onClick: handleClick,
    onPointerEnter: noticeTouch,
    onPointerLeave: forgetTouch,
  }

  return (
    <View
      accessibilityActions={actions}
      accessibilityHint={hint}
      accessibilityLabel={spokenLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled: locked }}
      accessible={true}
      dir="ltr"
      onAccessibilityAction={onAction}
      onBlur={forgetTouch}
      onFocus={noticeTouch}
      onKeyDown={onKeyDown}
      onResponderGrant={takeHold}
      onResponderMove={follow}
      onResponderRelease={letGo}
      onResponderTerminate={giveBack}
      onResponderTerminationRequest={mayScrollInstead}
      onStartShouldSetResponder={canTake}
      ref={view}
      style={[
        locked == false && looks.grabbable,
        {
          width: size,
          height: size,
          borderRadius: size * 0.22,
          transform: [
            { translateX: pull.x * raised.shown },
            { translateY: pull.y * raised.shown },
            { rotate: `${shownAngle}deg` },
            { scale: 1 + raised.shown * CARRIED_GROWTH },
          ],
        },
      ]}
      tabIndex={0}
      {...(Platform.OS == 'web' && webEvents)}
    >
      <View pointerEvents="none">
        <StickerFigure
          direction={direction}
          height={raised.shown}
          lifted={lifted.shown}
          outline={outline}
          size={size}
        >
          {children}
        </StickerFigure>
      </View>
    </View>
  )
}

// The fold is drawn anew at every step, so its number has to reach React too.
function useMovingNumber(start: number) {
  const [moving] = useState(function createMovingNumber() {
    return new Animated.Value(start)
  })
  const [shown, setShown] = useState(start)
  const value = useRef(start)

  useEffect(
    function followMovement() {
      const listener = moving.addListener(function showNext({ value: next }) {
        value.current = next
        setShown(next)
      })

      return function stopFollowing() {
        moving.removeListener(listener)
      }
    },
    [moving],
  )

  return { moving, shown, value }
}

const LYING = { pull: { x: 0, y: 0 }, raised: 0 }

const NO_GRAB = {
  identifier: 0,
  isHeld: false,
  // The finger has the sticker for sure, and the page can't scroll any more.
  isGripped: false,
  isFree: false,
  hasMoved: false,
  start: { x: 0, y: 0 },
  pull: { x: 0, y: 0 },
}

const CORNER_DIRECTION: Point = { x: -0.8, y: -0.6 }
const PRESS_DISTANCE = 5
// A finger that rests this long on a sticker wants the sticker, not the page.
const GRIP_MILLISECONDS = 160
const RESTING_CORNER_LIFT = 0.13
const TOUCHED_LIFT = 0.2
const CARRIED_LIFT = 0.09
const CARRIED_GROWTH = 0.08
const LANDING_MILLISECONDS = 340
const FREEING_MILLISECONDS = 190
const CORNER_MILLISECONDS = 200

function pickRestingLift(cornerUp: boolean): number {
  if (cornerUp) {
    return RESTING_CORNER_LIFT
  }

  return 0
}

function pickFirstPose(
  arrival: StickerArrival | undefined,
  restingLift: number,
) {
  if (arrival == null) {
    return { ...LYING, lifted: restingLift }
  }

  return { pull: arrival.from, raised: 1, lifted: CARRIED_LIFT }
}

// Only a browser's touches tell what made them. A mouse has a wheel to scroll
// with, so its drag always means the sticker.
function isMouse(touch: object): boolean {
  return 'type' in touch && touch.type == 'mousedown'
}

function isPageElement(node: unknown): node is PageElement {
  return (
    Platform.OS == 'web' &&
    typeof node == 'object' &&
    node != null &&
    'addEventListener' in node
  )
}

const looks = StyleSheet.create({
  grabbable: {
    cursor: 'pointer',
    userSelect: 'none',
    touchAction: 'pan-y',
  },
})
