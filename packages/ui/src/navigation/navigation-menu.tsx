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
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useRowHeight } from '../hooks/use-row-height'
import { ChevronDownMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { useIsRightToLeft } from '../motion/moving-marker'
import { CAN_LEAVE_PAGE_ALIVE, FloatingPanel } from '../overlays/floating-panel'
import {
  followTriggerKeys,
  type WindowPoint,
} from '../overlays/floating-panel-page'
import { findPressedButton } from '../overlays/floating-panel-rules'
import { describePanelLooks, drawRowRing } from '../overlays/panel-looks'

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

interface MenuWordsProps {
  children: ReactNode
  style: TextStyle
}

interface NavigationMenuProps {
  children: ReactNode
  viewport?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface NavigationMenuListProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface NavigationMenuItemProps {
  children: ReactNode
  value: string
  style?: StyleProp<ViewStyle>
}

interface NavigationMenuTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface NavigationMenuContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface NavigationMenuLinkProps {
  children: ReactNode
  active?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface NavigationMenuIndicatorProps {
  style?: StyleProp<ViewStyle>
}

interface NavigationMenuViewportProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

function MenuWords({ children, style }: MenuWordsProps) {
  if (typeof children == 'string') {
    return <Text style={style}>{children}</Text>
  }

  return children
}

export function NavigationMenu({
  children,
  viewport = true,
  style,
  entrance,
}: NavigationMenuProps) {
  const looks = useLooks(describeLooks)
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

  return (
    <Entrance preset={entrance}>
      <sharedNavigationMenu.Provider value={sharedMenu}>
        <View style={[looks.root, style]}>
          {children}
          {viewport && <NavigationMenuViewport />}
        </View>
      </sharedNavigationMenu.Provider>
    </Entrance>
  )
}

export function NavigationMenuList({
  children,
  style,
}: NavigationMenuListProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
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
    <View collapsable={false} ref={listRef} style={[looks.list, style]}>
      {children}
    </View>
  )
}

export function NavigationMenuItem({
  children,
  value: sectionName,
  style,
}: NavigationMenuItemProps) {
  const looks = useLooks(describeLooks)
  const triggerRef = useRef<ViewInstance | null>(null)

  return (
    <sharedSection.Provider value={{ sectionName, triggerRef }}>
      <View style={[looks.section, style]}>{children}</View>
    </sharedSection.Provider>
  )
}

export function NavigationMenuTrigger({
  children,
  style,
}: NavigationMenuTriggerProps) {
  const looks = useLooks(describeLooks)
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
      accessibilityState={{ expanded: isOpen }}
      aria-expanded={isOpen}
      onPress={function pressSection() {
        openTriggerRef.current = triggerRef.current
        toggleSection(sectionName)
      }}
      ref={triggerRef}
      style={function pickTriggerLook({ pressed }) {
        return [looks.trigger, (pressed || isOpen) && looks.pointed, style]
      }}
    >
      <MenuWords style={looks.triggerLabel}>{children}</MenuWords>
      <View style={isOpen && looks.chevronOpen}>
        <ChevronDownMark />
      </View>
    </Pressable>
  )
}

export function NavigationMenuContent({
  children,
  style,
}: NavigationMenuContentProps) {
  const looks = useLooks(describeLooks)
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
      leastWidth={PANEL_MIN_WIDTH}
      onClose={close}
      onPressOutside={menu.changeSectionAt}
      style={[looks.links, style]}
    >
      {children}
    </FloatingPanel>
  )
}

export function NavigationMenuLink({
  children,
  active = false,
  onPress,
  style,
}: NavigationMenuLinkProps) {
  const looks = useLooks(describeLooks)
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
      accessibilityState={{ selected: active }}
      onBlur={dropMark}
      onFocus={mark}
      onHoverIn={mark}
      onHoverOut={dropMark}
      onPress={follow}
      style={function pickLinkLook({ pressed }) {
        const isMarked = pressed || isPointed || active

        return [
          looks.link,
          { minHeight: rowHeight },
          isMarked && looks.pointed,
          style,
        ]
      }}
    >
      <MenuWords style={looks.linkLabel}>{children}</MenuWords>
    </Pressable>
  )
}

export function NavigationMenuIndicator({
  style,
}: NavigationMenuIndicatorProps) {
  const looks = useLooks(describeLooks)
  const { openName } = useNavigationMenu()
  const section = useContext(sharedSection)
  let isShown = openName != null

  if (section != null) {
    isShown = openName == section.sectionName
  }

  if (isShown == false) {
    return null
  }

  return <View accessible={false} style={[looks.indicator, style]} />
}

export function NavigationMenuViewport({
  children,
  style,
}: NavigationMenuViewportProps) {
  const looks = useLooks(describeLooks)
  const { surface } = useLooks(describePanelLooks)
  const menu = useNavigationMenu()
  const { openName, isViewportShown } = menu
  let panel: SectionPanel | undefined

  if (openName != null && isViewportShown) {
    panel = menu.panels[openName]
  }

  if (panel == null && children != null) {
    return <View style={[surface, looks.idle, style]}>{children}</View>
  }

  return (
    <FloatingPanel
      anchorRef={menu.listRef}
      isOpen={panel != null}
      isPageAlive={CAN_LEAVE_PAGE_ALIVE}
      key={openName}
      keys="links"
      leastWidth={PANEL_MIN_WIDTH}
      onClose={menu.close}
      onPressOutside={menu.changeSectionAt}
      openerRef={menu.openTriggerRef}
      style={[looks.links, style, panel?.panelStyle]}
    >
      {children}
      {panel?.children}
    </FloatingPanel>
  )
}

const PANEL_MIN_WIDTH = 200

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    root: {
      alignItems: 'flex-start',
      flexDirection: 'column',
    },
    list: {
      alignItems: 'flex-start',
      flexDirection: 'row',
      gap: design.actionGap,
    },
    section: {
      alignItems: 'flex-start',
      flexDirection: 'column',
    },
    trigger: {
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      flexDirection: 'row',
      gap: design.actionGap,
      height: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    pointed: {
      backgroundColor: design.accent,
    },
    triggerLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    chevronOpen: {
      transform: [{ rotate: '180deg' }],
    },
    idle: {
      minWidth: PANEL_MIN_WIDTH,
      marginTop: design.actionGap,
    },
    links: {
      flexDirection: 'column',
      gap: 2,
      padding: design.captionGap,
    },
    link: {
      alignSelf: 'stretch',
      borderRadius: design.radiusMedium,
      justifyContent: 'center',
      ...drawRowRing(design),
      paddingHorizontal: design.actionGap,
      paddingVertical: design.captionGap,
    },
    linkLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    indicator: {
      alignSelf: 'flex-start',
      backgroundColor: design.border,
      height: design.switchInset,
      marginTop: design.switchInset,
      width: design.controlHeight,
    },
  })

  return looks
}

function useNavigationMenu(): NavigationMenuShared {
  const menu = useContext(sharedNavigationMenu)

  if (menu == null) {
    throw new Error('Navigation menu parts need to sit inside NavigationMenu')
  }

  return menu
}

function useSection(): NavigationMenuSection {
  const section = useContext(sharedSection)

  if (section == null) {
    throw new Error(
      'Navigation menu parts need to sit inside NavigationMenuItem',
    )
  }

  return section
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedNavigationMenu = createContext<NavigationMenuShared | null>(null)
const sharedSection = createContext<NavigationMenuSection | null>(null)

prepareLooks(describeLooks)
