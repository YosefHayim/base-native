import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Modal,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { GrowingPanel } from './growing-panel'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useControlledOpen } from './use-controlled-open'
import { usePanelWindow } from './use-panel-window'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'
import { useSelectionMotion } from './use-selection-motion'

type PopoverSide = 'top' | 'right' | 'bottom' | 'left'

type PopoverAlign = 'center' | 'start' | 'end'

interface PopoverAnchorRect {
  x: number
  y: number
  width: number
  height: number
}

interface PopoverOrigin {
  top: number
  left: number
}

interface PopoverCrossAxis {
  align: PopoverAlign
  anchorSize: number
  anchorStart: number
  cardSize: number
}

interface PopoverShared {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  anchorRect: PopoverAnchorRect | null
  storeTriggerRect: (nextRect: PopoverAnchorRect) => void
  storeAnchorRect: (nextRect: PopoverAnchorRect) => void
}

type WindowMeasure = (
  x: number,
  y: number,
  width: number,
  height: number,
) => void

interface PopoverProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PopoverTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface PopoverAnchorProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface PopoverShellProps {
  children: ReactNode
  onDismiss: () => void
  isCentered: boolean
}

interface FadingCardProps {
  children: ReactNode
  onLayout: (layoutEvent: LayoutChangeEvent) => void
  style: StyleProp<ViewStyle>
}

interface PopoverContentProps {
  children: ReactNode
  align?: PopoverAlign
  side?: PopoverSide
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

interface PopoverHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface PopoverTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface PopoverDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function Popover({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
  entrance = 'rise',
}: PopoverProps) {
  const looks = useLooks(describeLooks)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [measuredRect, setMeasuredRect] = useState<PopoverAnchorRect | null>(
    null,
  )
  // The anchor wins, so a later trigger layout does not replace it.
  const isAnchorPlacedRef = useRef(false)

  function storeTriggerRect(nextRect: PopoverAnchorRect) {
    const hasAnchorAlready = isAnchorPlacedRef.current

    if (hasAnchorAlready) {
      return
    }

    setMeasuredRect(nextRect)
  }

  function storeAnchorRect(nextRect: PopoverAnchorRect) {
    isAnchorPlacedRef.current = true
    setMeasuredRect(nextRect)
  }

  const shared: PopoverShared = {
    isOpen,
    changeOpen,
    anchorRect: measuredRect,
    storeTriggerRect,
    storeAnchorRect,
  }

  return (
    <Entrance preset={entrance}>
      <PopoverSlot.Provider value={shared}>
        <View style={[looks.root, style]}>{children}</View>
      </PopoverSlot.Provider>
    </Entrance>
  )
}

export function PopoverTrigger({
  children,
  label,
  style,
}: PopoverTriggerProps) {
  const looks = useLooks(describeLooks)
  const shared = usePopoverShared()
  const triggerHost = useRef<ViewInstance | null>(null)

  function storeTriggerWindow(
    x: number,
    y: number,
    width: number,
    height: number,
  ) {
    shared.storeTriggerRect({ height, width, x, y })
  }

  function measureTrigger() {
    measureHost(triggerHost.current, storeTriggerWindow)
  }

  useMeasureWhenOpened(shared.isOpen, measureTrigger)

  function handleTriggerPress() {
    const nextOpen = shared.isOpen == false

    shared.changeOpen(nextOpen)
  }

  return (
    <Pressable
      ref={triggerHost}
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ expanded: shared.isOpen }}
      aria-expanded={shared.isOpen}
      collapsable={false}
      onLayout={measureTrigger}
      onPress={handleTriggerPress}
      style={[looks.trigger, style]}
    >
      {children}
    </Pressable>
  )
}

