import {
  createContext,
  type Dispatch,
  type ReactNode,
  type RefObject,
  type SetStateAction,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useControlledOpen } from './use-controlled-open'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

type TooltipShiftAxis = 'x' | 'y'

interface TooltipMotion {
  isMotionReduced: boolean
  opacity: Animated.Value
  scale: Animated.Value
  shift: Animated.Value
}

interface TooltipEntrance {
  opacity: Animated.Value
  transform: (
    | { scale: Animated.Value }
    | { translateX: Animated.Value }
    | { translateY: Animated.Value }
  )[]
}

type TooltipSide = 'top' | 'right' | 'bottom' | 'left'

interface WindowFrame {
  left: number
  top: number
  width: number
  height: number
}

interface TooltipFlags {
  bubbleStyle: StyleProp<ViewStyle>
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  triggerFrame: WindowFrame | null
  rootFrame: WindowFrame | null
  rememberTriggerFrame: (nextFrame: WindowFrame) => void
  measureRoot: () => void
}

interface TooltipAnchor {
  side: TooltipSide
  sideOffset: number
  triggerFrame: WindowFrame | null
  rootFrame: WindowFrame | null
  windowWidth: number
  windowHeight: number
}

interface CardSize {
  width: number
  height: number
}

interface TooltipOrigin {
  left: number
  top: number
}

interface PlacedAnchor {
  side: TooltipSide
  sideOffset: number
  triggerFrame: WindowFrame
  cardSize: CardSize
  windowSize: CardSize
}

type TooltipCardAnchor = Omit<PlacedAnchor, 'cardSize'>

interface TooltipCardProps {
  children: ReactNode
  anchor: TooltipCardAnchor
  style: StyleProp<ViewStyle>
}

interface TooltipProviderProps {
  delayDuration?: number
  children: ReactNode
}

