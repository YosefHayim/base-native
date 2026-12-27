import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type HostInstance,
  type LayoutChangeEvent,
  Pressable,
  type PressableInstance,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export type HoverCardAlign = 'center' | 'start' | 'end'

export type HoverCardSide = 'top' | 'right' | 'bottom' | 'left'

type PendingMove = 'open' | 'close'

interface WindowFrame {
  height: number
  width: number
  x: number
  y: number
}

interface MeasuredWindow {
  height: number
  width: number
  x: number
  y: number
}

interface CardShift {
  left: number
  top: number
}

interface CardAnchor {
  align: HoverCardAlign
  cardHeight: number
  cardWidth: number
  rootFrame: WindowFrame
  sideOffset: number
  triggerFrame: WindowFrame
}

interface PlacementReadiness {
  align: HoverCardAlign
  cardHeight: number | null
  rootFrame: WindowFrame | null
  side: HoverCardSide
  triggerFrame: WindowFrame | null
}

interface PlacedFrames {
  rootFrame: WindowFrame
  triggerFrame: WindowFrame
}

interface ShiftRequest {
  align: HoverCardAlign
  cardHeight: number | null
  side: HoverCardSide
  sideOffset: number
}

interface HoverCardShared {
  closeDelay: number
  isOpen: boolean
  openDelay: number
  measureFrames: () => void
  rootFrame: WindowFrame | null
  scheduleClose: () => void
  scheduleOpen: () => void
  triggerFrame: WindowFrame | null
}

interface HoverCardProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  openDelay?: number
  closeDelay?: number
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface HoverCardTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface HoverCardOpenCardProps {
  children: ReactNode
  onLayout: (layoutEvent: LayoutChangeEvent) => void
  onPointerEnter: () => void
  onPointerLeave: () => void
  style: StyleProp<ViewStyle>
}

