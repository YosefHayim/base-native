import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type PointerEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks, useVibration } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import {
  type BubbleInsets,
  type BubblePlace,
  type BubblePoint,
  type BubblePose,
  createRestingBubble,
  isBubbleStill,
  isNearTarget,
  isThrownAt,
  keepOverKeyboard,
  type LayerFrame,
  moveBubble,
  movePlaceWithKey,
  pickOtherSide,
  pickSettledPlace,
  readBubbleRoom,
  readFingerSpeed,
  readRestingCorner,
  readStretch,
} from './floating-bubble-rules'
import { FloatingBubbleTarget } from './floating-bubble-target'
import { pickPhoneDirection } from './moving-number'
import { UnreadCount } from './unread-count'
import {
  type DescribeUnread,
  englishUnreadCountWords,
  readUnreadLabel,
} from './unread-count-words'
import { useKeyboardTop } from './use-keyboard-top'
import { useMovingPose } from './use-moving-pose'
import { useRightToLeft } from './use-right-to-left'
import { useSelectionMotion } from './use-selection-motion'
import { useWords } from './use-words'

export type { BubblePlace } from './floating-bubble-rules'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so the page doesn't scroll while the bubble is dragged.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

interface FloatingBubbleWords {
  otherSide: string
  higher: string
  lower: string
  removeBubble: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    floatingBubble: FloatingBubbleWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  otherSide: 'Move to the other side',
  higher: 'Move up',
  lower: 'Move down',
  removeBubble: 'Remove',
}

type BubbleSize = 'sm' | 'md' | 'lg'
type BubbleVariant = 'primary' | 'outline'

interface FloatingBubbleProps {
  // An icon, or a picture that fills the bubble.
  children: ReactNode
  label: string
  onPress?: () => void
  // Without it, the bubble can be moved but not taken away.
  onRemove?: () => void
  value?: BubblePlace
  defaultValue?: BubblePlace
  onValueChange?: (place: BubblePlace) => void
  count?: number | null
  hasDot?: boolean
  // What the bars of the app and of the phone cover.
  insets?: BubbleInsets
  size?: BubbleSize
  variant?: BubbleVariant
  otherSideLabel?: string
  higherLabel?: string
  lowerLabel?: string
  removeLabel?: string
  describeUnread?: DescribeUnread
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
}

interface MeasuredLayer extends LayerFrame {
  // How far down the window it starts, to know where the keyboard cuts it.
  windowTop: number
}

interface PlacedBubbleProps extends FloatingBubbleProps {
  layer: MeasuredLayer
}

interface Finger {
  start: BubblePoint
  startCorner: BubblePoint
  last: BubblePoint
  lastMilliseconds: number
  speed: BubblePoint
}

const FIRST_PLACE: BubblePlace = { side: 'end', height: 0.8 }

export function FloatingBubble(bubble: FloatingBubbleProps) {
  const looks = useLooks(describeLooks)
  const layerNode = useRef<ViewInstance>(null)
  const [layer, setLayer] = useState<MeasuredLayer | null>(null)

  function measureLayer(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout
    const frame = layerNode.current?.getBoundingClientRect()

    setLayer({ width, height, windowTop: frame?.top ?? 0 })
  }

  // Places are measured from the left, so in here left stays left.
  return (
    <View
      dir="ltr"
      onLayout={measureLayer}
      pointerEvents="box-none"
      ref={layerNode}
      style={[looks.layer, pickPhoneDirection('ltr'), bubble.style]}
    >
      {layer != null && <PlacedBubble {...bubble} layer={layer} />}
    </View>
  )
}