interface TooltipProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TooltipTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface TooltipContentProps {
  children: ReactNode
  side?: TooltipSide
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

function readTooltipChild(children: ReactNode, labelLook: TextStyle) {
  const isWords = typeof children == 'string'

  if (isWords) {
    return <Text style={labelLook}>{children}</Text>
  }

  return children
}

function TooltipCard({ children, anchor, style }: TooltipCardProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [cardSize, setCardSize] = useState<CardSize | null>(null)
  const [opacity] = useState(createHiddenOpacity)
  const [scale] = useState(createHiddenScale)
  const [shift] = useState(function createStoredShift() {
    return createEntranceShift(anchor.side)
  })

  function handleCardLayout(layoutEvent: LayoutChangeEvent) {
    const { width, height } = layoutEvent.nativeEvent.layout

    setCardSize({ width, height })
  }

  useEffect(
    function fadeCardIn() {
      playTooltipEntrance({ isMotionReduced, opacity, scale, shift })
    },
    [isMotionReduced, opacity, scale, shift],
  )

  const place = readCardLooks(anchor, cardSize, looks)
  const entranceLook = readEntranceLook(anchor.side, opacity, scale, shift)
  const tipChild = readTooltipChild(children, looks.tip)

  return (
    <Animated.View
      // Moving onto the tip must not count as leaving the trigger.
      pointerEvents="none"
      onLayout={handleCardLayout}
      style={[looks.card, place.card, style, entranceLook]}
    >
      {tipChild}
      <View style={[looks.arrow, place.arrow]} />
    </Animated.View>
  )
}

export function TooltipProvider({
  delayDuration = 0,
  children,
}: TooltipProviderProps) {
  return (
    <sharedTooltipDelay.Provider value={delayDuration}>
      {children}
    </sharedTooltipDelay.Provider>
  )
}

export function Tooltip({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
  entrance = 'rise',
}: TooltipProps) {
  const looks = useLooks(describeLooks)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [triggerFrame, setTriggerFrame] = useState<WindowFrame | null>(null)
  const [rootFrame, setRootFrame] = useState<WindowFrame | null>(null)
  const rootRef = useRef<ViewInstance>(null)

  function rememberTriggerFrame(nextFrame: WindowFrame) {
    queueFrame(nextFrame, setTriggerFrame)
  }

  function rememberRootFrame(nextFrame: WindowFrame) {
    queueFrame(nextFrame, setRootFrame)
  }

  function rememberMeasuredRoot(
    left: number,
    top: number,
    width: number,
    height: number,
  ) {
    rememberRootFrame({ left, top, width, height })
  }

  function measureRoot() {
    const rootView = rootRef.current

    const isRootMissing = rootView == null

    if (isRootMissing) {
      return
    }

    rootView.measureInWindow(rememberMeasuredRoot)
  }

  function handleRootLayout() {
    measureRoot()
  }

  const tooltipFlags: TooltipFlags = {
    bubbleStyle: style,
    isOpen,
    changeOpen,
    triggerFrame,
    rootFrame,
    rememberTriggerFrame,
    measureRoot,
  }

  return (
    <Entrance preset={entrance}>
      <sharedTooltip.Provider value={tooltipFlags}>
        <View
          // Layout-only views are dropped, so the window measure would miss it.
          collapsable={false}
          onLayout={handleRootLayout}
          ref={rootRef}
          style={looks.alignStart}
        >
          {children}
        </View>
      </sharedTooltip.Provider>
    </Entrance>
  )
}

export function TooltipTrigger({
  children,
  label,
  style,
}: TooltipTriggerProps) {
  const looks = useLooks(describeLooks)
  const delayDuration = useContext(sharedTooltipDelay)
  const triggerRef = useRef<ViewInstance>(null)
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const changeOpenRef = useRef(reportUnreadyOpen)

  useEffect(function clearTimerOnUnmount() {
    function stopOnUnmount() {
      stopPendingOpen(openTimer)
    }

    return stopOnUnmount
  }, [])

  const tooltip = useTooltip()
  const triggerLook = pickTriggerLook(style, looks)
  const triggerChild = readTooltipChild(children, looks.triggerWords)

  useEffect(function rememberChangeOpen() {
    changeOpenRef.current = tooltip.changeOpen
  })

  function rememberMeasuredTrigger(
    left: number,
    top: number,
    width: number,
    height: number,
  ) {
    tooltip.rememberTriggerFrame({ left, top, width, height })
  }

  function measureTrigger() {
    const triggerView = triggerRef.current

    const isTriggerMissing = triggerView == null

    if (isTriggerMissing) {
      return
    }

    triggerView.measureInWindow(rememberMeasuredTrigger)
  }

  function openTooltip() {
    openTimer.current = null
    changeOpenRef.current(true)
  }

  function openAfterDelay() {
    stopPendingOpen(openTimer)

    const isAlreadyOpen = tooltip.isOpen

    if (isAlreadyOpen) {
      return
    }

    const isImmediate = delayDuration == 0

    if (isImmediate) {
      tooltip.changeOpen(true)
      return
    }

    openTimer.current = setTimeout(openTooltip, delayDuration)
  }

  function closeTooltip() {
    stopPendingOpen(openTimer)

    const isAlreadyClosed = tooltip.isOpen == false

    if (isAlreadyClosed) {
      return
    }

    tooltip.changeOpen(false)
  }

  function handleTriggerLayout() {
    measureTrigger()
  }

  function handleHoverIn() {
    measureTrigger()
    tooltip.measureRoot()
    openAfterDelay()
  }

  function handlePressIn() {
    measureTrigger()
    tooltip.measureRoot()
    openAfterDelay()
  }

  function handleHoverOut() {
    closeTooltip()
  }

  function handlePressOut() {
    closeTooltip()
  }

  return (
    <View
      // Layout-only views are dropped, so the window measure would miss it.
      collapsable={false}
      onLayout={handleTriggerLayout}
      ref={triggerRef}
      style={looks.alignStart}
    >
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={triggerLook}
      >
        {triggerChild}
      </Pressable>
    </View>
  )
}

export function TooltipContent({
  children,
  side = 'top',
  sideOffset = TOOLTIP_GAP,
  style,
}: TooltipContentProps) {
  const tooltip = useTooltip()
  const windowSize = useWindowDimensions()

  const isClosed = tooltip.isOpen == false

  if (isClosed) {
    return null
  }

  const anchor = readCardAnchor({
    side,
    sideOffset,
    triggerFrame: tooltip.triggerFrame,
    rootFrame: tooltip.rootFrame,
    windowWidth: windowSize.width,
    windowHeight: windowSize.height,
  })

  const isAnchorMissing = anchor == null

  if (isAnchorMissing) {
    return null
  }

  const rootFrame = tooltip.rootFrame

  const isRootMissing = rootFrame == null

  if (isRootMissing) {
    return null
  }

  const cardStyle = [tooltip.bubbleStyle, style]
  const overlayLook = readOverlayLook(
    rootFrame,
    windowSize.width,
    windowSize.height,
  )

  return (
    <View pointerEvents="none" style={overlayLook}>
      <TooltipCard anchor={anchor} style={cardStyle}>
        {children}
      </TooltipCard>
    </View>
  )
}

const ARROW_SIDE = 8

const arrowOutset = ARROW_SIDE / 2
const arrowTurn = '45deg'

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    alignStart: {
      alignSelf: 'flex-start',
    },
    card: {
      alignSelf: 'flex-start',
      backgroundColor: theme.foreground,
      borderRadius: theme.radiusMedium,
      paddingHorizontal: theme.fieldPaddingHorizontal,
      paddingVertical: theme.captionGap,
    },
    tip: {
      color: theme.background,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    triggerWords: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    arrow: {
      position: 'absolute',
      width: ARROW_SIDE,
      height: ARROW_SIDE,
      backgroundColor: theme.foreground,
      transform: [{ rotate: arrowTurn }],
    },
    arrowOnTop: {
      top: -arrowOutset,
    },
    arrowOnRight: {
      right: -arrowOutset,
    },
    arrowOnBottom: {
      bottom: -arrowOutset,
    },
    arrowOnLeft: {
      left: -arrowOutset,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function createHiddenOpacity() {
  return new Animated.Value(0)
}

function createHiddenScale() {
  const entranceScale = 0.95

  return new Animated.Value(entranceScale)
}

function readShiftStart(side: TooltipSide): number {
  switch (side) {
    case 'top':
      return TOOLTIP_GAP

    case 'bottom':
      return -TOOLTIP_GAP

    case 'left':
      return TOOLTIP_GAP

    case 'right':
      return -TOOLTIP_GAP
  }
}

function createEntranceShift(side: TooltipSide) {
  const shiftStart = readShiftStart(side)

  return new Animated.Value(shiftStart)
}

function pickShiftAxis(side: TooltipSide): TooltipShiftAxis {
  switch (side) {
    case 'top':
      return 'y'

    case 'bottom':
      return 'y'

    case 'left':
      return 'x'

    case 'right':
      return 'x'
  }
}

function canUseNativeDriver(): boolean {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return false
  }

  return true
}

function playTooltipEntrance({
  isMotionReduced,
  opacity,
  scale,
  shift,
}: TooltipMotion) {
  const entranceMilliseconds = 200
  const moveMilliseconds = pickMotionMilliseconds(
    isMotionReduced,
    entranceMilliseconds,
  )
  const isNativeDriver = canUseNativeDriver()

  const fade = Animated.timing(opacity, {
    toValue: 1,
    duration: entranceMilliseconds,
    useNativeDriver: isNativeDriver,
  })

  const grow = Animated.timing(scale, {
    toValue: 1,
    duration: moveMilliseconds,
    useNativeDriver: isNativeDriver,
  })

  const slide = Animated.timing(shift, {
    toValue: 0,
    duration: moveMilliseconds,
    useNativeDriver: isNativeDriver,
  })

  const entrance = Animated.parallel([fade, grow, slide])

  entrance.start()
}

function readEntranceLook(
  side: TooltipSide,
  opacity: Animated.Value,
  scale: Animated.Value,
  shift: Animated.Value,
): TooltipEntrance {
  const axis = pickShiftAxis(side)

  switch (axis) {
    case 'y':
      return {
        opacity,
        transform: [{ translateY: shift }, { scale }],
      }

    case 'x':
      return {
        opacity,
        transform: [{ translateX: shift }, { scale }],
      }
  }
}

function keepWindowFrame(
  currentFrame: WindowFrame | null,
  nextFrame: WindowFrame,
) {
  const isMissing = currentFrame == null

  if (isMissing) {
    return nextFrame
  }

  const isLeftDifferent = currentFrame.left != nextFrame.left

  if (isLeftDifferent) {
    return nextFrame
  }

  const isTopDifferent = currentFrame.top != nextFrame.top

  if (isTopDifferent) {
    return nextFrame
  }

  const isWidthDifferent = currentFrame.width != nextFrame.width

  if (isWidthDifferent) {
    return nextFrame
  }

  const isHeightDifferent = currentFrame.height != nextFrame.height

  if (isHeightDifferent) {
    return nextFrame
  }

  return currentFrame
}

function queueFrame(
  nextFrame: WindowFrame,
  setFrame: Dispatch<SetStateAction<WindowFrame | null>>,
) {
  function keepSameFrame(currentFrame: WindowFrame | null) {
    return keepWindowFrame(currentFrame, nextFrame)
  }

  setFrame(keepSameFrame)
}

function isFrameEmpty(frame: WindowFrame) {
  const isWidthEmpty = frame.width == 0

  if (isWidthEmpty) {
    return true
  }

  const isHeightEmpty = frame.height == 0

  if (isHeightEmpty) {
    return true
  }

  return false
}

function pickPreferredOrigin(anchor: PlacedAnchor): TooltipOrigin {
  const { triggerFrame, cardSize, sideOffset } = anchor
  const centeredLeft =
    triggerFrame.left + triggerFrame.width / 2 - cardSize.width / 2
  const centeredTop =
    triggerFrame.top + triggerFrame.height / 2 - cardSize.height / 2

  switch (anchor.side) {
    case 'top':
      return {
        left: centeredLeft,
        top: triggerFrame.top - sideOffset - cardSize.height,
      }

    case 'right':
      return {
        left: triggerFrame.left + triggerFrame.width + sideOffset,
        top: centeredTop,
      }

    case 'bottom':
      return {
        left: centeredLeft,
        top: triggerFrame.top + triggerFrame.height + sideOffset,
      }

    case 'left':
      return {
        left: triggerFrame.left - sideOffset - cardSize.width,
        top: centeredTop,
      }
  }
}

function keepInside(start: number, size: number, screenSize: number) {
  const furthestStart = screenSize - size - SCREEN_ROOM
  const notPastTheEnd = Math.min(start, furthestStart)

  return Math.max(notPastTheEnd, SCREEN_ROOM)
}

export function pickTooltipOrigin(anchor: PlacedAnchor): TooltipOrigin {
  const preferred = pickPreferredOrigin(anchor)
  const { cardSize, windowSize } = anchor
  const left = keepInside(preferred.left, cardSize.width, windowSize.width)
  const top = keepInside(preferred.top, cardSize.height, windowSize.height)

  return { left, top }
}

// The arrow keeps pointing at the trigger after the card was pushed inwards.
function placeArrow(
  anchor: PlacedAnchor,
  origin: TooltipOrigin,
  looks: Looks,
): ViewStyle {
  const { triggerFrame } = anchor
  const alongLeft =
    triggerFrame.left + triggerFrame.width / 2 - origin.left - arrowOutset
  const alongTop =
    triggerFrame.top + triggerFrame.height / 2 - origin.top - arrowOutset

  switch (anchor.side) {
    case 'top':
      return { ...looks.arrowOnBottom, left: alongLeft }

    case 'right':
      return { ...looks.arrowOnLeft, top: alongTop }

    case 'bottom':
      return { ...looks.arrowOnTop, left: alongLeft }

    case 'left':
      return { ...looks.arrowOnRight, top: alongTop }
  }
}

function readCardLooks(
  anchor: TooltipCardAnchor,
  cardSize: CardSize | null,
  looks: Looks,
) {
  const maxWidth = anchor.windowSize.width - SCREEN_ROOM * 2
  const isUnmeasured = cardSize == null

  // The first pass sits in the corner, so the words measure at their full width.
  if (isUnmeasured) {
    const card: ViewStyle = { position: 'absolute', left: 0, top: 0, maxWidth }

    return { card, arrow: null }
  }

  const placedAnchor = { ...anchor, cardSize }
  const origin = pickTooltipOrigin(placedAnchor)
  const card: ViewStyle = { position: 'absolute', maxWidth, ...origin }
  const arrow = placeArrow(placedAnchor, origin, looks)

  return { card, arrow }
}

function readOverlayLook(
  rootFrame: WindowFrame,
  windowWidth: number,
  windowHeight: number,
): ViewStyle {
  return {
    position: 'absolute',
    left: -rootFrame.left,
    top: -rootFrame.top,
    width: windowWidth,
    height: windowHeight,
  }
}

function readCardAnchor(anchor: TooltipAnchor): TooltipCardAnchor | null {
  const triggerFrame = anchor.triggerFrame
  const rootFrame = anchor.rootFrame

  const isTriggerMissing = triggerFrame == null

  if (isTriggerMissing) {
    return null
  }

  const isRootMissing = rootFrame == null

  if (isRootMissing) {
    return null
  }

  const isTriggerEmpty = isFrameEmpty(triggerFrame)

  if (isTriggerEmpty) {
    return null
  }

  const isRootEmpty = isFrameEmpty(rootFrame)

  if (isRootEmpty) {
    return null
  }

  return {
    side: anchor.side,
    sideOffset: anchor.sideOffset,
    triggerFrame,
    windowSize: { width: anchor.windowWidth, height: anchor.windowHeight },
  }
}

function pickTriggerLook(
  style: StyleProp<ViewStyle> | undefined,
  looks: Looks,
) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return looks.alignStart
  }

  return [looks.alignStart, style]
}

function reportUnreadyOpen(nextOpen: boolean) {
  const isOpening = nextOpen

  if (isOpening) {
    throw new Error('Tooltip tried to open before the trigger was ready')
  }

  throw new Error('Tooltip tried to close before the trigger was ready')
}

function stopPendingOpen(
  openTimer: RefObject<ReturnType<typeof setTimeout> | null>,
) {
  const pendingOpen = openTimer.current

  const isTimerMissing = pendingOpen == null

  if (isTimerMissing) {
    return
  }

  clearTimeout(pendingOpen)
  openTimer.current = null
}

function useTooltip(): TooltipFlags {
  const tooltip = useContext(sharedTooltip)

  const isMissingTooltip = tooltip == null

  if (isMissingTooltip) {
    throw new Error('Tooltip parts must sit inside Tooltip')
  }

  return tooltip
}
const TOOLTIP_GAP = 8
const SCREEN_ROOM = 8

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedTooltip = createContext<TooltipFlags | null>(null)
const sharedTooltipDelay = createContext(0)

prepareLooks(describeLooks)
