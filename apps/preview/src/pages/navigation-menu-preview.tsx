import { design } from 'base-native/design'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from 'base-native/navigation-menu'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/navigation-menu.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

interface NavigationMenuSampleProps {
  caption: string
  isSharedPanel: boolean
}

interface NavigationMenuSampleMenuProps {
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

function NavigationMenuSampleSection({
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
    <NavigationMenuSampleSection
      key={sectionCopy.sectionName}
      links={sectionCopy.links}
      sectionName={sectionCopy.sectionName}
      title={sectionCopy.title}
    />
  )
}

function NavigationMenuSampleList() {
  return (
    <NavigationMenuList>
      {MENU_SECTIONS.map(showMenuSection)}
    </NavigationMenuList>
  )
}

function NavigationMenuSampleMenu({
  isSharedPanel,
}: NavigationMenuSampleMenuProps) {
  const isOnTheTrigger = isSharedPanel == false

  if (isOnTheTrigger) {
    return (
      <NavigationMenu entrance="none" viewport={false}>
        <NavigationMenuSampleList />
      </NavigationMenu>
    )
  }

  return (
    <NavigationMenu entrance="none">
      <NavigationMenuSampleList />
    </NavigationMenu>
  )
}

export function NavigationMenuSample({
  caption,
  isSharedPanel,
}: NavigationMenuSampleProps) {
  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{caption}</Text>
      <NavigationMenuSampleMenu isSharedPanel={isSharedPanel} />
    </View>
  )
}

function showMenuTile(tile: NavigationMenuTile) {
  return (
    <SampleCase
      api={tile.api}
      key={tile.caption}
      name={tile.caption}
      span="full"
    >
      <NavigationMenuSampleMenu isSharedPanel={tile.isSharedPanel} />
    </SampleCase>
  )
}

export function NavigationMenuPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.panelsNote} title={copy.panelsTitle}>
        {MENU_TILES.map(showMenuTile)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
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
