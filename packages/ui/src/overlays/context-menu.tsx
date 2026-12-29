import {
  createContext,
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
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { useLooks } from '../design/design-provider'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from './floating-panel'
import {
  followContextMenu,
  readWindowPoint,
  type WindowPoint,
} from './floating-panel-page'
import { describePanelLooks, LEAST_MENU_WIDTH } from './panel-looks'
import { sharedCloseMenu } from './panel-menu'
import { PanelWords } from './panel-row'

export {
  MenuCheckboxItem as ContextMenuCheckboxItem,
  MenuGroup as ContextMenuGroup,
  MenuItem as ContextMenuItem,
  MenuLabel as ContextMenuLabel,
  MenuRadioGroup as ContextMenuRadioGroup,
  MenuRadioItem as ContextMenuRadioItem,
  MenuSeparator as ContextMenuSeparator,
  MenuShortcut as ContextMenuShortcut,
  MenuSub as ContextMenuSub,
  MenuSubContent as ContextMenuSubContent,
  MenuSubTrigger as ContextMenuSubTrigger,
} from './panel-menu'

interface MenuOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  triggerRef: RefObject<ViewInstance | null>
  pressPoint: WindowPoint | null
  openAt: (point: WindowPoint) => void
}

interface ContextMenuProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  entrance?: EntrancePreset
}

interface ContextMenuTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface ContextMenuContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ContextMenuPortalProps {
  children: ReactNode
}

export function ContextMenu({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  entrance,
}: ContextMenuProps) {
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
      <sharedMenuOpen.Provider
        value={{ isOpen, changeOpen, triggerRef, pressPoint, openAt }}
      >
        {children}
      </sharedMenuOpen.Provider>
    </Entrance>
  )
}

export function ContextMenuTrigger({
  children,
  label,
  style,
}: ContextMenuTriggerProps) {
  const { openAt, triggerRef } = useMenuOpen()

  const listen = useEffectEvent(function listen() {
    return followContextMenu({
      button: triggerRef.current,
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

export function ContextMenuContent({
  children,
  style,
}: ContextMenuContentProps) {
  const { rows } = useLooks(describePanelLooks)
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
      style={[rows, style]}
    >
      <sharedCloseMenu.Provider value={closeMenu}>
        {children}
      </sharedCloseMenu.Provider>
    </FloatingPanel>
  )
}

export function ContextMenuPortal({ children }: ContextMenuPortalProps) {
  return children
}

function useMenuOpen(): MenuOpen {
  const menuOpen = useContext(sharedMenuOpen)

  if (menuOpen == null) {
    throw new Error('Context menu parts must sit inside ContextMenu')
  }

  return menuOpen
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedMenuOpen = createContext<MenuOpen | null>(null)
