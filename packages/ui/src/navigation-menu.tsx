import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { ChevronDownMark } from './marks'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

interface NavigationMenuFace {
  pressed: boolean
}

interface NavigationMenuPanel {
  children: ReactNode
  panelStyle: StyleProp<ViewStyle> | undefined
}

type NavigationMenuPanels = Record<string, NavigationMenuPanel>

interface RememberedPanel {
  children: ReactNode
  panelStyle: StyleProp<ViewStyle> | undefined
  sectionName: string
}

interface NavigationMenuShared {
  forgetPanel: (sectionName: string) => void
  isViewportShown: boolean
  openName: string | null
  panels: NavigationMenuPanels
  rememberPanel: (panel: RememberedPanel) => void
  toggleSection: (sectionName: string) => void
}

interface NavigationMenuSection {
  sectionName: string
}

interface NavigationMenuWordsProps {
  children: ReactNode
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

interface SectionIndicatorProps {
  indicatorStyle: StyleProp<ViewStyle> | undefined
  sectionName: string
}

interface MenuIndicatorProps {
  indicatorStyle: StyleProp<ViewStyle> | undefined
}

function showIdleViewport(
  children: ReactNode,
  viewportStyle: StyleProp<ViewStyle> | undefined,
  looks: Looks,
) {
  const isChildrenMissing = children == null

  if (isChildrenMissing) {
    return null
  }

  return <View style={[looks.panel, viewportStyle]}>{children}</View>
}

function NavigationMenuTriggerLabel({ children }: NavigationMenuWordsProps) {
  const looks = useLooks(describeLooks)
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.triggerLabel}>{children}</Text>
  }

  return children
}

function NavigationMenuLinkLabel({ children }: NavigationMenuWordsProps) {
  const looks = useLooks(describeLooks)
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.linkLabel}>{children}</Text>
  }

  return children
}

function SectionNavigationMenuIndicator({
  indicatorStyle,
  sectionName,
}: SectionIndicatorProps) {
  const looks = useLooks(describeLooks)
  const menu = useNavigationMenu()

  const isSectionClosed = menu.openName != sectionName

  if (isSectionClosed) {
    return null
  }

  return <View accessible={false} style={[looks.indicator, indicatorStyle]} />
}

function MenuNavigationMenuIndicator({ indicatorStyle }: MenuIndicatorProps) {
  const looks = useLooks(describeLooks)
  const menu = useNavigationMenu()

  const isMenuClosed = menu.openName == null

  if (isMenuClosed) {
    return null
  }

  return <View accessible={false} style={[looks.indicator, indicatorStyle]} />
}

export function NavigationMenu({
  children,
  viewport = true,
  style,
  entrance = 'rise',
}: NavigationMenuProps) {
  const looks = useLooks(describeLooks)
  const [openName, setOpenName] = useState<string | null>(null)
  const [panels, setPanels] = useState(EMPTY_PANELS)

  function toggleSection(sectionName: string) {
    function pickNextOpenName(currentName: string | null) {
      const isAlreadyOpen = currentName == sectionName

      if (isAlreadyOpen) {
        return null
      }

      return sectionName
    }

    setOpenName(pickNextOpenName)
  }

  function rememberPanel(panel: RememberedPanel) {
    function keepPanels(current: NavigationMenuPanels) {
      const existing = current[panel.sectionName]
      const isMissingPanel = existing == null

      if (isMissingPanel) {
        return placePanel(current, panel)
      }

      const isSameChildren = existing.children == panel.children

      if (isSameChildren == false) {
        return placePanel(current, panel)
      }

      const isSameStyle = existing.panelStyle == panel.panelStyle

      if (isSameStyle) {
        return current
      }

      return placePanel(current, panel)
    }

    setPanels(keepPanels)
  }

  function forgetPanel(sectionName: string) {
    function dropPanel(current: NavigationMenuPanels) {
      const existing = current[sectionName]
      const isMissingPanel = existing == null

      if (isMissingPanel) {
        return current
      }

      return omitPanel(current, sectionName)
    }

    setPanels(dropPanel)
  }

  const sharedMenu: NavigationMenuShared = {
    forgetPanel,
    isViewportShown: viewport,
    openName,
    panels,
    rememberPanel,
    toggleSection,
  }

  const isSharedPanel = viewport

  if (isSharedPanel) {
    return (
      <Entrance preset={entrance}>
        <sharedNavigationMenu.Provider value={sharedMenu}>
          <View style={[looks.root, style]}>
            {children}
            <NavigationMenuViewport />
          </View>
        </sharedNavigationMenu.Provider>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance}>
      <sharedNavigationMenu.Provider value={sharedMenu}>
        <View style={[looks.root, style]}>{children}</View>
      </sharedNavigationMenu.Provider>
    </Entrance>
  )
}

