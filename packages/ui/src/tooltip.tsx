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
import { theme } from './theme'

const ARROW_SIDE = 8
const TOOLTIP_GAP = 8
const CARD_CENTER_SHIFT = '-50%' as const

const arrowOutset = ARROW_SIDE / 2
const arrowTurn = '45deg'

type TooltipShiftAxis = 'x' | 'y'

interface TooltipEntrance {
  opacity: Animated.Value
  transform: (
    | { scale: Animated.Value }
    | { translateX: Animated.Value | typeof CARD_CENTER_SHIFT }
    | { translateY: Animated.Value | typeof CARD_CENTER_SHIFT }
  )[]
}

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

function playTooltipEntrance(
  opacity: Animated.Value,
  scale: Animated.Value,
  shift: Animated.Value,
) {
  const entranceMilliseconds = 200
  const isNativeDriver = canUseNativeDriver()

  const fade = Animated.timing(opacity, {
    toValue: 1,
    duration: entranceMilliseconds,
    useNativeDriver: isNativeDriver,
  })

  const grow = Animated.timing(scale, {
    toValue: 1,
    duration: entranceMilliseconds,
    useNativeDriver: isNativeDriver,
  })

  const slide = Animated.timing(shift, {
    toValue: 0,
    duration: entranceMilliseconds,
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
        transform: [
          { translateX: CARD_CENTER_SHIFT },
          { translateY: shift },
          { scale },
        ],
      }

    case 'x':
      return {
        opacity,
        transform: [
          { translateY: CARD_CENTER_SHIFT },
          { translateX: shift },
          { scale },
        ],
      }
  }
}

type TooltipSide = 'top' | 'right' | 'bottom' | 'left'

interface WindowFrame {
  left: number
  top: number
  width: number
  height: number
}

interface TooltipFlags {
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

interface PlacedAnchor {
  side: TooltipSide
  sideOffset: number
  triggerFrame: WindowFrame
  windowWidth: number
  windowHeight: number
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedTooltip = createContext<TooltipFlags | null>(null)
const sharedTooltipDelay = createContext(0)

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
    left: '50%',
    marginLeft: -arrowOutset,
  },
  arrowOnRight: {
    right: -arrowOutset,
    top: '50%',
    marginTop: -arrowOutset,
  },
  arrowOnBottom: {
    bottom: -arrowOutset,
    left: '50%',
    marginLeft: -arrowOutset,
  },
  arrowOnLeft: {
    left: -arrowOutset,
    top: '50%',
    marginTop: -arrowOutset,
  },
})

function readOpenFlag(passedOpen: boolean | undefined, storedOpen: boolean) {
  const isControlled = passedOpen != null

  if (isControlled) {
    return passedOpen
  }

  return storedOpen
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

function placeCard(anchor: PlacedAnchor): ViewStyle {
  const triggerCenterX =
    anchor.triggerFrame.left + anchor.triggerFrame.width / 2
  const triggerCenterY =
    anchor.triggerFrame.top + anchor.triggerFrame.height / 2

  switch (anchor.side) {
    case 'top':
      return {
        position: 'absolute',
        left: triggerCenterX,
        bottom:
          anchor.windowHeight - anchor.triggerFrame.top + anchor.sideOffset,
      }

    case 'right':
      return {
        position: 'absolute',
        left:
          anchor.triggerFrame.left +
          anchor.triggerFrame.width +
          anchor.sideOffset,
        top: triggerCenterY,
      }

    case 'bottom':
      return {
        position: 'absolute',
        left: triggerCenterX,
        top:
          anchor.triggerFrame.top +
          anchor.triggerFrame.height +
          anchor.sideOffset,
      }

    case 'left':
      return {
        position: 'absolute',
        right:
          anchor.windowWidth - anchor.triggerFrame.left + anchor.sideOffset,
        top: triggerCenterY,
      }
  }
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

function readCardPlacement(anchor: TooltipAnchor): ViewStyle | null {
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

  const placedAnchor: PlacedAnchor = {
    side: anchor.side,
    sideOffset: anchor.sideOffset,
    triggerFrame,
    windowWidth: anchor.windowWidth,
    windowHeight: anchor.windowHeight,
  }

  return placeCard(placedAnchor)
}

function pickArrowLook(side: TooltipSide): ViewStyle {
  switch (side) {
    case 'top':
      return looks.arrowOnBottom

    case 'right':
      return looks.arrowOnLeft

    case 'bottom':
      return looks.arrowOnTop

    case 'left':
      return looks.arrowOnRight
  }
}

function pickTriggerLook(style: StyleProp<ViewStyle> | undefined) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return looks.alignStart
  }

  return [looks.alignStart, style]
}

