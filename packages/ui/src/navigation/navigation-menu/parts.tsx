// How a navigation menu works. How it looks is in navigation-menu.tsx.
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Pressable,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useRowHeight } from '../../hooks/use-row-height'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { splitPlace } from '../../motion/style-places'
import {
  CAN_LEAVE_PAGE_ALIVE,
  FloatingPanel,
} from '../../overlays/floating-panel/floating-panel'
import {
  followTriggerKeys,
  type WindowPoint,
} from '../../overlays/floating-panel/page'
import { findPressedButton } from '../../overlays/floating-panel/rules'

export interface NavigationMenuProps {
  children: ReactNode
  viewport?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface NavigationMenuPartProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface NavigationMenuItemProps extends NavigationMenuPartProps {
  value: string
}

export interface NavigationMenuLinkProps extends NavigationMenuPartProps {
  active?: boolean
  onPress?: () => void
}

export interface NavigationMenuViewportProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SectionPanel {
  children: ReactNode
  panelStyle: StyleProp<ViewStyle> | undefined
}

type SectionPanels = Readonly<Record<string, SectionPanel>>

interface SectionTrigger {
  sectionName: string
  node: RefObject<ViewInstance | null>
}

interface NavigationMenuShared {
  addTrigger: (trigger: SectionTrigger) => () => void
  changeSectionAt: (point: WindowPoint) => void
  close: () => void
  forgetPanel: (sectionName: string) => void
  isViewportShown: boolean
  listRef: RefObject<ViewInstance | null>
  openName: string | null
  openTriggerRef: RefObject<ViewInstance | null>
  panels: SectionPanels
  rememberPanel: (sectionName: string, panel: SectionPanel) => void
  toggleSection: (sectionName: string) => void
}

interface NavigationMenuSection {
  sectionName: string
  triggerRef: RefObject<ViewInstance | null>
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const SharedNavigationMenu = createContext<NavigationMenuShared | null>(null)
const SharedSection = createContext<NavigationMenuSection | null>(null)

interface MenuRootProps extends NavigationMenuProps {
  viewport: boolean
  // The panel under the list, when the menu has one for all sections.
  viewportPanel: ReactNode
}

export function MenuRoot({
  children,
  viewport,
  viewportPanel,
  style,
  entrance,
}: MenuRootProps) {
  const listRef = useRef<ViewInstance | null>(null)
  const openTriggerRef = useRef<ViewInstance | null>(null)
  const triggers = useRef<SectionTrigger[]>([])
  const [openName, setOpenName] = useState<string | null>(null)
  const [panels, setPanels] = useState<SectionPanels>({})

  function close() {
    setOpenName(null)
  }

  function toggleSection(sectionName: string) {
    if (openName == sectionName) {
      close()
      return
    }

    setOpenName(sectionName)
  }

  function addTrigger(trigger: SectionTrigger) {
    triggers.current.push(trigger)

    return function removeTrigger() {
      triggers.current = triggers.current.filter(function isOther(other) {
        return other != trigger
      })
    }
  }

  // Where the panel has a window of its own, one press still opens the next.
  function changeSectionAt(point: WindowPoint) {
    const pressedTrigger = findPressedButton(triggers.current, point)

    if (pressedTrigger == null) {
      close()
      return
    }

    openTriggerRef.current = pressedTrigger.node.current
    toggleSection(pressedTrigger.sectionName)
  }

  function rememberPanel(sectionName: string, panel: SectionPanel) {
    setPanels(function keepPanel(knownPanels) {
      const knownPanel = knownPanels[sectionName]
      const isSamePanel =
        knownPanel?.children == panel.children &&
        knownPanel?.panelStyle == panel.panelStyle

      if (knownPanel != null && isSamePanel) {
        return knownPanels
      }

      return { ...knownPanels, [sectionName]: panel }
    })
  }

  function forgetPanel(sectionName: string) {
    setPanels(function dropPanel(knownPanels) {
      const { [sectionName]: _dropped, ...otherPanels } = knownPanels

      return otherPanels
    })
  }

  const sharedMenu: NavigationMenuShared = {
    addTrigger,
    changeSectionAt,
    close,
    forgetPanel,
    isViewportShown: viewport,
    listRef,
    openName,
    openTriggerRef,
    panels,
    rememberPanel,
    toggleSection,
  }

  const { place, look } = splitPlace(style)

  return (
    <Entrance preset={entrance} style={place}>
      <SharedNavigationMenu value={sharedMenu}>
        <View style={look}>
          {children}
          {viewport && viewportPanel}
        </View>
      </SharedNavigationMenu>
    </Entrance>
  )
}

export function MenuList({ children, style }: NavigationMenuPartProps) {
  const isRightToLeft = useRightToLeft()
  const { listRef } = useNavigationMenu()

  const listen = useEffectEvent(function listen() {
    return followTriggerKeys({
      bar: listRef.current,
      triggerRole: 'button',
      isRightToLeft,
    })
  })

  useEffect(function walkWithArrows() {
    return listen()
  }, [])

  return (
    <View collapsable={false} ref={listRef} style={style}>
      {children}
    </View>
  )
}

export function MenuSection({
  children,
  value: sectionName,
  style,
}: NavigationMenuItemProps) {
  const triggerRef = useRef<ViewInstance | null>(null)

  return (
    <SharedSection value={{ sectionName, triggerRef }}>
      <View style={style}>{children}</View>
    </SharedSection>
  )
}

interface SectionButtonProps extends NavigationMenuPartProps {
  look: StyleProp<ViewStyle>
  // Also while a finger is on it.
  openStyle: StyleProp<ViewStyle>
  // What the button shows.
  renderFace: (isOpen: boolean) => ReactNode
}

export function SectionButton({
  style,
  look,
  openStyle,
  renderFace,
}: Omit<SectionButtonProps, 'children'>) {
  const { openName, openTriggerRef, toggleSection, ...menu } =
    useNavigationMenu()
  const { sectionName, triggerRef } = useSection()
  const isOpen = openName == sectionName

  const joinMenu = useEffectEvent(function joinMenu() {
    return menu.addTrigger({ sectionName, node: triggerRef })
  })

  useEffect(function standInMenu() {
    return joinMenu()
  }, [])

  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={isOpen}
      onPress={function pressSection() {
        openTriggerRef.current = triggerRef.current
        toggleSection(sectionName)
      }}
      ref={triggerRef}
      style={function pickTriggerLook({ pressed }) {
        return [look, (pressed || isOpen) && openStyle, style]
      }}
    >
      {renderFace(isOpen)}
    </Pressable>
  )
}

interface SectionContentProps extends NavigationMenuPartProps {
  panelLook: StyleProp<ViewStyle>
  leastWidth: number
}

// Hands its links to the one panel of the menu, or floats in a panel of its own.
export function SectionContent({
  children,
  style,
  panelLook,
  leastWidth,
}: SectionContentProps) {
  const { sectionName, triggerRef } = useSection()
  const { close, isViewportShown, openName, ...menu } = useNavigationMenu()

  const forgetPanel = useEffectEvent(menu.forgetPanel)

  useLayoutEffect(
    function forgetPanelOnUnmount() {
      return function forgetThisPanel() {
        forgetPanel(sectionName)
      }
    },
    [sectionName],
  )

  useLayoutEffect(function handPanelToViewport() {
    if (isViewportShown) {
      menu.rememberPanel(sectionName, { children, panelStyle: style })
    }
  })

  if (isViewportShown) {
    return null
  }

  return (
    <FloatingPanel
      anchorRef={triggerRef}
      isOpen={openName == sectionName}
      isPageAlive={CAN_LEAVE_PAGE_ALIVE}
      keys="links"
      leastWidth={leastWidth}
      onClose={close}
      onPressOutside={menu.changeSectionAt}
      style={[panelLook, style]}
    >
      {children}
    </FloatingPanel>
  )
}

interface MenuLinkProps extends NavigationMenuLinkProps {
  look: StyleProp<ViewStyle>
  // While a finger or a pointer is on it, and on the page people are on.
  markedStyle: StyleProp<ViewStyle>
}

export function MenuLink({
  children,
  active = false,
  onPress,
  style,
  look,
  markedStyle,
}: MenuLinkProps) {
  const rowHeight = useRowHeight()
  const { close } = useNavigationMenu()
  const [isPointed, setIsPointed] = useState(false)

  function mark() {
    setIsPointed(true)
  }

  function dropMark() {
    setIsPointed(false)
  }

  function follow() {
    onPress?.()
    close()
  }

  return (
    <Pressable
      accessibilityRole="link"
      aria-selected={active}
      onBlur={dropMark}
      onFocus={mark}
      onHoverIn={mark}
      onHoverOut={dropMark}
      onPress={follow}
      style={function pickLinkLook({ pressed }) {
        const isMarked = pressed || isPointed || active

        return [look, { minHeight: rowHeight }, isMarked && markedStyle, style]
      }}
    >
      {children}
    </Pressable>
  )
}

// Under one section, or under the whole list while any section is open.
export function MenuIndicator({ style }: { style: StyleProp<ViewStyle> }) {
  const { openName } = useNavigationMenu()
  const section = useContext(SharedSection)
  let isShown = openName != null

  if (section != null) {
    isShown = openName == section.sectionName
  }

  if (isShown == false) {
    return null
  }

  return <View accessible={false} style={style} />
}

interface MenuViewportProps extends NavigationMenuViewportProps {
  panelLook: StyleProp<ViewStyle>
  // What the viewport looks like with something of its own and no open section.
  idleStyle: StyleProp<ViewStyle>
  leastWidth: number
}

export function MenuViewport({
  children,
  style,
  panelLook,
  idleStyle,
  leastWidth,
}: MenuViewportProps) {
  const menu = useNavigationMenu()
  const { openName, isViewportShown } = menu
  let panel: SectionPanel | undefined

  if (openName != null && isViewportShown) {
    panel = menu.panels[openName]
  }

  if (panel == null && children != null) {
    return <View style={[idleStyle, style]}>{children}</View>
  }

  return (
    <FloatingPanel
      anchorRef={menu.listRef}
      isOpen={panel != null}
      isPageAlive={CAN_LEAVE_PAGE_ALIVE}
      key={openName}
      keys="links"
      leastWidth={leastWidth}
      onClose={menu.close}
      onPressOutside={menu.changeSectionAt}
      openerRef={menu.openTriggerRef}
      style={[panelLook, style, panel?.panelStyle]}
    >
      {children}
      {panel?.children}
    </FloatingPanel>
  )
}

function useNavigationMenu(): NavigationMenuShared {
  const menu = useContext(SharedNavigationMenu)

  if (menu == null) {
    throw new Error('Navigation menu parts need to sit inside NavigationMenu')
  }

  return menu
}

function useSection(): NavigationMenuSection {
  const section = useContext(SharedSection)

  if (section == null) {
    throw new Error(
      'Navigation menu parts need to sit inside NavigationMenuItem',
    )
  }

  return section
}
