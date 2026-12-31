// How a dropdown menu works. How it looks is in dropdown-menu.tsx.
import { type ReactNode, useContext, useRef } from 'react'
import {
  type KeyDownEvent,
  Platform,
  Pressable,
  type StyleProp,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useControlledOpen } from '../../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { FloatingPanel } from '../floating-panel/floating-panel'
import { PANEL_GAP } from '../floating-panel/rules'
import { opensPanel } from '../panel-keys'
import { LEAST_MENU_WIDTH } from '../panel-looks'
import { SharedCloseMenu } from '../panel-menu'
import { type MenuOpen, SharedMenuOpen } from './open'

export interface DropdownMenuProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface DropdownMenuTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

export interface DropdownMenuContentProps {
  children: ReactNode
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

export function DropdownMenuState({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  entrance,
}: Omit<DropdownMenuProps, 'style'>) {
  const triggerRef = useRef<ViewInstance | null>(null)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  return (
    <Entrance preset={entrance}>
      <SharedMenuOpen value={{ isOpen, changeOpen, triggerRef }}>
        {children}
      </SharedMenuOpen>
    </Entrance>
  )
}

export function DropdownMenuOpener({
  children,
  label,
  style,
}: DropdownMenuTriggerProps) {
  const { isOpen, changeOpen, triggerRef } = useMenuOpen()

  function openWithArrows(event: KeyDownEvent) {
    if (opensPanel(event.nativeEvent.key)) {
      event.preventDefault()
      changeOpen(true)
    }
  }

  function toggleMenu() {
    changeOpen(isOpen == false)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-expanded={isOpen}
      aria-haspopup={pickMenuPopup()}
      onKeyDown={openWithArrows}
      onPress={toggleMenu}
      ref={triggerRef}
      style={style}
    >
      {children}
    </Pressable>
  )
}

export function DropdownMenuPanel({
  children,
  sideOffset = PANEL_GAP,
  style,
}: DropdownMenuContentProps) {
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
      style={style}
    >
      <SharedCloseMenu value={closeMenu}>{children}</SharedCloseMenu>
    </FloatingPanel>
  )
}

function pickMenuPopup() {
  if (Platform.OS == 'web') {
    return 'menu'
  }

  return undefined
}

function useMenuOpen(): MenuOpen {
  const menuOpen = useContext(SharedMenuOpen)

  if (menuOpen == null) {
    throw new Error('Dropdown menu parts must sit inside DropdownMenu')
  }

  return menuOpen
}