export function PopoverAnchor({ children, style }: PopoverAnchorProps) {
  const shared = usePopoverShared()
  const anchorHost = useRef<ViewInstance | null>(null)

  function storeAnchorWindow(
    x: number,
    y: number,
    width: number,
    height: number,
  ) {
    shared.storeAnchorRect({ height, width, x, y })
  }

  function measureAnchor() {
    measureHost(anchorHost.current, storeAnchorWindow)
  }

  useMeasureWhenOpened(shared.isOpen, measureAnchor)

  const isStyleMissing = style == null

  if (isStyleMissing) {
    return (
      <View collapsable={false} onLayout={measureAnchor} ref={anchorHost}>
        {children}
      </View>
    )
  }

  return (
    <View
      collapsable={false}
      onLayout={measureAnchor}
      ref={anchorHost}
      style={style}
    >
      {children}
    </View>
  )
}

function PopoverShell({ children, onDismiss, isCentered }: PopoverShellProps) {
  const looks = useLooks(describeLooks)
  const frameLook = pickFrameLook(isCentered, looks)

  return (
    <Modal animationType="none" onRequestClose={onDismiss} transparent visible>
      <View style={frameLook}>
        <Pressable onPress={onDismiss} style={looks.backdrop} />

        {children}
      </View>
    </Modal>
  )
}

function FadingCard({ children, onLayout, style }: FadingCardProps) {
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
      accessibilityViewIsModal
      onLayout={onLayout}
      onStartShouldSetResponder={claimCardPress}
      style={[style, entranceLook]}
    >
      {children}
    </Animated.View>
  )
}

export function PopoverContent({
  children,
  align = 'center',
  side = 'bottom',
  sideOffset = defaultSideOffset,
  style,
}: PopoverContentProps) {
  const looks = useLooks(describeLooks)
  const shared = usePopoverShared()
  const selectionMotion = useSelectionMotion()
  const { isShown, isClosing, shrinkWhenClosed } = usePanelWindow(shared.isOpen)
  const [cardHeight, setCardHeight] = useState<number | null>(null)

  function storeCardHeight(layoutEvent: LayoutChangeEvent) {
    const nextHeight = layoutEvent.nativeEvent.layout.height

    const isSameHeight = nextHeight == cardHeight

    if (isSameHeight) {
      return
    }

    setCardHeight(nextHeight)
  }

  function closePopover() {
    shrinkWhenClosed()
    shared.changeOpen(false)
  }

  if (isShown == false) {
    return null
  }

  const anchorRect = shared.anchorRect

  const isAnchorMissing = anchorRect == null

  if (isAnchorMissing) {
    return (
      <PopoverShell isCentered onDismiss={closePopover}>
        <FadingCard onLayout={storeCardHeight} style={[looks.card, style]}>
          {children}
        </FadingCard>
      </PopoverShell>
    )
  }

  const placedHeight = readCardHeight(cardHeight)

  const origin = pickPopoverOrigin(
    anchorRect,
    side,
    align,
    sideOffset,
    POPOVER_CARD_WIDTH,
    placedHeight,
  )

  if (selectionMotion == 'classic') {
    return (
      <PopoverShell isCentered={false} onDismiss={closePopover}>
        <FadingCard
          onLayout={storeCardHeight}
          style={[looks.card, looks.placedCard, origin, style]}
        >
          {children}
        </FadingCard>
      </PopoverShell>
    )
  }

  const triggerFrame = {
    left: anchorRect.x,
    top: anchorRect.y,
    width: anchorRect.width,
    height: anchorRect.height,
  }

  return (
    <PopoverShell isCentered={false} onDismiss={closePopover}>
      <GrowingPanel
        accessibilityViewIsModal
        from={triggerFrame}
        isClosing={isClosing}
        onLayout={storeCardHeight}
        onStartShouldSetResponder={claimCardPress}
        place={origin}
        style={[looks.card, style]}
      >
        {children}
      </GrowingPanel>
    </PopoverShell>
  )
}

export function PopoverHeader({ children, style }: PopoverHeaderProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.header, style]}>{children}</View>
}

export function PopoverTitle({ children, style }: PopoverTitleProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.title, style]}>{children}</Text>
}

export function PopoverDescription({
  children,
  style,
}: PopoverDescriptionProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.description, style]}>{children}</Text>
}

const POPOVER_CARD_WIDTH = 288

