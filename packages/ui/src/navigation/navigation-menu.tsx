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
import { prepareStyles, useStyles } from '../design/design-provider'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useRowHeight } from '../hooks/use-row-height'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { CAN_LEAVE_PAGE_ALIVE, FloatingPanel } from '../overlays/floating-panel'
import {
  followTriggerKeys,
  type WindowPoint,
} from '../overlays/floating-panel-page'
import { findPressedButton } from '../overlays/floating-panel-rules'
import { describePanelLooks, drawRowRing } from '../overlays/panel-looks'
import { Text } from '../words-and-labels/text'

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
  const styles = useStyles(createStyles)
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
      <SharedNavigationMenu value={sharedMenu}>
        <View style={[styles.root, style]}>
          {children}
          {viewport && <NavigationMenuViewport />}
        </View>
      </SharedNavigationMenu>
    </Entrance>
  )
}

export function NavigationMenuList({
  children,
  style,
}: NavigationMenuListProps) {
  const styles = useStyles(createStyles)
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
    <View collapsable={false} ref={listRef} style={[styles.list, style]}>
      {children}
    </View>
  )
}

export function NavigationMenuItem({
  children,
  value: sectionName,
  style,
}: NavigationMenuItemProps) {
  const styles = useStyles(createStyles)
  const triggerRef = useRef<ViewInstance | null>(null)

  return (
    <SharedSection value={{ sectionName, triggerRef }}>
      <View style={[styles.section, style]}>{children}</View>
    </SharedSection>
  )
}

export function NavigationMenuTrigger({
  children,
  style,
}: NavigationMenuTriggerProps) {
  const styles = useStyles(createStyles)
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
        return [styles.trigger, (pressed || isOpen) && styles.pointed, style]
      }}
    >
      <MenuWords style={styles.triggerLabel}>{children}</MenuWords>
      <View style={isOpen && styles.chevronOpen}>
        <ChevronDownIcon width={16} />
      </View>
    </Pressable>
  )
}

export function NavigationMenuContent({
  children,
  style,
}: NavigationMenuContentProps) {
  const styles = useStyles(createStyles)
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
      style={[styles.links, style]}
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
  const styles = useStyles(createStyles)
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

        return [
          styles.link,
          { minHeight: rowHeight },
          isMarked && styles.pointed,
          style,
        ]
      }}
    >
      <MenuWords style={styles.linkLabel}>{children}</MenuWords>
    </Pressable>
  )
}

export function NavigationMenuIndicator({
  style,
}: NavigationMenuIndicatorProps) {
  const styles = useStyles(createStyles)
  const { openName } = useNavigationMenu()
  const section = useContext(SharedSection)
  let isShown = openName != null

  if (section != null) {
    isShown = openName == section.sectionName
  }

  if (isShown == false) {
    return null
  }

  return <View accessible={false} style={[styles.indicator, style]} />
}

export function NavigationMenuViewport({
  children,
  style,
}: NavigationMenuViewportProps) {
  const styles = useStyles(createStyles)
  const { surface } = useStyles(describePanelLooks)
  const menu = useNavigationMenu()
  const { openName, isViewportShown } = menu
  let panel: SectionPanel | undefined

  if (openName != null && isViewportShown) {
    panel = menu.panels[openName]
  }

  if (panel == null && children != null) {
    return <View style={[surface, styles.idle, style]}>{children}</View>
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
      style={[styles.links, style, panel?.panelStyle]}
    >
      {children}
      {panel?.children}
    </FloatingPanel>
  )
}

const PANEL_MIN_WIDTH = 200

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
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

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const SharedNavigationMenu = createContext<NavigationMenuShared | null>(null)
const SharedSection = createContext<NavigationMenuSection | null>(null)

prepareStyles(createStyles)
