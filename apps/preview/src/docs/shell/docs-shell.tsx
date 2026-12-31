import { usePathname } from 'expo-router'
import { type ReactNode, useEffect, useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { preparePageParts } from '@/docs/component-page/late-page-sections'
import { SCROLLER_ID } from '@/docs/component-page/section-glide'
import { useIsInPreviewRoom } from '@/docs/list-preview/is-in-preview-room'
import { PreviewRoom } from '@/docs/list-preview/late-preview-room'
import { NewsBar } from '@/docs/news/news-bar'
import { PageTurnLayer, usePageTurn } from '@/docs/page-turn/use-page-turn'
import { docsColors } from '@/docs/theme/docs-colors'
import { DEVICE_PAGE, useIsInDevice } from '@/docs/window/device-page'
import { WakingPart } from '@/docs/window/waking-part'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import {
  narrowestWindowWithList,
  narrowestWindowWithRow,
  pageSide,
  pageStart,
} from '@/docs/window/window-widths'
import type { DocsFooterProps } from './docs-footer'
import { componentLinks, docsGroups } from './docs-groups'
import { DocsTopBar, topBarHeight } from './docs-top-bar'
import { docsFooters, websiteLists } from './late-shell-parts'
import { ListOpenButton } from './list-open-button'
import { PageArrivalContext, usePageArrival } from './page-arrival'
import { PagePreparationContext, usePreparePage } from './page-preparation'
import { PageWait } from './page-wait'
import { THANK_YOU_PAGE } from './thank-you-page'
import { useDrawerDismiss } from './use-drawer-dismiss'

interface DocsShellProps {
  children: ReactNode
}

export function DocsShell({ children }: DocsShellProps) {
  const pathname = usePathname()
  const isInDevice = useIsInDevice()
  const isInPreviewRoom = useIsInPreviewRoom()

  if (isInPreviewRoom) {
    return <PreviewRoom>{children}</PreviewRoom>
  }

  // On the phone or the tablet of the stage there is only the component.
  if (isInDevice || pathname == DEVICE_PAGE) {
    return children
  }

  // The page after a purchase stands alone, without the website around it.
  if (pathname == THANK_YOU_PAGE) {
    return children
  }

  return <WebsiteFrame>{children}</WebsiteFrame>
}

const docsLinks = docsGroups.flatMap(function readLinks(group) {
  return group.links
})

function WebsiteFrame({ children }: DocsShellProps) {
  const pathname = usePathname()
  const { isPageLoading, isPageLost, reportNews, tryAgain } = usePageArrival()
  const preparePage = usePreparePage()
  const [isListAwake, setIsListAwake] = useState(false)
  const [menuOpenedOn, setMenuOpenedOn] = useState<string | null>(null)

  const openedLink = docsLinks.find(function leadsHere(link) {
    return link.href == pathname
  })

  usePageTurn({
    isPageLoading,
    isPageLost,
    pathname,
    title: openedLink?.label,
  })

  const isMenuOpen = menuOpenedOn == pathname
  const isFrontPage = pathname == '/'
  const isPricingOrCompare = pathname == '/pricing' || pathname == '/compare'
  // These go under the header and have no list beside them.
  const isWidePage = isFrontPage || isPricingOrCompare
  const isComponentPage = componentLinks.some(function leadsHere(link) {
    return link.href == pathname
  })

  // The address changes before the page is there, so its parts load beside it.
  useEffect(
    function loadPartsBesidePage() {
      if (isComponentPage) {
        preparePageParts()
      }
    },
    [isComponentPage],
  )

  // A list that still sleeps can't close itself. On a wide page it would lie
  // over the page as the column that it was on the page before.
  const isListHidden = isWidePage && isListAwake == false

  useDrawerDismiss(isMenuOpen, function closeMenu() {
    setMenuOpenedOn(null)
  })

  function handleMenuToggle() {
    if (isMenuOpen) {
      setMenuOpenedOn(null)

      return
    }

    setMenuOpenedOn(pathname)
  }

  return (
    <PageArrivalContext value={reportNews}>
      <PagePreparationContext value={preparePage}>
        <NewsBar />

        <View style={styles.shell}>
          <DocsTopBar
            isFloating={isWidePage}
            isMenuOpen={isMenuOpen}
            onMenuToggle={handleMenuToggle}
          />

          <View style={styles.belowTopBar}>
            {isFrontPage && (
              <ScrollView id="front-page" role="main" style={styles.frontPage}>
                {children}
                <Footer isBesideList={false} />
              </ScrollView>
            )}

            {isPricingOrCompare && (
              <ScrollView
                key={pathname}
                id={SCROLLER_ID}
                keyboardShouldPersistTaps="handled"
                role="main"
                style={styles.frontPage}
              >
                {children}
                {isPageLoading == false && <Footer isBesideList={false} />}
              </ScrollView>
            )}

            {isWidePage == false && (
              <ScrollView
                key={pathname}
                contentContainerStyle={styles.pageColumn}
                id={SCROLLER_ID}
                keyboardShouldPersistTaps="handled"
                role="main"
                style={styles.page}
              >
                {isComponentPage && (
                  <View style={styles.pageBody}>{children}</View>
                )}

                {isComponentPage == false && (
                  <WindowBox
                    id="docs-page"
                    style={styles.pagePadding}
                    windowLooks={pagePaddingLooks}
                  >
                    <View style={styles.pageBody}>{children}</View>
                  </WindowBox>
                )}

                {isPageLoading == false && <Footer isBesideList={true} />}
              </ScrollView>
            )}

            <PageTurnLayer pathname={pathname} />

            <View
              style={[
                styles.overPage,
                isWidePage && styles.belowFloatingBar,
                isListHidden && styles.hidden,
              ]}
            >
              <WakingPart
                name="list"
                partProps={{
                  isDrawer: isWidePage,
                  isDrawerOpen: isMenuOpen,
                  onAwakeChange: setIsListAwake,
                }}
                parts={websiteLists}
                placeId="docs-list"
              />
            </View>

            {isWidePage == false && <ListOpenButton />}

            <View style={styles.overPage}>
              <PageWait
                isPageLoading={isPageLoading}
                isPageLost={isPageLost}
                onTryAgain={tryAgain}
              />
            </View>
          </View>
        </View>
      </PagePreparationContext>
    </PageArrivalContext>
  )
}

function Footer(props: DocsFooterProps) {
  return (
    <WakingPart
      name="footer"
      partProps={props}
      parts={docsFooters}
      placeId="docs-footer"
    />
  )
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: design.background,
  },
  belowTopBar: {
    flex: 1,
    minHeight: 0,
  },
  page: {
    flex: 1,
  },
  pageColumn: {
    width: '100%',
    flexGrow: 1,
  },
  pageBody: {
    width: '100%',
    alignItems: 'center',
  },
  pagePadding: {
    width: '100%',
    paddingStart: pageStart,
    paddingEnd: pageSide,
    paddingTop: 48,
    paddingBottom: 80,
  },
  frontPage: {
    flex: 1,
    backgroundColor: docsColors.page,
  },
  overPage: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    pointerEvents: 'box-none',
  },
  hidden: {
    display: 'none',
  },
  belowFloatingBar: {
    top: topBarHeight,
  },
})

const pagePaddingLooks: WindowLook[] = [
  {
    below: narrowestWindowWithList,
    look: { paddingInlineStart: pageSide },
  },
  {
    below: narrowestWindowWithRow,
    look: { paddingInline: 16, paddingTop: 32, paddingBottom: 56 },
  },
]
