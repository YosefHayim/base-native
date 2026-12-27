import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Modal,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { CloseMark } from './marks'
import { pickBarsLook, useModalRoom } from './modal-room'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useControlledOpen } from './use-controlled-open'

const SHEET_FADE_MILLISECONDS = 200

interface SheetOpen {
  panelStyle: StyleProp<ViewStyle>
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
}

type SheetSide = 'top' | 'right' | 'bottom' | 'left'
type SheetSize = 'md' | 'sm'

interface SheetShape {
  side: SheetSide
  size: SheetSize
}

interface SheetProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SheetTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SheetCloseProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SheetPortalProps {
  children: ReactNode
}

interface SheetOverlayProps {
  style?: StyleProp<ViewStyle>
}

interface SheetCloseSlotProps {
  isShown: boolean
}

interface SheetContentProps {
  children: ReactNode
  side?: SheetSide
  size?: SheetSize
  showCloseButton?: boolean
  style?: StyleProp<ViewStyle>
}

interface SheetHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SheetFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SheetTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface SheetDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function Sheet({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
  entrance = 'rise',
}: SheetProps) {
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const openFlags: SheetOpen = {
    isOpen,
    changeOpen,
    panelStyle: style,
  }

  return (
    <Entrance preset={entrance}>
      <sharedSheetOpen.Provider value={openFlags}>
        {children}
      </sharedSheetOpen.Provider>
    </Entrance>
  )
}

export function SheetTrigger({ children, style }: SheetTriggerProps) {
  const openFlags = useSheetOpen()

  function handleTriggerPress() {
    openFlags.changeOpen(true)
  }

  const isStyleMissing = style == null

  if (isStyleMissing) {
    return (
      <Pressable accessibilityRole="button" onPress={handleTriggerPress}>
        {children}
      </Pressable>
    )
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleTriggerPress}
      style={style}
    >
      {children}
    </Pressable>
  )
}

export function SheetClose({ children, style }: SheetCloseProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const openFlags = useSheetOpen()

  function handleClosePress() {
    openFlags.changeOpen(false)
  }

  const hasNoChildren = children == null

  if (hasNoChildren) {
    return (
      <Pressable
        accessibilityLabel="Close"
        accessibilityRole="button"
        onPress={handleClosePress}
        style={[looks.closePress, style]}
      >
        <CloseMark color={theme.mutedForeground} />
      </Pressable>
    )
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleClosePress}
      style={[looks.closePress, style]}
    >
      {children}
    </Pressable>
  )
}

export function SheetOverlay({ style }: SheetOverlayProps) {
  const looks = useLooks(describeLooks)
  const openFlags = useSheetOpen()

  function handleOverlayPress() {
    openFlags.changeOpen(false)
  }

  return (
    <Pressable onPress={handleOverlayPress} style={[looks.overlay, style]} />
  )
}

function SheetCloseSlot({ isShown }: SheetCloseSlotProps) {
  const looks = useLooks(describeLooks)
  const isCloseHidden = isShown == false

  if (isCloseHidden) {
    return null
  }

  return <SheetClose style={looks.closeButton} />
}

export function SheetContent({
  children,
  side = 'right',
  size = 'md',
  showCloseButton = true,
  style,
}: SheetContentProps) {
  const looks = useLooks(describeLooks)
  const openFlags = useSheetOpen()
  const isOpen = openFlags.isOpen
  const room = useModalRoom()
  const cardStyle = [
    pickSheetCardLook({ side, size }, looks),
    pickBarsLook(side, room),
    openFlags.panelStyle,
    style,
  ]

  function createFade() {
    return new Animated.Value(0)
  }

  const [fade] = useState(createFade)
  const [isMounted, setIsMounted] = useState(false)
  const isOpenRef = useRef(isOpen)
  const isReadyToMount = shouldMountSheet(isOpen, isMounted)

  if (isReadyToMount) {
    setIsMounted(true)
  }

  useEffect(
    function fadeSheet() {
      isOpenRef.current = isOpen

      function finishClose({ finished }: { finished: boolean }) {
        const didFinish = finished

        if (didFinish == false) {
          return
        }

        const isStillOpen = isOpenRef.current

        if (isStillOpen) {
          return
        }

        setIsMounted(false)
      }

      const isOpening = isOpen

      if (isOpening) {
        Animated.timing(fade, {
          toValue: 1,
          duration: SHEET_FADE_MILLISECONDS,
          useNativeDriver: true,
        }).start()
        return
      }

      const hasNeverOpened = isMounted == false

      if (hasNeverOpened) {
        return
      }

      Animated.timing(fade, {
        toValue: 0,
        duration: SHEET_FADE_MILLISECONDS,
        useNativeDriver: true,
      }).start(finishClose)
    },
    [isOpen, isMounted, fade],
  )

  function handleRequestClose() {
    openFlags.changeOpen(false)
  }

  return (
    <SheetPortal>
      <Modal
        animationType="none"
        navigationBarTranslucent={room.coversBars}
        statusBarTranslucent={room.coversBars}
        transparent
        visible={isMounted}
        onRequestClose={handleRequestClose}
      >
        <Animated.View
          style={[looks.frame, { bottom: room.keyboard, opacity: fade }]}
        >
          <SheetOverlay />

          <View style={cardStyle}>
            {children}

            <SheetCloseSlot isShown={showCloseButton} />
          </View>
        </Animated.View>
      </Modal>
    </SheetPortal>
  )
}

