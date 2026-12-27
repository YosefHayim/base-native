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
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { FloatingPanel } from './floating-panel'
import { followTriggerKeys, type WindowPoint } from './floating-panel-page'
import { PANEL_GAP, type PanelAlign } from './floating-panel-rules'
import { useIsRightToLeft } from './moving-marker'
import { opensPanel, type SidewaysStep } from './panel-keys'
import { describePanelLooks, LEAST_MENU_WIDTH } from './panel-looks'
import { sharedCloseMenu } from './panel-menu'
import { PanelWords } from './panel-row'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export {
  MenuCheckboxItem as MenubarCheckboxItem,
  MenuGroup as MenubarGroup,
  MenuItem as MenubarItem,
  MenuLabel as MenubarLabel,
  MenuRadioGroup as MenubarRadioGroup,
  MenuRadioItem as MenubarRadioItem,
  MenuSeparator as MenubarSeparator,
  MenuShortcut as MenubarShortcut,
  MenuSub as MenubarSub,
  MenuSubContent as MenubarSubContent,
  MenuSubTrigger as MenubarSubTrigger,
} from './panel-menu'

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

interface MenubarProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface MenubarPortalProps {
  children: ReactNode
}

interface MenubarMenuProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MenubarTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MenubarContentProps {
  children: ReactNode
  align?: PanelAlign
  alignOffset?: number
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

export function Menubar({ children, style, entrance = 'rise' }: MenubarProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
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

  // The open panel covers the bar, so a press on the next menu lands beside it.
  function changeMenuAt(point: WindowPoint) {
    const pressedTrigger = triggers.current.find(function isPressed({ node }) {
      return node.current != null && holdsPoint(node.current, point)
    })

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

  return (
    <Entrance preset={entrance}>
      <sharedBar.Provider value={barShare}>
        <View
          accessibilityRole="menubar"
          ref={barRef}
          style={[looks.bar, style]}
        >
          {children}
        </View>
      </sharedBar.Provider>
    </Entrance>
  )
}

function holdsPoint(node: ViewInstance, point: WindowPoint) {
  const { left, top, right, bottom } = node.getBoundingClientRect()

  return (
    point.left >= left &&
    point.left <= right &&
    point.top >= top &&
    point.top <= bottom
  )
}

export function MenubarMenu({ children, style }: MenubarMenuProps) {
  const looks = useLooks(describeLooks)
  const menuKey = useId()
  const triggerRef = useRef<ViewInstance | null>(null)

  return (
    <sharedMenu.Provider value={{ menuKey, triggerRef }}>
      <View style={[looks.menu, style]}>{children}</View>
    </sharedMenu.Provider>
  )
}

export function MenubarTrigger({ children, style }: MenubarTriggerProps) {
  const looks = useLooks(describeLooks)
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
      accessibilityState={{ expanded: isOpen }}
      aria-expanded={isOpen}
      aria-haspopup={pickMenuPopup()}
      onKeyDown={openWithKeys}
      onPress={toggleMenu}
      ref={triggerRef}
      style={function pickTriggerLook({ pressed }) {
        return [looks.trigger, (isOpen || pressed) && looks.triggerOpen, style]
      }}
    >
      <PanelWords style={looks.triggerWords}>{children}</PanelWords>
    </Pressable>
  )
}

function pickMenuPopup() {
  if (Platform.OS == 'web') {
    return 'menu'
  }

  return undefined
}

export function MenubarContent({
  children,
  align = 'start',
  alignOffset = -BAR_EDGE,
  sideOffset = PANEL_GAP + BAR_EDGE,
  style,
}: MenubarContentProps) {
  const { rows } = useLooks(describePanelLooks)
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
      style={[rows, style]}
    >
      <sharedCloseMenu.Provider value={closeMenu}>
        {children}
      </sharedCloseMenu.Provider>
    </FloatingPanel>
  )
}

export function MenubarPortal({ children }: MenubarPortalProps) {
  return children
}

const BAR_INSET = 2
const BAR_BORDER_WIDTH = 1

// The panel keeps its distance to the bar and not to the word in it.
const BAR_EDGE = BAR_INSET + BAR_BORDER_WIDTH

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    bar: {
      alignItems: 'stretch',
      backgroundColor: theme.background,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      borderWidth: BAR_BORDER_WIDTH,
      flexDirection: 'row',
      gap: BAR_INSET,
      height: theme.controlHeight,
      padding: BAR_INSET,
    },
    menu: {
      justifyContent: 'center',
    },
    trigger: {
      borderRadius: theme.radiusMedium,
      justifyContent: 'center',
      paddingHorizontal: theme.buttonPaddingExtraSmall,
      paddingVertical: theme.captionGap,
    },
    triggerOpen: {
      backgroundColor: theme.accent,
    },
    triggerWords: {
      fontWeight: '500',
    },
  })

  return looks
}

function useBar(): BarShare {
  const bar = useContext(sharedBar)

  if (bar == null) {
    throw new Error('Menubar parts must sit inside Menubar')
  }

  return bar
}

function useMenu(): MenuShare {
  const menu = useContext(sharedMenu)

  if (menu == null) {
    throw new Error('Menubar parts must sit inside MenubarMenu')
  }

  return menu
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedBar = createContext<BarShare | null>(null)
const sharedMenu = createContext<MenuShare | null>(null)

prepareLooks(describeLooks)
