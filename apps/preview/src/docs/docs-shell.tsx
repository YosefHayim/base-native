import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'

import { type DocsGroup, type DocsLink, docsGroups } from './docs-groups'
import { DocsNavLink } from './docs-nav-link'

const sidebarWidth = 240
const narrowWindowWidth = 768
const groupTitleSize = 12

interface DocsShellProps {
  children: ReactNode
}

function showLink(link: DocsLink) {
  return <DocsNavLink key={link.href} link={link} />
}

function showGroup(group: DocsGroup) {
  return (
    <View key={group.title} style={looks.group}>
      <Text style={looks.groupTitle}>{group.title}</Text>
      {group.links.map(showLink)}
    </View>
  )
}

export function DocsShell({ children }: DocsShellProps) {
  const windowWidth = useWindowDimensions().width

  const isNarrow = windowWidth < narrowWindowWidth
  if (isNarrow) {
    return (
      <View style={looks.narrow}>
        <ScrollView
          style={looks.narrowNav}
          contentContainerStyle={looks.navPadding}
        >
          {docsGroups.map(showGroup)}
        </ScrollView>
        <ScrollView
          style={looks.page}
          contentContainerStyle={looks.pagePadding}
        >
          {children}
        </ScrollView>
      </View>
    )
  }

  return (
    <View style={looks.wide}>
      <ScrollView
        style={looks.sidebar}
        contentContainerStyle={looks.navPadding}
      >
        {docsGroups.map(showGroup)}
      </ScrollView>
      <ScrollView style={looks.page} contentContainerStyle={looks.pagePadding}>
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
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    backgroundColor: theme.sidebar,
  },
  navPadding: {
    padding: theme.dialogPadding,
    gap: theme.dialogGap,
  },
  group: {
    gap: theme.actionGap,
  },
  groupTitle: {
    color: theme.mutedForeground,
    fontSize: groupTitleSize,
    fontWeight: '500',
  },
  page: {
    flex: 1,
  },
  pagePadding: {
    padding: theme.dialogPadding,
    gap: theme.dialogGap,
  },
})
