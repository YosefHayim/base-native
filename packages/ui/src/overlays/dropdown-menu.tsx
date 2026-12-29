import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useRef,
} from 'react'
import {
  type KeyDownEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from './floating-panel'
import { PANEL_GAP } from './floating-panel-rules'
import { opensPanel } from './panel-keys'
import { describePanelLooks, LEAST_MENU_WIDTH } from './panel-looks'
import { sharedCloseMenu } from './panel-menu'
import { PanelWords } from './panel-row'

export {
  MenuCheckboxItem as DropdownMenuCheckboxItem,
  MenuGroup as DropdownMenuGroup,
  MenuItem as DropdownMenuItem,
  MenuLabel as DropdownMenuLabel,
  MenuRadioGroup as DropdownMenuRadioGroup,
  MenuRadioItem as DropdownMenuRadioItem,
  MenuSeparator as DropdownMenuSeparator,
  MenuShortcut as DropdownMenuShortcut,
  MenuSub as DropdownMenuSub,
  MenuSubContent as DropdownMenuSubContent,
  MenuSubTrigger as DropdownMenuSubTrigger,
} from './panel-menu'

interface MenuOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  triggerRef: RefObject<ViewInstance | null>
}

interface DropdownMenuProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface DropdownMenuPortalProps {
  children: ReactNode
}

interface DropdownMenuTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface DropdownMenuContentProps {
  children: ReactNode
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

export function DropdownMenu({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
  entrance,
}: DropdownMenuProps) {
  const looks = useLooks(describeLooks)
  const triggerRef = useRef<ViewInstance | null>(null)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  return (
    <Entrance preset={entrance}>
      <sharedMenuOpen.Provider value={{ isOpen, changeOpen, triggerRef }}>
        <View style={[looks.root, style]}>{children}</View>
      </sharedMenuOpen.Provider>
    </Entrance>
  )
}

export function DropdownMenuTrigger({
  children,
  label,
  style,
}: DropdownMenuTriggerProps) {
  const looks = useLooks(describeLooks)
  const { isOpen, changeOpen, triggerRef } = useMenuOpen()

  function openWithArrows(event: KeyDownEvent) {
    if (opensPanel(event.nativeEvent.key)) {
      event.preventDefault()
      changeOpen(true)
    }
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ expanded: isOpen }}
      aria-expanded={isOpen}
      aria-haspopup={pickMenuPopup()}
      onKeyDown={openWithArrows}
      onPress={function toggleMenu() {
        changeOpen(isOpen == false)
      }}
      ref={triggerRef}
      style={[looks.trigger, style]}
    >
      <PanelWords>{children}</PanelWords>
    </Pressable>
  )
}

function pickMenuPopup() {
  if (Platform.OS == 'web') {
    return 'menu'
  }

  return undefined
}

export function DropdownMenuContent({
  children,
  sideOffset = PANEL_GAP,
  style,
}: DropdownMenuContentProps) {
  const { rows } = useLooks(describePanelLooks)
  const { isOpen, changeOpen, triggerRef } = useMenuOpen()

  function closeMenu() {
    changeOpen(false)
  }

  return (
    <FloatingPanel
      anchorRef={triggerRef}
      canShrink
      gap={sideOffset}
      isOpen={isOpen}
      keys="menu"
      leastWidth={LEAST_MENU_WIDTH}
      onClose={closeMenu}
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

export function DropdownMenuPortal({ children }: DropdownMenuPortalProps) {
  return children
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    root: {
      alignItems: 'flex-start',
      flexDirection: 'column',
    },
    trigger: {
      alignSelf: 'flex-start',
      justifyContent: 'center',
      minHeight: design.controlHeight,
    },
  })

  return looks
}

function useMenuOpen(): MenuOpen {
  const menuOpen = useContext(sharedMenuOpen)

  if (menuOpen == null) {
    throw new Error('Dropdown menu parts must sit inside DropdownMenu')
  }

  return menuOpen
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedMenuOpen = createContext<MenuOpen | null>(null)

prepareLooks(describeLooks)
