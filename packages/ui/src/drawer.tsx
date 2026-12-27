import { createContext, type ReactNode, useContext } from 'react'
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
import { pickBarsLook, useModalRoom } from './modal-room'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useControlledOpen } from './use-controlled-open'

type DrawerDirection = 'top' | 'bottom' | 'left' | 'right'

interface DrawerShared {
  isOpen: boolean
  direction: DrawerDirection
  changeOpen: (nextOpen: boolean) => void
}

interface DrawerPlacement {
  frame: StyleProp<ViewStyle>
  card: StyleProp<ViewStyle>
}

interface DrawerProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  direction?: DrawerDirection
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface DrawerTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface DrawerPortalProps {
  children: ReactNode
}

interface DrawerCloseProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface DrawerOverlayProps {
  style?: StyleProp<ViewStyle>
}

interface DrawerContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface DrawerHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface DrawerFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface DrawerTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface DrawerDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function Drawer({
  open,
  defaultOpen = false,
  onOpenChange,
  direction = 'bottom',
  children,
  style,
  entrance = 'rise',
}: DrawerProps) {
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const drawerShared: DrawerShared = {
    isOpen,
    direction,
    changeOpen,
  }

  return (
    <Entrance preset={entrance} style={style}>
      <sharedDrawer.Provider value={drawerShared}>
        {children}
      </sharedDrawer.Provider>
    </Entrance>
  )
}

export function DrawerTrigger({ children, label, style }: DrawerTriggerProps) {
  const looks = useLooks(describeLooks)
  const drawerShared = useDrawer()

  function handleTriggerPress() {
    drawerShared.changeOpen(true)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={handleTriggerPress}
      style={[looks.pressable, style]}
    >
      {children}
    </Pressable>
  )
}

export function DrawerClose({ children, label, style }: DrawerCloseProps) {
  const looks = useLooks(describeLooks)
  const drawerShared = useDrawer()

  function handleClosePress() {
    drawerShared.changeOpen(false)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={handleClosePress}
      style={[looks.pressable, style]}
    >
      {children}
    </Pressable>
  )
}

export function DrawerOverlay({ style }: DrawerOverlayProps) {
  const looks = useLooks(describeLooks)
  const drawerShared = useDrawer()

  function handleOverlayPress() {
    drawerShared.changeOpen(false)
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleOverlayPress}
      style={[looks.overlay, style]}
    />
  )
}

function DrawerHandle() {
  const looks = useLooks(describeLooks)
  const drawerShared = useDrawer()
  const isNotBottom = drawerShared.direction != 'bottom'

  if (isNotBottom) {
    return null
  }

  return <View style={looks.handle} />
}

export function DrawerContent({ children, style }: DrawerContentProps) {
  const looks = useLooks(describeLooks)
  const drawerShared = useDrawer()
  const placement = pickDrawerPlacement(drawerShared.direction, looks)
  const room = useModalRoom()
  const barsLook = pickBarsLook(drawerShared.direction, room)

  function handleRequestClose() {
    drawerShared.changeOpen(false)
  }

  return (
    <Modal
      animationType="fade"
      navigationBarTranslucent={room.coversBars}
      onRequestClose={handleRequestClose}
      statusBarTranslucent={room.coversBars}
      transparent
      visible={drawerShared.isOpen}
    >
      <View style={[placement.frame, { paddingBottom: room.keyboard }]}>
        <DrawerOverlay />

        <View style={[looks.card, placement.card, barsLook, style]}>
          <DrawerHandle />
          {children}
        </View>
      </View>
    </Modal>
  )
}

export function DrawerHeader({ children, style }: DrawerHeaderProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.column, style]}>{children}</View>
}

export function DrawerFooter({ children, style }: DrawerFooterProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.column, style]}>{children}</View>
}

export function DrawerTitle({ children, style }: DrawerTitleProps) {
  const looks = useLooks(describeLooks)

  return (
    <Text accessibilityRole="header" style={[looks.title, style]}>
      {children}
    </Text>
  )
}

export function DrawerDescription({ children, style }: DrawerDescriptionProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.description, style]}>{children}</Text>
}

const drawerEdgeMaxHeight = '80%'
const drawerSideWidth = '75%'
const drawerSideMaxWidth = 384
const drawerEdgeMaxWidth = 560
const drawerHandleWidth = 100
const drawerHandleHeight = 8
const drawerHandleRadius = drawerHandleHeight / 2
const DESCRIPTION_LINE_HEIGHT = 21

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    overlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.scrim,
    },
    topFrame: {
      flex: 1,
      justifyContent: 'flex-start',
    },
    bottomFrame: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    startFrame: {
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'flex-start',
    },
    endFrame: {
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'flex-end',
    },
    card: {
      backgroundColor: theme.background,
      gap: theme.dialogGap,
      padding: theme.dialogPadding,
    },
    edgeCard: {
      maxHeight: drawerEdgeMaxHeight,
      maxWidth: drawerEdgeMaxWidth,
      width: '100%',
      alignSelf: 'center',
    },
    bottomCard: {
      borderTopEndRadius: theme.radiusExtraLarge,
      borderTopStartRadius: theme.radiusExtraLarge,
    },
    topCard: {
      borderBottomEndRadius: theme.radiusExtraLarge,
      borderBottomStartRadius: theme.radiusExtraLarge,
    },
    sideCard: {
      height: '100%',
      maxWidth: drawerSideMaxWidth,
      width: drawerSideWidth,
    },
    handle: {
      alignSelf: 'center',
      backgroundColor: theme.border,
      borderRadius: drawerHandleRadius,
      height: drawerHandleHeight,
      width: drawerHandleWidth,
    },
    column: {
      flexDirection: 'column',
      gap: theme.captionGap,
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
    pressable: {
      alignSelf: 'flex-start',
      justifyContent: 'center',
      minHeight: theme.controlHeight,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function useDrawer(): DrawerShared {
  const drawerShared = useContext(sharedDrawer)
  const isMissingDrawer = drawerShared == null

  if (isMissingDrawer) {
    throw new Error('Drawer parts must sit inside Drawer')
  }

  return drawerShared
}

function pickDrawerPlacement(
  direction: DrawerDirection,
  looks: Looks,
): DrawerPlacement {
  switch (direction) {
    case 'top':
      return {
        frame: looks.topFrame,
        card: [looks.edgeCard, looks.topCard],
      }

    case 'bottom':
      return {
        frame: looks.bottomFrame,
        card: [looks.edgeCard, looks.bottomCard],
      }

    case 'left':
      return {
        frame: looks.startFrame,
        card: looks.sideCard,
      }

    case 'right':
      return {
        frame: looks.endFrame,
        card: looks.sideCard,
      }
  }
}

export function DrawerPortal({ children }: DrawerPortalProps) {
  return children
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedDrawer = createContext<DrawerShared | null>(null)

prepareLooks(describeLooks)