export function NavigationMenuList({
  children,
  style,
}: NavigationMenuListProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.list, style]}>{children}</View>
}

export function NavigationMenuItem({
  children,
  value: sectionName,
  style,
}: NavigationMenuItemProps) {
  const looks = useLooks(describeLooks)
  const section: NavigationMenuSection = { sectionName }

  return (
    <sharedNavigationMenuSection.Provider value={section}>
      <View style={[looks.section, style]}>{children}</View>
    </sharedNavigationMenuSection.Provider>
  )
}

export function NavigationMenuTrigger({
  children,
  style,
}: NavigationMenuTriggerProps) {
  const looks = useLooks(describeLooks)
  const menu = useNavigationMenu()
  const section = useNavigationMenuSection()
  const isSectionOpen = menu.openName == section.sectionName

  function handleTriggerPress() {
    menu.toggleSection(section.sectionName)
  }

  function pickTriggerFace({ pressed }: NavigationMenuFace) {
    const isPressed = pressed

    if (isPressed) {
      return [looks.trigger, looks.triggerOpen, style]
    }

    const isOpen = isSectionOpen

    if (isOpen) {
      return [looks.trigger, looks.triggerOpen, style]
    }

    return [looks.trigger, style]
  }

  function pickChevronLook() {
    if (isSectionOpen) {
      return looks.chevronOpen
    }

    return undefined
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: isSectionOpen }}
      onPress={handleTriggerPress}
      style={pickTriggerFace}
    >
      <NavigationMenuTriggerLabel>{children}</NavigationMenuTriggerLabel>
      <View style={pickChevronLook()}>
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
  const menu = useNavigationMenu()
  const section = useNavigationMenuSection()
  const forgetPanelRef = useRef(menu.forgetPanel)

  useEffect(function keepForgetPanel() {
    forgetPanelRef.current = menu.forgetPanel
  })

  useLayoutEffect(
    function forgetPanelOnUnmount() {
      const sectionName = section.sectionName

      function forgetThisPanel() {
        forgetPanelRef.current(sectionName)
      }

      return forgetThisPanel
    },
    [section.sectionName],
  )

  useLayoutEffect(function rememberOpenPanel() {
    const isLocalPanel = menu.isViewportShown == false

    if (isLocalPanel) {
      return
    }

    menu.rememberPanel({
      children,
      panelStyle: style,
      sectionName: section.sectionName,
    })
  })

  const isSharedPanel = menu.isViewportShown

  if (isSharedPanel) {
    return null
  }

  const isSectionClosed = menu.openName != section.sectionName

  if (isSectionClosed) {
    return null
  }

  return (
    <View style={[looks.panel, looks.contentColumn, style]}>{children}</View>
  )
}

export function NavigationMenuLink({
  children,
  active = false,
  onPress,
  style,
}: NavigationMenuLinkProps) {
  const looks = useLooks(describeLooks)

  function pickLinkFace({ pressed }: NavigationMenuFace) {
    const isPressed = pressed

    if (isPressed) {
      return [looks.link, looks.linkActive, style]
    }

    const isChosen = active

    if (isChosen) {
      return [looks.link, looks.linkActive, style]
    }

    return [looks.link, style]
  }

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={pickLinkFace}
    >
      <NavigationMenuLinkLabel>{children}</NavigationMenuLinkLabel>
    </Pressable>
  )
}

export function NavigationMenuIndicator({
  style,
}: NavigationMenuIndicatorProps) {
  const section = useContext(sharedNavigationMenuSection)

  const isInsideSection = section != null

  if (isInsideSection) {
    return (
      <SectionNavigationMenuIndicator
        indicatorStyle={style}
        sectionName={section.sectionName}
      />
    )
  }

  return <MenuNavigationMenuIndicator indicatorStyle={style} />
}