interface HoverCardContentProps {
  children: ReactNode
  align?: HoverCardAlign
  side?: HoverCardSide
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

export function HoverCard({
  open,
  defaultOpen = false,
  onOpenChange,
  openDelay = openDelayMilliseconds,
  closeDelay = closeDelayMilliseconds,
  children,
  style,
  entrance = 'rise',
}: HoverCardProps) {
  const looks = useLooks(describeLooks)
  const [storedOpen, setStoredOpen] = useState(defaultOpen)
  const [triggerFrame, setTriggerFrame] = useState<WindowFrame | null>(null)
  const [rootFrame, setRootFrame] = useState<WindowFrame | null>(null)
  const isOpen = readOpenFlag(open, storedOpen)
  const triggerRef = useRef<PressableInstance | null>(null)
  const rootRef = useRef<ViewInstance | null>(null)
  const pendingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingMoveRef = useRef<PendingMove | null>(null)
  const isOpenRef = useRef(isOpen)
  const openRef = useRef(open)
  const onOpenChangeRef = useRef(onOpenChange)

  function applyOpen(nextOpen: boolean) {
    const passedOpen = openRef.current
    const isUncontrolled = passedOpen == null

    if (isUncontrolled) {
      setStoredOpen(nextOpen)
    }

    const changeOpen = onOpenChangeRef.current
    const isMissingChange = changeOpen == null

    if (isMissingChange) {
      return
    }

    changeOpen(nextOpen)
  }

  const applyOpenRef = useRef(applyOpen)

  useEffect(function rememberOpenHandlers() {
    isOpenRef.current = isOpen
    openRef.current = open
    onOpenChangeRef.current = onOpenChange
    applyOpenRef.current = applyOpen
  })

  function clearPendingTimer() {
    const pendingTimer = pendingTimerRef.current
    const isTimerClear = pendingTimer == null

    if (isTimerClear) {
      return
    }

    clearTimeout(pendingTimer)
    pendingTimerRef.current = null
    pendingMoveRef.current = null
  }

  function rememberTriggerFrame(frame: WindowFrame) {
    function keepTriggerFrame(previous: WindowFrame | null) {
      return keepWindowFrame(previous, frame)
    }

    setTriggerFrame(keepTriggerFrame)
  }

  function rememberRootFrame(frame: WindowFrame) {
    function keepRootFrame(previous: WindowFrame | null) {
      return keepWindowFrame(previous, frame)
    }

    setRootFrame(keepRootFrame)
  }

  function measureFrames() {
    measureNode(triggerRef.current, rememberTriggerFrame)
    measureNode(rootRef.current, rememberRootFrame)
  }

  function scheduleMove(nextMove: PendingMove) {
    const isSameMove = pendingMoveRef.current == nextMove

    if (isSameMove) {
      return
    }

    clearPendingTimer()

    const isOpening = nextMove == 'open'
    const delayMilliseconds = isOpening ? openDelay : closeDelay

    function finishMove() {
      pendingTimerRef.current = null
      pendingMoveRef.current = null
      measureFrames()

      const isAlreadyThere = isOpenRef.current == isOpening

      if (isAlreadyThere) {
        return
      }

      applyOpenRef.current(isOpening)
    }

    pendingTimerRef.current = setTimeout(finishMove, delayMilliseconds)
    pendingMoveRef.current = nextMove
  }

  function scheduleOpen() {
    scheduleMove('open')
  }

  function scheduleClose() {
    scheduleMove('close')
  }

  useEffect(function cancelTimerOnUnmount() {
    return function dropPendingTimer() {
      const pendingTimer = pendingTimerRef.current
      const isTimerClear = pendingTimer == null

      if (isTimerClear) {
        return
      }

      clearTimeout(pendingTimer)
      pendingTimerRef.current = null
      pendingMoveRef.current = null
    }
  }, [])

  function handleRootLayoutEvent() {
    measureFrames()
  }

  const hoverCardShared: HoverCardShared = {
    closeDelay,
    isOpen,
    measureFrames,
    openDelay,
    rootFrame,
    scheduleClose,
    scheduleOpen,
    triggerFrame,
  }

  const rootStyle = [looks.root, style]

  return (
    <Entrance preset={entrance} style={rootStyle}>
      <sharedHoverCard.Provider value={hoverCardShared}>
        <sharedHoverCardTrigger.Provider value={triggerRef}>
          <View
            // Android drops a layout-only box, so measureInWindow can miss it.
            collapsable={false}
            onLayout={handleRootLayoutEvent}
            ref={rootRef}
            style={looks.root}
          >
            {children}
          </View>
        </sharedHoverCardTrigger.Provider>
      </sharedHoverCard.Provider>
    </Entrance>
  )
}

export function HoverCardTrigger({
  children,
  label,
  style,
}: HoverCardTriggerProps) {
  const looks = useLooks(describeLooks)
  const hoverCardShared = useHoverCardShared()
  const triggerRef = useHoverCardTrigger()

  function handleHoverInEvent() {
    hoverCardShared.scheduleOpen()
  }

  function handleHoverOutEvent() {
    hoverCardShared.scheduleClose()
  }

  function handlePressInEvent() {
    hoverCardShared.scheduleOpen()
  }

  function handlePressOutEvent() {
    hoverCardShared.scheduleClose()
  }

  function handleTriggerLayoutEvent() {
    hoverCardShared.measureFrames()
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ expanded: hoverCardShared.isOpen }}
      // Android drops a layout-only box, so measureInWindow can miss it.
      collapsable={false}
      onHoverIn={handleHoverInEvent}
      onHoverOut={handleHoverOutEvent}
      onLayout={handleTriggerLayoutEvent}
      onPressIn={handlePressInEvent}
      onPressOut={handlePressOutEvent}
      ref={triggerRef}
      style={[looks.trigger, style]}
    >
      {children}
    </Pressable>
  )
}

function HoverCardOpenCard({
  children,
  onLayout,
  onPointerEnter,
  onPointerLeave,
  style,
}: HoverCardOpenCardProps) {
  const isMotionReduced = useReducedMotion()
  const [opacity] = useState(createHiddenOpacity)
  const [slide] = useState(createEntranceSlide)

  useEffect(
    function fadeCardIn() {
      playEntrance(opacity, slide, isMotionReduced)
    },
    [isMotionReduced, opacity, slide],
  )

  const entranceLook = { opacity, transform: [{ translateY: slide }] }

  return (
    <Animated.View
      onLayout={onLayout}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      style={[style, entranceLook]}
    >
      {children}
    </Animated.View>
  )
}

export function HoverCardContent({
  children,
  align = 'center',
  side = 'bottom',
  sideOffset = sideOffsetGap,
  style,
}: HoverCardContentProps) {
  const looks = useLooks(describeLooks)
  const hoverCardShared = useHoverCardShared()
  const [cardHeight, setCardHeight] = useState<number | null>(null)

  function handleCardLayoutEvent(layoutEvent: LayoutChangeEvent) {
    const nextHeight = Math.round(layoutEvent.nativeEvent.layout.height)
    const isSameHeight = nextHeight == cardHeight

    if (isSameHeight) {
      return
    }

    setCardHeight(nextHeight)
  }

  function handlePointerEnterEvent() {
    hoverCardShared.scheduleOpen()
  }

  function handlePointerLeaveEvent() {
    hoverCardShared.scheduleClose()
  }

  const isClosed = hoverCardShared.isOpen == false

  if (isClosed) {
    return null
  }

  const placedFrames = readPlacedFrames({
    align,
    cardHeight,
    rootFrame: hoverCardShared.rootFrame,
    side,
    triggerFrame: hoverCardShared.triggerFrame,
  })
  const placedLook = readShiftLook(placedFrames, {
    align,
    cardHeight,
    side,
    sideOffset,
  })
  const cardLook = pickCardLook(placedLook, style, looks)

  return (
    <HoverCardOpenCard
      onLayout={handleCardLayoutEvent}
      onPointerEnter={handlePointerEnterEvent}
      onPointerLeave={handlePointerLeaveEvent}
      style={cardLook}
    >
      {children}
    </HoverCardOpenCard>
  )
}

