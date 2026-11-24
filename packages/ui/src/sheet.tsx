import { createContext, type ReactNode, useContext, useState } from 'react'
import {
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
import { theme } from './theme'

const SHEET_SIDE_WIDTH = '75%' as const
const SHEET_SIDE_MAX_WIDTH = 384
const sheetNarrowWidth = '60%'
const sheetNarrowMaxWidth = 280

interface SheetOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedSheetOpen = createContext<SheetOpen | null>(null)

type SheetSide = 'top' | 'right' | 'bottom' | 'left'
type SheetSize = 'default' | 'narrow'

const sheetCardLayer = 1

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
  },
  cardTop: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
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
  closeMark: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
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
  },
})

function readOpenFlag(
  passedOpen: boolean | undefined,
  storedOpen: boolean,
): boolean {
  const isControlled = passedOpen != null

  if (isControlled) {
    return passedOpen
  }

  return storedOpen
}

function useSheetOpen(): SheetOpen {
  const openFlags = useContext(sharedSheetOpen)

  const isMissingOpen = openFlags == null

  if (isMissingOpen) {
    throw new Error('Sheet parts must sit inside Sheet')
  }

  return openFlags
}

function pickCardLook(side: SheetSide): ViewStyle {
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

function readSheetCardStyle(
  side: SheetSide,
  size: SheetSize,
  style: StyleProp<ViewStyle>,
): StyleProp<ViewStyle> {
  const cardLook = pickCardLook(side)
  const isDefaultSize = size == 'default'

  if (isDefaultSize) {
    return [looks.card, cardLook, style]
  }

  const isAcrossTheEdge = isVerticalEdge(side)

  if (isAcrossTheEdge) {
    return [looks.card, cardLook, style]
  }

  return [looks.card, cardLook, looks.narrowSide, style]
}

interface SheetProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  entrance?: EntrancePreset
}

export function Sheet({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  entrance = 'rise',
}: SheetProps) {
  const [storedOpen, setStoredOpen] = useState(defaultOpen)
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

  const openFlags: SheetOpen = {
    isOpen,
    changeOpen,
  }

  return (
    <Entrance preset={entrance}>
      <sharedSheetOpen.Provider value={openFlags}>
        {children}
      </sharedSheetOpen.Provider>
    </Entrance>
  )
}

interface SheetTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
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

interface SheetCloseProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SheetClose({ children, style }: SheetCloseProps) {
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
        <Text style={looks.closeMark}>×</Text>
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

interface SheetPortalProps {
  children: ReactNode
}

export function SheetPortal({ children }: SheetPortalProps) {
  return children
}

interface SheetOverlayProps {
  style?: StyleProp<ViewStyle>
}

export function SheetOverlay({ style }: SheetOverlayProps) {
  const openFlags = useSheetOpen()

  function handleOverlayPress() {
    openFlags.changeOpen(false)
  }

  return (
    <Pressable onPress={handleOverlayPress} style={[looks.overlay, style]} />
  )
}

interface SheetCloseSlotProps {
  isShown: boolean
}

function SheetCloseSlot({ isShown }: SheetCloseSlotProps) {
  const isCloseHidden = isShown == false

  if (isCloseHidden) {
    return null
  }

  return <SheetClose style={looks.closeButton} />
}

interface SheetContentProps {
  children: ReactNode
  side?: SheetSide
  size?: SheetSize
  showCloseButton?: boolean
  style?: StyleProp<ViewStyle>
}

export function SheetContent({
  children,
  side = 'right',
  size = 'default',
  showCloseButton = true,
  style,
}: SheetContentProps) {
  const openFlags = useSheetOpen()
  const cardStyle = readSheetCardStyle(side, size, style)

  function handleRequestClose() {
    openFlags.changeOpen(false)
  }

  return (
    <SheetPortal>
      <Modal
        animationType="fade"
        transparent
        visible={openFlags.isOpen}
        onRequestClose={handleRequestClose}
      >
        <View style={looks.frame}>
          <SheetOverlay />

          <View style={cardStyle}>
            {children}

            <SheetCloseSlot isShown={showCloseButton} />
          </View>
        </View>
      </Modal>
    </SheetPortal>
  )
}

interface SheetHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SheetHeader({ children, style }: SheetHeaderProps) {
  return <View style={[looks.header, style]}>{children}</View>
}

interface SheetFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SheetFooter({ children, style }: SheetFooterProps) {
  return <View style={[looks.footer, style]}>{children}</View>
}

interface SheetTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function SheetTitle({ children, style }: SheetTitleProps) {
  return (
    <Text accessibilityRole="header" style={[looks.title, style]}>
      {children}
    </Text>
  )
}

interface SheetDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function SheetDescription({ children, style }: SheetDescriptionProps) {
  return <Text style={[looks.description, style]}>{children}</Text>
}