function readTooltipChild(children: ReactNode, labelLook: TextStyle) {
  const isWords = typeof children == 'string'

  if (isWords) {
    return <Text style={labelLook}>{children}</Text>
  }

  return children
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

interface TooltipCardProps {
  children: ReactNode
  side: TooltipSide
  placement: ViewStyle
  style: StyleProp<ViewStyle>
}

function TooltipCard({ children, side, placement, style }: TooltipCardProps) {
  const [opacity] = useState(createHiddenOpacity)
  const [scale] = useState(createHiddenScale)
  const [shift] = useState(function createStoredShift() {
    return createEntranceShift(side)
  })

  useEffect(
    function fadeCardIn() {
      playTooltipEntrance(opacity, scale, shift)
    },
    [opacity, scale, shift],
  )

  const arrowLook = pickArrowLook(side)
  const entranceLook = readEntranceLook(side, opacity, scale, shift)
  const tipChild = readTooltipChild(children, looks.tip)

  return (
    <Animated.View
      // Moving onto the tip must not count as leaving the trigger.
      pointerEvents="none"
      style={[looks.card, placement, style, entranceLook]}
    >
      {tipChild}
      <View style={[looks.arrow, arrowLook]} />
    </Animated.View>
  )
}

interface TooltipProviderProps {
  delayDuration?: number
  children: ReactNode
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

interface TooltipProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  entrance?: EntrancePreset
}

export function Tooltip({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  entrance = 'rise',
}: TooltipProps) {
  const [storedOpen, setStoredOpen] = useState(defaultOpen)
  const [triggerFrame, setTriggerFrame] = useState<WindowFrame | null>(null)
  const [rootFrame, setRootFrame] = useState<WindowFrame | null>(null)
  const rootRef = useRef<ViewInstance>(null)
  const isOpen = readOpenFlag(open, storedOpen)

  function changeOpen(nextOpen: boolean) {
    const isUncontrolled = open == null

    if (isUncontrolled) {
      setStoredOpen(nextOpen)
    }

    const isMissingChange = onOpenChange == null

    if (isMissingChange) {
      return
    }

    onOpenChange(nextOpen)
  }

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

interface TooltipTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TooltipTrigger({ children, style }: TooltipTriggerProps) {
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
  const triggerLook = pickTriggerLook(style)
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

interface TooltipContentProps {
  children: ReactNode
  side?: TooltipSide
  sideOffset?: number
  style?: StyleProp<ViewStyle>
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

  const placement = readCardPlacement({
    side,
    sideOffset,
    triggerFrame: tooltip.triggerFrame,
    rootFrame: tooltip.rootFrame,
    windowWidth: windowSize.width,
    windowHeight: windowSize.height,
  })

  const isPlacementMissing = placement == null

  if (isPlacementMissing) {
    return null
  }

  const rootFrame = tooltip.rootFrame

  const isRootMissing = rootFrame == null

  if (isRootMissing) {
    return null
  }

  const cardStyle = style ?? null
  const overlayLook = readOverlayLook(
    rootFrame,
    windowSize.width,
    windowSize.height,
  )

  return (
    <View pointerEvents="none" style={overlayLook}>
      <TooltipCard placement={placement} side={side} style={cardStyle}>
        {children}
      </TooltipCard>
    </View>
  )
}
