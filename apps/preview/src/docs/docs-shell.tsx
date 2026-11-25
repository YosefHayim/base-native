import { BrandMark } from 'base-native/brand-mark'
import { theme } from 'base-native/theme'
import { type ThemeMode, ThemeToggle } from 'base-native/theme-toggle'
import { usePathname } from 'expo-router'
import { type ReactNode, useState } from 'react'
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'

import en from '../en.json'
import { DocsFooter } from './docs-footer'
import { type DocsGroup, type DocsLink, docsGroups } from './docs-groups'
import { DocsNavLink } from './docs-nav-link'
import { DocsPageBody } from './docs-page-body'
import { readThemeMode, storeThemeMode } from './theme-document'

const sidebarWidth = 260
const narrowWindowWidth = 768
const narrowNavHeight = 220
const groupTitleSize = 12
const groupTitleTracking = 0.6
const pagePadding = 48
const narrowPagePadding = 20

interface DocsShellProps {
  children: ReactNode
}

interface DocsPageProps {
  children: ReactNode
}

interface DocsBrandProps {
  onThemeModeChange: (themeMode: ThemeMode) => void
  themeMode: ThemeMode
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

function DocsBrand({ onThemeModeChange, themeMode }: DocsBrandProps) {
  const isDark = themeMode == 'dark'
  const label = isDark ? en.themeDark : en.themeLight

  return (
    <View style={looks.brandRow}>
      <BrandMark />
      <Text style={looks.brand}>{en.productName}</Text>
      <ThemeToggle
        label={label}
        themeMode={themeMode}
        onThemeModeChange={onThemeModeChange}
      />
    </View>
  )
}

function DocsPage({ children }: DocsPageProps) {
  const pathname = usePathname()
  const viewport = useWindowDimensions()
  const isNarrow = viewport.width < narrowWindowWidth
  const pagePaddingLook = isNarrow ? looks.narrowPagePadding : looks.pagePadding

  return (
    <ScrollView
      key={pathname}
      style={looks.page}
      contentContainerStyle={looks.pageColumn}
    >
      <View style={pagePaddingLook}>
        <DocsPageBody>{children}</DocsPageBody>
      </View>
      <DocsFooter isNarrow={isNarrow} />
    </ScrollView>
  )
}

export function DocsShell({ children }: DocsShellProps) {
  const viewport = useWindowDimensions()
  const isNarrow = viewport.width < narrowWindowWidth
  const shellHeight = { height: viewport.height }
  const [themeMode, setThemeMode] = useState(readThemeMode)

  function handleThemeModeChange(nextMode: ThemeMode) {
    storeThemeMode(nextMode)
    setThemeMode(nextMode)
  }

  if (isNarrow) {
    return (
      <View style={[looks.narrow, shellHeight]}>
        <DocsBrand
          themeMode={themeMode}
          onThemeModeChange={handleThemeModeChange}
        />
        <ScrollView
          style={looks.narrowNav}
          contentContainerStyle={looks.navPadding}
        >
          {docsGroups.map(showGroup)}
        </ScrollView>
        <DocsPage>{children}</DocsPage>
      </View>
    )
  }

  return (
    <View style={[looks.wide, shellHeight]}>
      <View style={looks.sidebar}>
        <DocsBrand
          themeMode={themeMode}
          onThemeModeChange={handleThemeModeChange}
        />
        <ScrollView
          style={looks.navScroll}
          contentContainerStyle={looks.navPadding}
        >
          {docsGroups.map(showGroup)}
        </ScrollView>
      </View>
      <DocsPage>{children}</DocsPage>
    </View>
  )
}

const looks = StyleSheet.create({
  wide: {
    flexDirection: 'row',
    overflow: 'hidden',
    backgroundColor: theme.background,
  },
  narrow: {
    overflow: 'hidden',
    backgroundColor: theme.background,
  },
  sidebar: {
    width: sidebarWidth,
    borderRightWidth: 1,
    borderRightColor: theme.border,
    backgroundColor: theme.sidebar,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    backgroundColor: theme.sidebar,
  },
  brand: {
    flex: 1,
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  navScroll: {
    flex: 1,
  },
  narrowNav: {
    maxHeight: narrowNavHeight,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    backgroundColor: theme.sidebar,
  },
  navPadding: {
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 20,
  },
  group: {
    gap: 2,
  },
  groupTitle: {
    color: theme.mutedForeground,
    fontSize: groupTitleSize,
    fontWeight: '600',
    letterSpacing: groupTitleTracking,
    textTransform: 'uppercase',
    paddingHorizontal: 8,
    paddingBottom: 6,
  },
  page: {
    flex: 1,
    backgroundColor: theme.background,
  },
  pageColumn: {
    width: '100%',
    flexGrow: 1,
  },
  pagePadding: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: pagePadding,
    paddingTop: 40,
    paddingBottom: 48,
  },
  narrowPagePadding: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: narrowPagePadding,
    paddingTop: 24,
    paddingBottom: 32,
  },
})