export function SheetHeader({ children, style }: SheetHeaderProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.header, style]}>{children}</View>
}

export function SheetFooter({ children, style }: SheetFooterProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.footer, style]}>{children}</View>
}

export function SheetTitle({ children, style }: SheetTitleProps) {
  const looks = useLooks(describeLooks)

  return (
    <Text accessibilityRole="header" style={[looks.title, style]}>
      {children}
    </Text>
  )
}

export function SheetDescription({ children, style }: SheetDescriptionProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.description, style]}>{children}</Text>
}

const SHEET_SIDE_WIDTH = '75%' as const
const SHEET_SIDE_MAX_WIDTH = 384
const sheetNarrowWidth = '60%'
const sheetNarrowMaxWidth = 280

const sheetCardLayer = 1

const SHEET_EDGE_MAX_WIDTH = 560
const DESCRIPTION_LINE_HEIGHT = 21

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    frame: {
      ...StyleSheet.absoluteFill,
    },
    overlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.scrim,
    },
    card: {
      zIndex: sheetCardLayer,
      backgroundColor: theme.background,
      padding: theme.dialogPadding,
      gap: theme.dialogGap,
      boxShadow: theme.sheetShadow,
    },
    cardTop: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      maxWidth: SHEET_EDGE_MAX_WIDTH,
      marginHorizontal: 'auto',
      borderBottomStartRadius: theme.radiusExtraLarge,
      borderBottomEndRadius: theme.radiusExtraLarge,
    },
    cardRight: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      end: 0,
      width: SHEET_SIDE_WIDTH,
      maxWidth: SHEET_SIDE_MAX_WIDTH,
    },
    cardBottom: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      maxWidth: SHEET_EDGE_MAX_WIDTH,
      marginHorizontal: 'auto',
      borderTopStartRadius: theme.radiusExtraLarge,
      borderTopEndRadius: theme.radiusExtraLarge,
    },
    cardLeft: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      width: SHEET_SIDE_WIDTH,
      maxWidth: SHEET_SIDE_MAX_WIDTH,
    },
    narrowSide: {
      width: sheetNarrowWidth,
      maxWidth: sheetNarrowMaxWidth,
    },
    closePress: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeButton: {
      position: 'absolute',
      top: theme.dialogPadding,
      end: theme.dialogPadding,
      minWidth: theme.controlHeight,
      minHeight: theme.controlHeight,
    },
    header: {
      flexDirection: 'column',
      gap: theme.captionGap,
    },
    footer: {
      flexDirection: 'column',
      gap: theme.actionGap,
    },
    title: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    description: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: DESCRIPTION_LINE_HEIGHT,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function shouldMountSheet(isOpen: boolean, isMounted: boolean) {
  const isClosed = isOpen == false

  if (isClosed) {
    return false
  }

  const isAlreadyMounted = isMounted

  if (isAlreadyMounted) {
    return false
  }

  return true
}

function useSheetOpen(): SheetOpen {
  const openFlags = useContext(sharedSheetOpen)

  const isMissingOpen = openFlags == null

  if (isMissingOpen) {
    throw new Error('Sheet parts must sit inside Sheet')
  }

  return openFlags
}

function pickCardLook(side: SheetSide, looks: Looks): ViewStyle {
  switch (side) {
    case 'top':
      return looks.cardTop

    case 'right':
      return looks.cardRight

    case 'bottom':
      return looks.cardBottom

    case 'left':
      return looks.cardLeft
  }
}

function isVerticalEdge(side: SheetSide): boolean {
  switch (side) {
    case 'top':
      return true

    case 'bottom':
      return true

    case 'left':
      return false

    case 'right':
      return false
  }
}

function pickSheetCardLook(
  { side, size }: SheetShape,
  looks: Looks,
): StyleProp<ViewStyle> {
  const cardLook = pickCardLook(side, looks)

  if (size == 'md' || isVerticalEdge(side)) {
    return [looks.card, cardLook]
  }

  return [looks.card, cardLook, looks.narrowSide]
}

export function SheetPortal({ children }: SheetPortalProps) {
  return children
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedSheetOpen = createContext<SheetOpen | null>(null)

prepareLooks(describeLooks)
