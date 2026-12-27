import { theme } from 'base-native/theme'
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
import { docsColors } from './docs-colors'
import { DocsFooter } from './docs-footer'
import { type DocsGroup, type DocsLink, docsGroups } from './docs-groups'
import { DocsNavLink } from './docs-nav-link'
import { DocsPageBody } from './docs-page-body'
import { DocsTopBar, topBarHeight } from './docs-top-bar'
import { WindowBox } from './window-box'
import type { WindowLook } from './window-look'
import { narrowestWindowWithMenu } from './window-widths'

interface DocsShellProps {
  children: ReactNode
}

export function DocsShell({ children }: DocsShellProps) {
  const pathname = usePathname()
  const [menuOpenedOn, setMenuOpenedOn] = useState<string | null>(null)

  const viewport = useWindowDimensions()
  const isNarrow = viewport.width < narrowestWindowWithMenu
  const isMenuOpen = isNarrow && menuOpenedOn == pathname
  const isFrontPage = pathname == '/'

  function handleMenuToggle() {
    if (isMenuOpen) {
      setMenuOpenedOn(null)

      return
    }

    setMenuOpenedOn(pathname)
  }

  return (
    <View style={looks.shell}>
      <DocsTopBar
        isFloating={isFrontPage}
        isMenuOpen={isMenuOpen}
        onMenuToggle={handleMenuToggle}
      />

      <View style={looks.columns}>
        {isFrontPage && (
          <ScrollView id="front-page" role="main" style={looks.frontPage}>
            {children}
          </ScrollView>
        )}

        {isFrontPage == false && (
          <>
            <WindowBox
              id="docs-side-menu"
              style={looks.sideMenu}
              windowLooks={sideMenuLooks}
            >
              <DocsMenu />
            </WindowBox>

            <ScrollView
              key={pathname}
              contentContainerStyle={looks.pageColumn}
              keyboardShouldPersistTaps="handled"
              role="main"
              style={looks.page}
            >
              <WindowBox
                id="docs-page"
                style={looks.pagePadding}
                windowLooks={pagePaddingLooks}
              >
                <DocsPageBody>{children}</DocsPageBody>
              </WindowBox>

              <DocsFooter />
            </ScrollView>
          </>
        )}

        {isMenuOpen && (
          <View style={[looks.narrowMenu, isFrontPage && looks.belowTopBar]}>
            <DocsMenu />
          </View>
        )}
      </View>
    </View>
  )
}

function DocsMenu() {
  return (
    <ScrollView
      accessibilityLabel={en.mainMenu}
      contentContainerStyle={looks.menuGroups}
      role="navigation"
    >
      {docsGroups.map(showGroup)}
    </ScrollView>
  )
}

function showGroup(group: DocsGroup) {
  return (
    <View key={group.title} style={looks.group}>
      <Text style={looks.groupTitle}>{group.title}</Text>
      {group.links.map(showLink)}
    </View>
  )
}

function showLink(link: DocsLink) {
  return <DocsNavLink key={link.href} link={link} />
}

const looks = StyleSheet.create({
  shell: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: theme.background,
  },
  columns: {
    flex: 1,
    minHeight: 0,
    flexDirection: 'row',
  },
  sideMenu: {
    width: 248,
    borderEndWidth: 1,
    borderEndColor: docsColors.hairline,
  },
  narrowMenu: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    backgroundColor: theme.background,
  },
  menuGroups: {
    paddingHorizontal: 14,
    paddingTop: 24,
    paddingBottom: 48,
    gap: 28,
  },
  group: {
    gap: 1,
  },
  groupTitle: {
    color: theme.foreground,
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingBottom: 6,
  },
  page: {
    flex: 1,
  },
  pageColumn: {
    width: '100%',
    flexGrow: 1,
  },
  pagePadding: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 48,
    paddingTop: 48,
    paddingBottom: 80,
  },
  frontPage: {
    flex: 1,
    backgroundColor: docsColors.page,
  },
  belowTopBar: {
    top: topBarHeight,
  },
})

const sideMenuLooks: WindowLook[] = [
  { below: narrowestWindowWithMenu, look: { display: 'none' } },
]

const pagePaddingLooks: WindowLook[] = [
  {
    below: narrowestWindowWithMenu,
    look: { paddingInline: 20, paddingTop: 32, paddingBottom: 56 },
  },
]
