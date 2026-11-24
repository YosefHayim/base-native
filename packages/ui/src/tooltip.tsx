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
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const ARROW_SIDE = 8

const arrowOutset = ARROW_SIDE / 2
const arrowTurn = '45deg'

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
}

interface PlacedAnchor {
  side: TooltipSide
  sideOffset: number
  triggerFrame: WindowFrame
  rootFrame: WindowFrame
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
  const relativeLeft = anchor.triggerFrame.left - anchor.rootFrame.left
  const relativeTop = anchor.triggerFrame.top - anchor.rootFrame.top

  switch (anchor.side) {
    case 'top':
      return {
        position: 'absolute',
        bottom: anchor.rootFrame.height - relativeTop + anchor.sideOffset,
        left: relativeLeft,
      }

    case 'right':
      return {
        position: 'absolute',
        left: relativeLeft + anchor.triggerFrame.width + anchor.sideOffset,
        top: relativeTop,
      }

    case 'bottom':
      return {
        position: 'absolute',
        top: relativeTop + anchor.triggerFrame.height + anchor.sideOffset,
        left: relativeLeft,
      }

    case 'left':
      return {
        position: 'absolute',
        right: anchor.rootFrame.width - relativeLeft + anchor.sideOffset,
        top: relativeTop,
      }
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
    rootFrame,
  }

  return placeCard(placedAnchor)
}

function pickShownSide(
  side: TooltipSide,
  placement: ViewStyle | null,
): TooltipSide {
  const isPlacementMissing = placement == null

  if (isPlacementMissing) {
    return 'bottom'
  }

  return side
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

function readFlowCardLook(
  sideOffset: number,
  style: StyleProp<ViewStyle> | undefined,
) {
  const fallbackPlace = {
    marginTop: sideOffset,
  }

  const isStyleMissing = style == null

  if (isStyleMissing) {
    return [looks.card, fallbackPlace]
  }

  return [looks.card, fallbackPlace, style]
}

function readFloatingCardLook(
  placement: ViewStyle,
  style: StyleProp<ViewStyle> | undefined,
) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return [looks.card, placement]
  }

  return [looks.card, placement, style]
}

function pickCardLook(
  placement: ViewStyle | null,
  sideOffset: number,
  style: StyleProp<ViewStyle> | undefined,
) {
  const isPlacementMissing = placement == null

  if (isPlacementMissing) {
    return readFlowCardLook(sideOffset, style)
  }

  return readFloatingCardLook(placement, style)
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
  sideOffset: number
  placement: ViewStyle | null
  style: StyleProp<ViewStyle>
}

function TooltipCard({
  children,
  side,
  sideOffset,
  placement,
  style,
}: TooltipCardProps) {
  const shownSide = pickShownSide(side, placement)
  const arrowLook = pickArrowLook(shownSide)
  const cardLook = pickCardLook(placement, sideOffset, style)
  const tipChild = readTooltipChild(children, looks.tip)

  return (
    <View
      // Moving onto the tip must not count as leaving the trigger.
      pointerEvents="none"
      style={cardLook}
    >
      {tipChild}
      <View style={[looks.arrow, arrowLook]} />
    </View>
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
}

export function Tooltip({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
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
  sideOffset = 0,
  style,
}: TooltipContentProps) {
  const tooltip = useTooltip()

  const isClosed = tooltip.isOpen == false

  if (isClosed) {
    return null
  }

  const placement = readCardPlacement({
    side,
    sideOffset,
    triggerFrame: tooltip.triggerFrame,
    rootFrame: tooltip.rootFrame,
  })
  const cardStyle = style ?? null

  return (
    <TooltipCard
      placement={placement}
      side={side}
      sideOffset={sideOffset}
      style={cardStyle}
    >
      {children}
    </TooltipCard>
  )
}