const popoverBorderWidth = 1

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    root: {
      alignItems: 'flex-start',
      alignSelf: 'flex-start',
    },
    trigger: {
      alignSelf: 'flex-start',
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.transparent,
    },
    fill: {
      flex: 1,
    },
    centerFill: {
      alignItems: 'center',
      flex: 1,
      justifyContent: 'center',
    },
    placedCard: {
      position: 'absolute',
    },
    card: {
      backgroundColor: theme.background,
      borderColor: theme.border,
      borderRadius: theme.radiusPanel,
      borderWidth: popoverBorderWidth,
      boxShadow: theme.panelShadow,
      padding: theme.dialogGap,
      width: POPOVER_CARD_WIDTH,
    },
    header: {
      flexDirection: 'column',
      gap: theme.captionGap,
    },
    title: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    description: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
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

function pickCrossStart(crossAxis: PopoverCrossAxis): number {
  switch (crossAxis.align) {
    case 'start':
      return crossAxis.anchorStart

    case 'center': {
      const centerDivisor = 2
      const span = crossAxis.anchorSize - crossAxis.cardSize
      const halfSpan = span / centerDivisor

      const centeredStart = crossAxis.anchorStart + halfSpan

      return centeredStart
    }

    case 'end': {
      const endStart =
        crossAxis.anchorStart + crossAxis.anchorSize - crossAxis.cardSize

      return endStart
    }
  }
}

export function pickPopoverOrigin(
  anchor: PopoverAnchorRect,
  side: PopoverSide,
  align: PopoverAlign,
  sideOffset: number,
  cardWidth: number,
  cardHeight: number,
): PopoverOrigin {
  switch (side) {
    case 'bottom': {
      const left = pickCrossStart({
        align,
        anchorSize: anchor.width,
        anchorStart: anchor.x,
        cardSize: cardWidth,
      })

      const top = anchor.y + anchor.height + sideOffset

      return { left, top }
    }

    case 'top': {
      const left = pickCrossStart({
        align,
        anchorSize: anchor.width,
        anchorStart: anchor.x,
        cardSize: cardWidth,
      })

      const top = anchor.y - cardHeight - sideOffset

      return { left, top }
    }

    case 'left': {
      const left = anchor.x - cardWidth - sideOffset

      const top = pickCrossStart({
        align,
        anchorSize: anchor.height,
        anchorStart: anchor.y,
        cardSize: cardHeight,
      })

      return { left, top }
    }

    case 'right': {
      const left = anchor.x + anchor.width + sideOffset

      const top = pickCrossStart({
        align,
        anchorSize: anchor.height,
        anchorStart: anchor.y,
        cardSize: cardHeight,
      })

      return { left, top }
    }
  }
}

function readCardHeight(storedHeight: number | null) {
  const isUnmeasured = storedHeight == null

  if (isUnmeasured) {
    const unmeasuredCardHeight = 0
    return unmeasuredCardHeight
  }

  return storedHeight
}

function usePopoverShared(): PopoverShared {
  const shared = useContext(PopoverSlot)

  const isMissingShared = shared == null

  if (isMissingShared) {
    throw new Error('Popover parts must sit inside Popover')
  }

  return shared
}

// The page may have scrolled since the first layout.
function useMeasureWhenOpened(isOpen: boolean, measure: () => void) {
  const measureAgain = useEffectEvent(measure)

  useEffect(
    function followThePage() {
      if (isOpen) {
        measureAgain()
      }
    },
    [isOpen],
  )
}

function measureHost(host: ViewInstance | null, storeWindow: WindowMeasure) {
  const isHostMissing = host == null

  if (isHostMissing) {
    return
  }

  host.measureInWindow(storeWindow)
}

function claimCardPress() {
  return true
}

function pickFrameLook(isCentered: boolean, looks: Looks) {
  const isCardCentered = isCentered

  if (isCardCentered) {
    return looks.centerFill
  }

  return looks.fill
}

const ENTRANCE_MILLISECONDS = 200

const PopoverSlot = createContext<PopoverShared | null>(null)

const defaultSideOffset = 4

prepareLooks(describeLooks)
