import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from 'touchmade/navigation-menu'

import copy from '@/copy/navigation-menu.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface MenuLinkCopy {
  isActive: boolean
  label: string
  linkName: string
}

interface MenuSectionCopy {
  links: readonly MenuLinkCopy[]
  sectionName: string
  title: string
}

interface NavigationMenuExampleProps {
  caption: string
  isSharedPanel: boolean
}

interface NavigationMenuExampleMenuProps {
  isSharedPanel: boolean
}

interface NavigationMenuTile {
  api: string
  caption: string
  isSharedPanel: boolean
}

function showMenuLink(linkCopy: MenuLinkCopy) {
  return (
    <NavigationMenuLink active={linkCopy.isActive} key={linkCopy.linkName}>
      {linkCopy.label}
    </NavigationMenuLink>
  )
}

function NavigationMenuExampleSection({
  links,
  sectionName,
  title,
}: MenuSectionCopy) {
  return (
    <NavigationMenuItem value={sectionName}>
      <NavigationMenuTrigger>{title}</NavigationMenuTrigger>
      <NavigationMenuIndicator />
      <NavigationMenuContent>{links.map(showMenuLink)}</NavigationMenuContent>
    </NavigationMenuItem>
  )
}

function showMenuSection(sectionCopy: MenuSectionCopy) {
  return (
    <NavigationMenuExampleSection
      key={sectionCopy.sectionName}
      links={sectionCopy.links}
      sectionName={sectionCopy.sectionName}
      title={sectionCopy.title}
    />
  )
}

function NavigationMenuExampleList() {
  return (
    <NavigationMenuList>
      {MENU_SECTIONS.map(showMenuSection)}
    </NavigationMenuList>
  )
}

function NavigationMenuExampleMenu({
  isSharedPanel,
}: NavigationMenuExampleMenuProps) {
  const isOnTheTrigger = isSharedPanel == false

  if (isOnTheTrigger) {
    return (
      <NavigationMenu entrance="none" viewport={false}>
        <NavigationMenuExampleList />
      </NavigationMenu>
    )
  }

  return (
    <NavigationMenu entrance="none">
      <NavigationMenuExampleList />
    </NavigationMenu>
  )
}

export function NavigationMenuExample({
  caption,
  isSharedPanel,
}: NavigationMenuExampleProps) {
  return (
    <View style={styles.sample}>
      <Text style={styles.caption}>{caption}</Text>
      <NavigationMenuExampleMenu isSharedPanel={isSharedPanel} />
    </View>
  )
}

function showMenuTile(tile: NavigationMenuTile) {
  return (
    <ExampleCase
      api={tile.api}
      key={tile.caption}
      name={tile.caption}
      span="full"
    >
      <NavigationMenuExampleMenu isSharedPanel={tile.isSharedPanel} />
    </ExampleCase>
  )
}

export function NavigationMenuExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.panelsNote} title={copy.panelsTitle}>
        {MENU_TILES.map(showMenuTile)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  sample: {
    alignItems: 'flex-start',
    gap: design.captionGap,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})

const MENU_SECTIONS: readonly MenuSectionCopy[] = [
  {
    links: [
      {
        isActive: true,
        label: copy.introduction,
        linkName: 'introduction',
      },
      {
        isActive: false,
        label: copy.installation,
        linkName: 'installation',
      },
    ],
    sectionName: 'getting-started',
    title: copy.gettingStarted,
  },
  {
    links: [
      {
        isActive: false,
        label: copy.alert,
        linkName: 'alert',
      },
    ],
    sectionName: 'components',
    title: copy.components,
  },
]

const MENU_TILES: readonly NavigationMenuTile[] = [
  {
    api: copy.sharedApi,
    caption: copy.sharedPanel,
    isSharedPanel: true,
  },
  {
    api: copy.triggerApi,
    caption: copy.onTheTrigger,
    isSharedPanel: false,
  },
]
