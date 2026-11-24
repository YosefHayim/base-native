import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from 'base-native/navigation-menu'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/navigation-menu.json'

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

const MENU_SAMPLES: readonly NavigationMenuSampleProps[] = [
  { caption: copy.sharedPanel, isSharedPanel: true },
  { caption: copy.onTheTrigger, isSharedPanel: false },
]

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
      <NavigationMenu viewport={false}>
        <NavigationMenuSampleList />
      </NavigationMenu>
    )
  }

  return (
    <NavigationMenu>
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

function showMenuSample(sample: NavigationMenuSampleProps) {
  return (
    <NavigationMenuSample
      caption={sample.caption}
      isSharedPanel={sample.isSharedPanel}
      key={sample.caption}
    />
  )
}

export function NavigationMenuPreview() {
  return <View style={looks.stack}>{MENU_SAMPLES.map(showMenuSample)}</View>
}

const looks = StyleSheet.create({
  stack: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  sample: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