function PlacedBubble({
  children,
  label,
  onPress,
  onRemove,
  value,
  defaultValue = FIRST_PLACE,
  onValueChange,
  count = null,
  hasDot = false,
  insets = NO_INSETS,
  size = 'md',
  variant = 'primary',
  otherSideLabel,
  higherLabel,
  lowerLabel,
  removeLabel,
  describeUnread,
  entrance,
  layer,
}: PlacedBubbleProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('floatingBubble', englishWords, {
    otherSide: otherSideLabel,
    higher: higherLabel,
    lower: lowerLabel,
    removeBubble: removeLabel,
  })
  const unreadWords = useWords('unreadCount', englishUnreadCountWords, {
    unread: describeUnread,
  })
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const isLiquid = useSelectionMotion() == 'liquid'
  const keyboardTop = useKeyboardTop()
  const bubbleSide = SIDES[size]

  const [storedPlace, setStoredPlace] = useState(defaultValue)
  const [heldCorner, setHeldCorner] = useState<BubblePoint | null>(null)
  const [isLeaving, setIsLeaving] = useState(false)
  const finger = useRef<Finger | null>(null)
  const wasDragged = useRef(false)

  const place = value ?? storedPlace
  const freeRoom = { layer, bubbleSide, insets }
  const room = readBubbleRoom({ ...freeRoom, keyboardTop: null })
  const roomNow = readBubbleRoom({
    ...freeRoom,
    keyboardTop: readKeyboardInLayer(keyboardTop, layer),
  })
  const restingCorner = keepOverKeyboard(
    readRestingCorner({ place, room, isRightToLeft }),
    roomNow,
  )
  const target = {
    x: (layer.width - bubbleSide) / 2,
    y: roomNow.bottom - TARGET_RISE,
  }
  const canBeRemoved = onRemove != null
  const isOnTarget =
    canBeRemoved && heldCorner != null && isNearTarget(heldCorner, target)

  const goalCorner = pickGoalCorner()
  const pose = useMovingPose<BubblePose>({
    restingPose: createRestingBubble({ ...goalCorner, scale: pickLastScale() }),
    movePose: function moveToGoal({ pose: lastPose, seconds }) {
      return moveBubble({
        pose: lastPose,
        goal: { ...goalCorner, scale: pickScale(lastPose) },
        isHeld: heldCorner != null && isOnTarget == false,
        isLiquid,
        seconds,
      })
    },
    isStill: function isAtGoal(lastPose) {
      return isBubbleStill(lastPose, { ...goalCorner, scale: pickLastScale() })
    },
  })
  const isGone = isLeaving && pose.scale.at < GONE_SCALE

  function pickGoalCorner(): BubblePoint {
    if (isLeaving || isOnTarget) {
      return target
    }

    return heldCorner ?? restingCorner
  }

  function pickLastScale(): number {
    if (isLeaving) {
      return 0
    }

    if (isOnTarget) {
      return ON_TARGET_SCALE
    }

    if (heldCorner != null) {
      return HELD_SCALE
    }

    return 1
  }

  // A thrown bubble arrives first and only then gets small.
  function pickScale({ x, y }: BubblePose): number {
    const wayLeft = Math.hypot(x.at - target.x, y.at - target.y)

    if (isLeaving && wayLeft > ARRIVED_DISTANCE) {
      return ON_TARGET_SCALE
    }

    return pickLastScale()
  }

  const tellRemoved = useEffectEvent(function tellRemoved() {
    onRemove?.()
    // Still here when the app keeps it. Then it comes back to its side.
    setIsLeaving(false)
  })

  useEffect(
    function removeWhenGone() {
      if (isGone == false) {
        return
      }

      const nextFrame = requestAnimationFrame(function tellOnce() {
        tellRemoved()
      })

      return function stopTelling() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [isGone],
  )

  const feelTarget = useEffectEvent(function feelTarget() {
    vibrate('tick')
  })

  useEffect(
    function feelWhenOnTarget() {
      if (isOnTarget) {
        feelTarget()
      }
    },
    [isOnTarget],
  )

  function changePlace(nextPlace: BubblePlace) {
    if (value == null) {
      setStoredPlace(nextPlace)
    }

    onValueChange?.(nextPlace)
  }

  function rememberTouch({ nativeEvent }: GestureResponderEvent) {
    const { pageX, pageY, timestamp } = nativeEvent
    const start = { x: pageX, y: pageY }

    wasDragged.current = false
    finger.current = {
      start,
      startCorner: { x: pose.x.at, y: pose.y.at },
      last: start,
      lastMilliseconds: timestamp,
      speed: { x: 0, y: 0 },
    }

    return false
  }

  function isDragged({ nativeEvent }: GestureResponderEvent) {
    if (finger.current == null || isLeaving) {
      return false
    }

    const { start } = finger.current
    const distance = Math.hypot(
      nativeEvent.pageX - start.x,
      nativeEvent.pageY - start.y,
    )

    return distance >= DRAG_SLOP
  }

  function followFinger({ nativeEvent }: GestureResponderEvent) {
    const touch = finger.current

    if (touch == null) {
      return
    }

    const { pageX, pageY, timestamp } = nativeEvent

    touch.speed = readFingerSpeed({
      speed: touch.speed,
      moved: { x: pageX - touch.last.x, y: pageY - touch.last.y },
      seconds: (timestamp - touch.lastMilliseconds) / 1000,
    })
    touch.last = { x: pageX, y: pageY }
    touch.lastMilliseconds = timestamp

    setHeldCorner(readHeldCorner(touch))
  }

  function letGo({ nativeEvent }: GestureResponderEvent) {
    const touch = finger.current

    wasDragged.current = true
    setHeldCorner(null)

    if (touch == null) {
      return
    }

    // Not from the last render: a quick flick can end before it.
    const corner = readHeldCorner(touch)
    let { speed } = touch

    // The finger stood still before it let go.
    if (nativeEvent.timestamp - touch.lastMilliseconds > STILL_MILLISECONDS) {
      speed = { x: 0, y: 0 }
    }

    const isAtTarget =
      isNearTarget(corner, target) || isThrownAt({ corner, speed, target })

    if (canBeRemoved && isAtTarget) {
      remove()
      return
    }

    changePlace(pickSettledPlace({ corner, speed, room, isRightToLeft }))
  }

  function comeBack() {
    setHeldCorner(null)
  }

  function remove() {
    vibrate('success')
    setIsLeaving(true)
  }

  // A browser also sends a click once a drag ends.
  function press() {
    if (wasDragged.current) {
      wasDragged.current = false
      return
    }

    onPress?.()
  }

  function followKeys(event: KeyDownEvent) {
    const { key } = event.nativeEvent
    const nextPlace = movePlaceWithKey({ place, isRightToLeft }, key)

    if (canBeRemoved && (key == 'Delete' || key == 'Backspace')) {
      event.preventDefault()
      remove()
      return
    }

    if (nextPlace != place) {
      event.preventDefault()
      changePlace(nextPlace)
    }
  }

  function runAction({ nativeEvent }: AccessibilityActionEvent) {
    switch (nativeEvent.actionName) {
      case 'otherSide':
        changePlace({ ...place, side: pickOtherSide(place.side) })
        break

      case 'higher':
        changePlace(movePlaceWithKey({ place, isRightToLeft }, 'ArrowUp'))
        break

      case 'lower':
        changePlace(movePlaceWithKey({ place, isRightToLeft }, 'ArrowDown'))
        break

      case 'removeBubble':
        remove()
        break
    }
  }

  const actions = [
    { name: 'otherSide', label: words.otherSide },
    { name: 'higher', label: words.higher },
    { name: 'lower', label: words.lower },
  ]

  if (canBeRemoved) {
    actions.push({ name: 'removeBubble', label: words.removeBubble })
  }

  const spokenLabel =
    readUnreadLabel({
      label,
      count,
      hasDot,
      describeUnread: unreadWords.unread,
    }) ?? label
  const stretch = readStretch(pose, isLiquid)
  const turn = `${stretch.degrees}deg`
  const turnBack = `${-stretch.degrees}deg`
  const circle = {
    width: bubbleSide,
    height: bubbleSide,
    borderRadius: bubbleSide / 2,
  }

  return (
    <>
      {canBeRemoved && (
        <FloatingBubbleTarget
          bubbleSide={bubbleSide}
          corner={target}
          isHit={isOnTarget || isLeaving}
          isShown={heldCorner != null || isLeaving}
        />
      )}

      <View
        onMoveShouldSetResponderCapture={isDragged}
        onResponderMove={followFinger}
        onResponderRelease={letGo}
        onResponderTerminate={comeBack}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponderCapture={rememberTouch}
        style={[
          looks.bubble,
          {
            transform: [
              { translateX: pose.x.at },
              { translateY: pose.y.at },
              { scale: Math.max(pose.scale.at, 0) },
            ],
          },
        ]}
      >
        <Entrance preset={entrance}>
          <View
            style={[
              circle,
              looks.body,
              {
                transform: [
                  { rotate: turn },
                  { scaleX: stretch.along },
                  { scaleY: stretch.across },
                  { rotate: turnBack },
                ],
              },
            ]}
          >
            <Pressable
              accessibilityActions={actions}
              accessibilityLabel={spokenLabel}
              accessibilityRole="button"
              onAccessibilityAction={runAction}
              onKeyDown={followKeys}
              onPointerDown={keepFastMouse}
              onPress={press}
              style={[circle, looks.face, pickFaceLook(variant, looks)]}
            >
              {children}
            </Pressable>
          </View>

          <UnreadCount
            count={count}
            dotStyle={looks.dot}
            hasDot={hasDot}
            style={looks.count}
          />
        </Entrance>
      </View>
    </>
  )
}

// A fast mouse is off the bubble before the browser tells of the first move. A
// finger always stays with what it touched.
function keepFastMouse({ currentTarget, nativeEvent }: PointerEvent) {
  if (Platform.OS == 'web' && isBrowserElement(currentTarget)) {
    currentTarget.setPointerCapture(nativeEvent.pointerId)
  }
}

interface BrowserElement {
  setPointerCapture: (pointerId: number) => void
}

function isBrowserElement(node: unknown): node is BrowserElement {
  return typeof node == 'object' && node != null && 'setPointerCapture' in node
}

function readHeldCorner({ start, startCorner, last }: Finger): BubblePoint {
  return {
    x: startCorner.x + last.x - start.x,
    y: startCorner.y + last.y - start.y,
  }
}

function readKeyboardInLayer(
  keyboardTop: number | null,
  { windowTop }: MeasuredLayer,
): number | null {
  if (keyboardTop == null) {
    return null
  }

  return keyboardTop - windowTop
}

function keepTouch() {
  return false
}

const NO_INSETS: BubbleInsets = {}
const SIDES = { sm: 44, md: 56, lg: 64 }
const TARGET_RISE = 8
const DRAG_SLOP = 6
const STILL_MILLISECONDS = 80
const HELD_SCALE = 1.06
const ON_TARGET_SCALE = 0.86
const GONE_SCALE = 0.04
const ARRIVED_DISTANCE = 26

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    layer: {
      ...StyleSheet.absoluteFill,
    },
    bubble: {
      position: 'absolute',
      left: 0,
      top: 0,
      touchAction: 'none',
    },
    body: {
      boxShadow: design.panelShadow,
    },
    face: {
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    primaryFace: {
      backgroundColor: design.primary,
    },
    outlineFace: {
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    count: {
      position: 'absolute',
      top: -3,
      right: -3,
    },
    dot: {
      top: 2,
      right: 2,
      width: 12,
      height: 12,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: design.background,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickFaceLook(variant: BubbleVariant, looks: Looks) {
  if (variant == 'outline') {
    return looks.outlineFace
  }

  return looks.primaryFace
}

prepareLooks(describeLooks)
