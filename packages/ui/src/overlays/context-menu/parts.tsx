// How a context menu works. How it looks is in context-menu.tsx.
import {
  cloneElement,
  createContext,
  isValidElement,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  Pressable,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useControlledOpen } from '../../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { FloatingPanel } from '../floating-panel/floating-panel'
import {
  followContextMenu,
  readWindowPoint,
  type WindowPoint,
} from '../floating-panel/page'
import { LEAST_MENU_WIDTH } from '../panel-looks'
import { SharedCloseMenu } from '../panel-menu'
import { PanelWords } from '../panel-row'

export interface ContextMenuContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MenuOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  triggerRef: RefObject<ViewInstance | null>
  pressPoint: WindowPoint | null
  openAt: (point: WindowPoint) => void
}

interface LongPressable {
  onLongPress?: (event: GestureResponderEvent) => void
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const SharedMenuOpen = createContext<MenuOpen | null>(null)

export function ContextMenu({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  entrance,
}: {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  entrance?: EntrancePreset
}) {
  const triggerRef = useRef<ViewInstance | null>(null)
  const [pressPoint, setPressPoint] = useState<WindowPoint | null>(null)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  function openAt(point: WindowPoint) {
    setPressPoint(point)
    changeOpen(true)
  }

  return (
    <Entrance preset={entrance}>
      <SharedMenuOpen
        value={{ isOpen, changeOpen, triggerRef, pressPoint, openAt }}
      >
        {children}
      </SharedMenuOpen>
    </Entrance>
  )
}

export function ContextMenuTrigger({
  children,
  asChild = false,
  label,
  style,
}: {
  children: ReactNode
  // The child is the control, such as a row that opens on a press. It has to be
  // something that takes onLongPress, such as a Pressable or a Button.
  asChild?: boolean
  label?: string
  style?: StyleProp<ViewStyle>
}) {
  const { openAt, triggerRef } = useMenuOpen()

  const listen = useEffectEvent(function listen() {
    return followContextMenu({
      button: triggerRef.current,
      opensByEnter: asChild == false,
      onOpen: function openMenu(point) {
        openAt(point)
      },
    })
  })

  useEffect(function openLikeAComputer() {
    return listen()
  }, [])

  function openAtFinger({ nativeEvent }: GestureResponderEvent) {
    openAt(readWindowPoint(nativeEvent))
  }

  if (asChild) {
    if (isValidElement<LongPressable>(children) == false) {
      throw new Error('ContextMenuTrigger asChild needs one element inside')
    }

    return (
      <View collapsable={false} ref={triggerRef} style={style}>
        {cloneElement(children, { onLongPress: openAtFinger })}
      </View>
    )
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onLongPress={openAtFinger}
      ref={triggerRef}
      style={style}
    >
      <PanelWords>{children}</PanelWords>
    </Pressable>
  )
}

// The menu itself, where the finger or the mouse was.
export function ContextMenuPanel({ children, style }: ContextMenuContentProps) {
  const { isOpen, changeOpen, triggerRef, pressPoint } = useMenuOpen()

  function closeMenu() {
    changeOpen(false)
  }

  return (
    <FloatingPanel
      anchorRef={triggerRef}
      canShrink
      gap={0}
      isOpen={isOpen}
      keys="menu"
      leastWidth={LEAST_MENU_WIDTH}
      onClose={closeMenu}
      pressPoint={pressPoint}
      role="menu"
      scrolls
      style={style}
    >
      <SharedCloseMenu value={closeMenu}>{children}</SharedCloseMenu>
    </FloatingPanel>
  )
}

function useMenuOpen(): MenuOpen {
  const menuOpen = useContext(SharedMenuOpen)

  if (menuOpen == null) {
    throw new Error('Context menu parts must sit inside ContextMenu')
  }

  return menuOpen
}
