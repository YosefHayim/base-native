// How a menubar works. How it looks is in menubar.tsx.
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from 'react'
import {
  type KeyDownEvent,
  Platform,
  Pressable,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { splitPlace } from '../../motion/style-places'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import {
  followTriggerKeys,
  type WindowPoint,
} from '../../overlays/floating-panel/page'
import {
  findPressedButton,
  type PanelAlign,
} from '../../overlays/floating-panel/rules'
import { opensPanel, type SidewaysStep } from '../../overlays/panel-keys'
import { LEAST_MENU_WIDTH } from '../../overlays/panel-looks'
import { SharedCloseMenu } from '../../overlays/panel-menu'

interface BarTrigger {
  menuKey: string
  node: RefObject<ViewInstance | null>
}

interface BarShare {
  openMenuKey: string | null
  changeMenu: (menuKey: string | null) => void
  addTrigger: (trigger: BarTrigger) => () => void
  changeMenuAt: (point: WindowPoint) => void
  stepMenu: (step: SidewaysStep) => void
}

interface MenuShare {
  menuKey: string
  triggerRef: RefObject<ViewInstance | null>
}

export interface MenubarProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface MenubarMenuProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface MenubarTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface MenubarContentProps {
  children: ReactNode
  align?: PanelAlign
  alignOffset?: number
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const SharedBar = createContext<BarShare | null>(null)
const SharedMenu = createContext<MenuShare | null>(null)

export function MenubarRow({ children, style, entrance }: MenubarProps) {
  const isRightToLeft = useRightToLeft()
  const barRef = useRef<ViewInstance | null>(null)
  const triggers = useRef<BarTrigger[]>([])
  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null)

  const listen = useEffectEvent(function listen() {
    return followTriggerKeys({
      bar: barRef.current,
      triggerRole: 'menuitem',
      isRightToLeft,
    })
  })

  useEffect(function walkWithArrows() {
    return listen()
  }, [])

  function addTrigger(trigger: BarTrigger) {
    triggers.current.push(trigger)

    return function removeTrigger() {
      triggers.current = triggers.current.filter(function isOther(other) {
        return other != trigger
      })
    }
  }

  function changeMenuAt(point: WindowPoint) {
    const pressedTrigger = findPressedButton(triggers.current, point)

    if (pressedTrigger == null || pressedTrigger.menuKey == openMenuKey) {
      setOpenMenuKey(null)
      return
    }

    setOpenMenuKey(pressedTrigger.menuKey)
  }

  function stepMenu(step: SidewaysStep) {
    const keysInOrder = triggers.current.map(function readKey({ menuKey }) {
      return menuKey
    })

    if (step == 'back') {
      keysInOrder.reverse()
    }

    const openPlace = keysInOrder.findIndex(function isOpenMenu(menuKey) {
      return menuKey == openMenuKey
    })
    const nextPlace = (openPlace + 1) % keysInOrder.length

    setOpenMenuKey(keysInOrder[nextPlace] ?? null)
  }

  const barShare: BarShare = {
    openMenuKey,
    changeMenu: setOpenMenuKey,
    addTrigger,
    changeMenuAt,
    stepMenu,
  }

  const { place, look } = splitPlace(style)

  return (
    <Entrance preset={entrance} style={place}>
      <SharedBar value={barShare}>
        <View accessibilityRole="menubar" ref={barRef} style={look}>
          {children}
        </View>
      </SharedBar>
    </Entrance>
  )
}

export function MenubarSlot({ children, style }: MenubarMenuProps) {
  const menuKey = useId()
  const triggerRef = useRef<ViewInstance | null>(null)

  return (
    <SharedMenu value={{ menuKey, triggerRef }}>
      <View style={style}>{children}</View>
    </SharedMenu>
  )
}

interface MenubarButtonProps extends MenubarTriggerProps {
  look: StyleProp<ViewStyle>
  // Also while a finger is on it.
  openStyle: StyleProp<ViewStyle>
}

export function MenubarButton({
  children,
  style,
  look,
  openStyle,
}: MenubarButtonProps) {
  const { openMenuKey, changeMenu, addTrigger } = useBar()
  const { menuKey, triggerRef } = useMenu()
  const isOpen = openMenuKey == menuKey

  const joinBar = useEffectEvent(function joinBar() {
    return addTrigger({ menuKey, node: triggerRef })
  })

  useEffect(function standInBar() {
    return joinBar()
  }, [])

  function toggleMenu() {
    if (isOpen) {
      changeMenu(null)
      return
    }

    changeMenu(menuKey)
  }

  function openWithKeys(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (opensPanel(key) || key == ' ') {
      event.preventDefault()
      changeMenu(menuKey)
    }
  }

  return (
    <Pressable
      accessibilityRole="menuitem"
      aria-expanded={isOpen}
      aria-haspopup={pickMenuPopup()}
      onKeyDown={openWithKeys}
      onPress={toggleMenu}
      ref={triggerRef}
      style={function pickTriggerLook({ pressed }) {
        return [look, (isOpen || pressed) && openStyle, style]
      }}
    >
      {children}
    </Pressable>
  )
}

interface MenubarPanelProps extends MenubarContentProps {
  align: PanelAlign
  alignOffset: number
  sideOffset: number
}

export function MenubarPanel({
  children,
  align,
  alignOffset,
  sideOffset,
  style,
}: MenubarPanelProps) {
  const { openMenuKey, changeMenu, changeMenuAt, stepMenu } = useBar()
  const { menuKey, triggerRef } = useMenu()

  function closeMenu() {
    changeMenu(null)
  }

  return (
    <FloatingPanel
      align={align}
      alignShift={alignOffset}
      anchorRef={triggerRef}
      canShrink
      gap={sideOffset}
      isOpen={openMenuKey == menuKey}
      keys="menu"
      leastWidth={LEAST_MENU_WIDTH}
      onClose={closeMenu}
      onPressOutside={changeMenuAt}
      onSideways={stepMenu}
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

function useBar(): BarShare {
  const bar = useContext(SharedBar)

  if (bar == null) {
    throw new Error('Menubar parts must sit inside Menubar')
  }

  return bar
}

function useMenu(): MenuShare {
  const menu = useContext(SharedMenu)

  if (menu == null) {
    throw new Error('Menubar parts must sit inside MenubarMenu')
  }

  return menu
}
