import { design } from 'base-native/design'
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
import { PageArrivalContext, usePageArrival } from './page-arrival'
import { PageWait } from './page-wait'
import { WindowBox } from './window-box'
import type { WindowLook } from './window-look'
import { narrowestWindowWithMenu } from './window-widths'

const sideMenuWidth = 248

interface DocsShellProps {
  children: ReactNode
}

export function DocsShell({ children }: DocsShellProps) {
  const pathname = usePathname()
  const { isPageLoading, reportArrival } = usePageArrival()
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
    <PageArrivalContext value={reportArrival}>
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
                <DocsMenu rowHeight="mouse" />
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
                  <DocsPageBody isPageLoading={isPageLoading}>
                    {children}
                  </DocsPageBody>
                </WindowBox>

                {isPageLoading == false && <DocsFooter />}
              </ScrollView>
            </>
          )}

          {isMenuOpen && (
            <View style={[looks.narrowMenu, isFrontPage && looks.belowTopBar]}>
              <DocsMenu rowHeight="finger" />
            </View>
          )}

          <WindowBox
            id="docs-page-wait"
            style={[looks.wait, isFrontPage == false && looks.besideSideMenu]}
            windowLooks={waitLooks}
          >
            <PageWait isPageLoading={isPageLoading} />
          </WindowBox>
        </View>
      </View>
    </PageArrivalContext>
  )
}

interface DocsMenuProps {
  rowHeight: 'mouse' | 'finger'
}

function DocsMenu({ rowHeight }: DocsMenuProps) {
  function showGroup(group: DocsGroup) {
    return (
      <View key={group.title} style={looks.group}>
        <Text style={looks.groupTitle}>{group.title}</Text>
        {group.links.map(showLink)}
      </View>
    )
  }

  function showLink(link: DocsLink) {
    return <DocsNavLink key={link.href} link={link} rowHeight={rowHeight} />
  }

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

const looks = StyleSheet.create({
  shell: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: design.background,
  },
  columns: {
    flex: 1,
    minHeight: 0,
    flexDirection: 'row',
  },
  sideMenu: {
    width: sideMenuWidth,
    borderEndWidth: 1,
    borderEndColor: docsColors.hairline,
  },
  narrowMenu: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    backgroundColor: design.background,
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
    color: design.foreground,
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
  wait: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    pointerEvents: 'none',
  },
  besideSideMenu: {
    start: sideMenuWidth,
  },
})

const waitLooks: WindowLook[] = [
  { below: narrowestWindowWithMenu, look: { insetInlineStart: 0 } },
]

const sideMenuLooks: WindowLook[] = [
  { below: narrowestWindowWithMenu, look: { display: 'none' } },
]

const pagePaddingLooks: WindowLook[] = [
  {
    below: narrowestWindowWithMenu,
    look: { paddingInline: 20, paddingTop: 32, paddingBottom: 56 },
  },
]