const CARD_WIDTH = 256

const cardBorderWidth = 1
const cardLayer = 50

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    // The shift is from this box. Web needs a positioned parent for that.
    root: {
      alignItems: 'flex-start',
      alignSelf: 'flex-start',
      overflow: 'visible',
      position: 'relative',
      zIndex: cardLayer,
    },
    trigger: {
      alignSelf: 'flex-start',
    },
    card: {
      width: CARD_WIDTH,
      padding: theme.dialogGap,
      borderWidth: cardBorderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusPanel,
      backgroundColor: theme.background,
      boxShadow: theme.panelShadow,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function createHiddenOpacity() {
  return new Animated.Value(0)
}

function createEntranceSlide() {
  const entranceSlideDistance = 8

  return new Animated.Value(entranceSlideDistance)
}

function playEntrance(
  opacity: Animated.Value,
  slide: Animated.Value,
  isMotionReduced: boolean,
) {
  const fade = Animated.timing(opacity, {
    toValue: 1,
    duration: ENTRANCE_MILLISECONDS,
    useNativeDriver: true,
  })

  const rise = Animated.timing(slide, {
    toValue: 0,
    duration: pickMotionMilliseconds(isMotionReduced, ENTRANCE_MILLISECONDS),
    useNativeDriver: true,
  })

  Animated.parallel([fade, rise]).start()
}

function readOpenFlag(passedOpen: boolean | undefined, storedOpen: boolean) {
  const isControlled = passedOpen != null

  if (isControlled) {
    return passedOpen
  }

  return storedOpen
}

function isSameWindowFrame(previous: WindowFrame | null, frame: WindowFrame) {
  const isMissingPrevious = previous == null

  if (isMissingPrevious) {
    return false
  }

  const isSameX = previous.x == frame.x

  if (isSameX == false) {
    return false
  }

  const isSameY = previous.y == frame.y

  if (isSameY == false) {
    return false
  }

  const isSameWidth = previous.width == frame.width

  if (isSameWidth == false) {
    return false
  }

  const isSameHeight = previous.height == frame.height

  if (isSameHeight == false) {
    return false
  }

  return true
}

function keepWindowFrame(previous: WindowFrame | null, frame: WindowFrame) {
  const isSameFrame = isSameWindowFrame(previous, frame)

  if (isSameFrame) {
    return previous
  }

  return frame
}

// Subpixel noise would schedule another layout.
function readMeasuredFrame(measured: MeasuredWindow): WindowFrame | null {
  const isEmptyWidth = measured.width == EMPTY_LENGTH

  if (isEmptyWidth) {
    return null
  }

  const isEmptyHeight = measured.height == EMPTY_LENGTH

  if (isEmptyHeight) {
    return null
  }

  return {
    height: Math.round(measured.height),
    width: Math.round(measured.width),
    x: Math.round(measured.x),
    y: Math.round(measured.y),
  }
}

function measureNode(
  node: HostInstance | null,
  rememberFrame: (frame: WindowFrame) => void,
) {
  const isMissingNode = node == null

  if (isMissingNode) {
    return
  }

  // measureInWindow reports the rectangle as x, y, width, and height.
  function rememberMeasure(
    x: number,
    y: number,
    width: number,
    height: number,
  ) {
    const frame = readMeasuredFrame({ height, width, x, y })
    const isMissingFrame = frame == null

    if (isMissingFrame) {
      return
    }

    rememberFrame(frame)
  }

  node.measureInWindow(rememberMeasure)
}

function placeHorizontal(anchor: CardAnchor): number {
  const triggerLeft = anchor.triggerFrame.x - anchor.rootFrame.x

  switch (anchor.align) {
    case 'center': {
      const extraWidth = anchor.triggerFrame.width - anchor.cardWidth
      const centered = extraWidth / CENTER_SPLIT

      return triggerLeft + centered
    }

    case 'start':
      return triggerLeft

    case 'end':
      return triggerLeft + anchor.triggerFrame.width - anchor.cardWidth
  }
}

function placeVertical(anchor: CardAnchor): number {
  const triggerTop = anchor.triggerFrame.y - anchor.rootFrame.y

  switch (anchor.align) {
    case 'center':
      return (
        triggerTop +
        (anchor.triggerFrame.height - anchor.cardHeight) / CENTER_SPLIT
      )

    case 'start':
      return triggerTop

    case 'end':
      return triggerTop + anchor.triggerFrame.height - anchor.cardHeight
  }
}

function placeCardBesideTrigger(
  anchor: CardAnchor,
  side: HoverCardSide,
): CardShift {
  const triggerLeft = anchor.triggerFrame.x - anchor.rootFrame.x
  const triggerTop = anchor.triggerFrame.y - anchor.rootFrame.y
  const horizontal = placeHorizontal(anchor)
  const vertical = placeVertical(anchor)

  switch (side) {
    case 'top':
      return {
        left: horizontal,
        top: triggerTop - anchor.cardHeight - anchor.sideOffset,
      }

    case 'right':
      return {
        left: triggerLeft + anchor.triggerFrame.width + anchor.sideOffset,
        top: vertical,
      }

    case 'bottom':
      return {
        left: horizontal,
        top: triggerTop + anchor.triggerFrame.height + anchor.sideOffset,
      }

    case 'left':
      return {
        left: triggerLeft - anchor.cardWidth - anchor.sideOffset,
        top: vertical,
      }
  }
}

function alignNeedsLength(align: HoverCardAlign): boolean {
  switch (align) {
    case 'center':
      return true

    case 'start':
      return false

    case 'end':
      return true
  }
}

function sideNeedsCardHeight(
  side: HoverCardSide,
  align: HoverCardAlign,
): boolean {
  switch (side) {
    case 'top':
      return true

    case 'right':
      return alignNeedsLength(align)

    case 'bottom':
      return false

    case 'left':
      return alignNeedsLength(align)
  }
}

function readPlacedFrames(readiness: PlacementReadiness): PlacedFrames | null {
  const triggerFrame = readiness.triggerFrame
  const isTriggerUnmeasured = triggerFrame == null

  if (isTriggerUnmeasured) {
    return null
  }

  const rootFrame = readiness.rootFrame
  const isRootUnmeasured = rootFrame == null

  if (isRootUnmeasured) {
    return null
  }

  const isHeightNeeded = sideNeedsCardHeight(readiness.side, readiness.align)

  if (isHeightNeeded == false) {
    return { rootFrame, triggerFrame }
  }

  const isCardUnmeasured = readiness.cardHeight == null

  if (isCardUnmeasured) {
    return null
  }

  return { rootFrame, triggerFrame }
}

function readCardHeight(cardHeight: number | null) {
  const isMissingHeight = cardHeight == null

  if (isMissingHeight) {
    return EMPTY_LENGTH
  }

  return cardHeight
}

function readShiftLook(
  placedFrames: PlacedFrames | null,
  request: ShiftRequest,
) {
  const isInFlow = placedFrames == null

  if (isInFlow) {
    return null
  }

  const anchor: CardAnchor = {
    align: request.align,
    cardHeight: readCardHeight(request.cardHeight),
    cardWidth: CARD_WIDTH,
    rootFrame: placedFrames.rootFrame,
    sideOffset: request.sideOffset,
    triggerFrame: placedFrames.triggerFrame,
  }

  const shift = placeCardBesideTrigger(anchor, request.side)

  const placed = StyleSheet.create({
    plate: {
      left: shift.left,
      position: 'absolute',
      top: shift.top,
    },
  })

  return placed.plate
}

function useHoverCardShared(): HoverCardShared {
  const hoverCardShared = useContext(sharedHoverCard)
  const isMissingShared = hoverCardShared == null

  if (isMissingShared) {
    throw new Error('Hover card parts must sit inside HoverCard')
  }

  return hoverCardShared
}

function useHoverCardTrigger(): RefObject<PressableInstance | null> {
  const triggerRef = useContext(sharedHoverCardTrigger)
  const isMissingTrigger = triggerRef == null

  if (isMissingTrigger) {
    throw new Error('Hover card parts must sit inside HoverCard')
  }

  return triggerRef
}

function pickCardLook(
  placedLook: StyleProp<ViewStyle> | null,
  style: StyleProp<ViewStyle> | undefined,
  looks: Looks,
) {
  const isInFlow = placedLook == null

  if (isInFlow) {
    return [looks.card, style]
  }

  return [looks.card, placedLook, style]
}

const ENTRANCE_MILLISECONDS = 200

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedHoverCard = createContext<HoverCardShared | null>(null)
const sharedHoverCardTrigger =
  createContext<RefObject<PressableInstance | null> | null>(null)
const CENTER_SPLIT = 2
const EMPTY_LENGTH = 0

const openDelayMilliseconds = 700
const closeDelayMilliseconds = 300

const sideOffsetGap = 4

prepareLooks(describeLooks)
