import type { ReactNode } from 'react'
import { StyleSheet, type TextStyle, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { ChevronDownIcon } from '../../icons/single/chevron-down-glyph'
import { describePanelLooks, drawRowRing } from '../../overlays/panel-looks'
import { Text } from '../../words-and-labels/text/text'
import {
  MenuIndicator,
  MenuLink,
  MenuList,
  MenuRoot,
  MenuSection,
  MenuViewport,
  type NavigationMenuItemProps,
  type NavigationMenuLinkProps,
  type NavigationMenuPartProps,
  type NavigationMenuProps,
  type NavigationMenuViewportProps,
  SectionButton,
  SectionContent,
} from './parts'

export function NavigationMenu({
  viewport = true,
  style,
  ...settings
}: NavigationMenuProps) {
  const styles = useStyles(createStyles)

  return (
    <MenuRoot
      {...settings}
      viewport={viewport}
      viewportPanel={<NavigationMenuViewport />}
      style={[styles.root, style]}
    />
  )
}

export function NavigationMenuList({
  children,
  style,
}: NavigationMenuPartProps) {
  const styles = useStyles(createStyles)

  return <MenuList style={[styles.list, style]}>{children}</MenuList>
}

export function NavigationMenuItem({
  style,
  ...settings
}: NavigationMenuItemProps) {
  const styles = useStyles(createStyles)

  return <MenuSection {...settings} style={[styles.section, style]} />
}

export function NavigationMenuTrigger({
  children,
  style,
}: NavigationMenuPartProps) {
  const styles = useStyles(createStyles)

  return (
    <SectionButton
      look={styles.trigger}
      openStyle={styles.pointed}
      style={style}
      renderFace={function showFace(isOpen) {
        return (
          <>
            <MenuWords style={styles.triggerLabel}>{children}</MenuWords>
            <View style={isOpen && styles.chevronOpen}>
              <ChevronDownIcon width={16} />
            </View>
          </>
        )
      }}
    />
  )
}

export function NavigationMenuContent(settings: NavigationMenuPartProps) {
  const styles = useStyles(createStyles)

  return (
    <SectionContent
      {...settings}
      panelLook={styles.links}
      leastWidth={PANEL_MIN_WIDTH}
    />
  )
}

export function NavigationMenuLink({
  children,
  ...settings
}: NavigationMenuLinkProps) {
  const styles = useStyles(createStyles)

  return (
    <MenuLink {...settings} look={styles.link} markedStyle={styles.pointed}>
      <MenuWords style={styles.linkLabel}>{children}</MenuWords>
    </MenuLink>
  )
}

export function NavigationMenuIndicator({
  style,
}: {
  style?: NavigationMenuPartProps['style']
}) {
  const styles = useStyles(createStyles)

  return <MenuIndicator style={[styles.indicator, style]} />
}

export function NavigationMenuViewport(settings: NavigationMenuViewportProps) {
  const styles = useStyles(createStyles)
  const { surface } = useStyles(describePanelLooks)

  return (
    <MenuViewport
      {...settings}
      panelLook={styles.links}
      idleStyle={[surface, styles.idle]}
      leastWidth={PANEL_MIN_WIDTH}
    />
  )
}

function MenuWords({
  children,
  style,
}: {
  children: ReactNode
  style: TextStyle
}) {
  if (typeof children == 'string') {
    return <Text style={style}>{children}</Text>
  }

  return children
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

prepareStyles(createStyles)