export function NavigationMenuViewport({
  children,
  style,
}: NavigationMenuViewportProps) {
  const looks = useLooks(describeLooks)
  const menu = useNavigationMenu()
  const panel = pickShownPanel(menu)

  const isPanelMissing = panel == null

  if (isPanelMissing) {
    return showIdleViewport(children, style, looks)
  }

  return (
    <View style={[looks.panel, style]}>
      {children}
      <View style={[looks.contentColumn, panel.panelStyle]}>
        {panel.children}
      </View>
    </View>
  )
}

const panelBorderWidth = 1
const PANEL_MIN_WIDTH = 200

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    root: {
      alignItems: 'flex-start',
      flexDirection: 'column',
    },
    list: {
      alignItems: 'flex-start',
      flexDirection: 'row',
      gap: theme.actionGap,
    },
    section: {
      alignItems: 'flex-start',
      flexDirection: 'column',
    },
    trigger: {
      alignItems: 'center',
      borderRadius: theme.radiusMedium,
      flexDirection: 'row',
      gap: theme.actionGap,
      height: theme.controlHeight,
      paddingHorizontal: theme.buttonPaddingHorizontal,
    },
    triggerOpen: {
      backgroundColor: theme.accent,
    },
    triggerLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    chevronOpen: {
      transform: [{ rotate: '180deg' }],
    },
    panel: {
      minWidth: PANEL_MIN_WIDTH,
      backgroundColor: theme.background,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      borderWidth: panelBorderWidth,
      marginTop: theme.actionGap,
    },
    contentColumn: {
      flexDirection: 'column',
      gap: theme.captionGap,
      padding: theme.captionGap,
    },
    link: {
      borderRadius: theme.radiusMedium,
      paddingHorizontal: theme.buttonPaddingSmall,
      paddingVertical: theme.captionGap,
      minHeight: theme.controlHeightSmall,
      justifyContent: 'center',
      alignSelf: 'stretch',
    },
    linkActive: {
      backgroundColor: theme.accent,
    },
    linkLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    indicator: {
      alignSelf: 'flex-start',
      backgroundColor: theme.border,
      height: theme.switchInset,
      marginTop: theme.switchInset,
      width: theme.controlHeight,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function useNavigationMenu(): NavigationMenuShared {
  const menu = useContext(sharedNavigationMenu)

  const isMenuMissing = menu == null

  if (isMenuMissing) {
    throw new Error('Navigation menu parts need to sit inside NavigationMenu')
  }

  return menu
}

function useNavigationMenuSection(): NavigationMenuSection {
  const section = useContext(sharedNavigationMenuSection)

  const isSectionMissing = section == null

  if (isSectionMissing) {
    throw new Error(
      'Navigation menu parts need to sit inside NavigationMenuItem',
    )
  }

  return section
}

function readOpenPanel(
  panels: NavigationMenuPanels,
  openName: string | null,
): NavigationMenuPanel | null {
  const isClosed = openName == null

  if (isClosed) {
    return null
  }

  const panel = panels[openName]

  const isPanelMissing = panel == null

  if (isPanelMissing) {
    return null
  }

  return panel
}

function pickShownPanel(
  menu: NavigationMenuShared,
): NavigationMenuPanel | null {
  const isLocalPanel = menu.isViewportShown == false

  if (isLocalPanel) {
    return null
  }

  return readOpenPanel(menu.panels, menu.openName)
}

function placePanel(
  current: NavigationMenuPanels,
  panel: RememberedPanel,
): NavigationMenuPanels {
  const nextPanel: NavigationMenuPanel = {
    children: panel.children,
    panelStyle: panel.panelStyle,
  }

  return {
    ...current,
    [panel.sectionName]: nextPanel,
  }
}

function omitPanel(
  current: NavigationMenuPanels,
  sectionName: string,
): NavigationMenuPanels {
  const remaining = { ...current }

  delete remaining[sectionName]

  return remaining
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedNavigationMenu = createContext<NavigationMenuShared | null>(null)
const sharedNavigationMenuSection = createContext<NavigationMenuSection | null>(
  null,
)

const EMPTY_PANELS: NavigationMenuPanels = {}

prepareLooks(describeLooks)
