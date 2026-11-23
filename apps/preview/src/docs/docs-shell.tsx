import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'

import { type DocsGroup, docsGroups } from './docs-groups'
import { DocsNavLink } from './docs-nav-link'

const sidebarWidth = 240
const narrowWindowWidth = 768
const groupTitleSize = 12

interface DocsShellProps {
  children: ReactNode
}

function DocsGroupBlock({ group }: { group: DocsGroup }) {
  function renderLink(link: DocsGroup['links'][number]) {
    return <DocsNavLink key={link.href} link={link} />
  }

  return (
    <View style={looks.group}>
      <Text style={looks.groupTitle}>{group.title}</Text>
      {group.links.map(renderLink)}
    </View>
  )
}

function renderGroup(group: DocsGroup) {
  return <DocsGroupBlock key={group.title} group={group} />
}

export function DocsShell({ children }: DocsShellProps) {
  const windowWidth = useWindowDimensions().width
  const isNarrow = windowWidth < narrowWindowWidth

  function pickShellLook() {
    if (isNarrow) {
      return looks.narrow
    }

    return looks.wide
  }

  const chosenShellLook = pickShellLook()

  function pickNavLook() {
    if (isNarrow) {
      return looks.narrowNav
    }

    return looks.sidebar
  }

  const chosenNavLook = pickNavLook()

  return (
    <View style={chosenShellLook}>
      <ScrollView
        style={chosenNavLook}
        contentContainerStyle={looks.navContent}
      >
        {docsGroups.map(renderGroup)}
      </ScrollView>
      <ScrollView style={looks.page} contentContainerStyle={looks.pageContent}>
        {children}
      </ScrollView>
    </View>
  )
}

const looks = StyleSheet.create({
  wide: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: theme.background,
  },
  narrow: {
    flex: 1,
    backgroundColor: theme.background,
  },
  sidebar: {
    width: sidebarWidth,
    borderRightWidth: 1,
    borderRightColor: theme.border,
    backgroundColor: theme.sidebar,
  },
  narrowNav: {
    maxHeight: 220,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    backgroundColor: theme.sidebar,
  },
  navContent: {
    padding: 16,
    gap: 20,
  },
  group: {
    gap: 4,
  },
  groupTitle: {
    marginBottom: 4,
    color: theme.mutedForeground,
    fontSize: groupTitleSize,
    fontWeight: '500',
  },
  page: {
    flex: 1,
  },
  pageContent: {
    padding: 24,
    gap: 16,
  },
})
