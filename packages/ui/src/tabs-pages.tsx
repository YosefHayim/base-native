import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import {
  choosePage,
  isOnWholePage,
  listPagesToOpen,
  type PagesPlace,
  readPagePosition,
  readScrollOfPage,
  writeTabId,
} from './tabs-page-rules'
import { useReducedMotion } from './use-reduced-motion'

// React Native's View types omit inert. React Native Web gives it to the element,
// so the Tab key and a screen reader skip the pages beside the selected one.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
    dir?: 'ltr' | 'rtl'
  }
}

export interface TabPage {
  tab: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface TabsPagesProps {
  pages: readonly TabPage[]
  tabsId: string
  selectedPage: number
  // Follows the finger, so the marker in the list can follow it too.
  position: Animated.Value
  fillsHeight: boolean
  // The list is a column, and the pages take the width that it leaves.
  isBesideList: boolean
  isRightToLeft: boolean
  onSelectTab: (nextTab: string) => void
}

interface PageFrameProps {
  page: TabPage
  tabsId: string
  width: number
  fillsHeight: boolean
  isRightToLeft: boolean
  isSelected: boolean
  isOpened: boolean
  onMeasure: (tab: string, height: number) => void
}

type HeightByTab = Readonly<Record<string, number>>

// The browser doesn't say when scrolling ends, so a short silence tells it.
const SETTLED_AFTER_MILLISECONDS = 120

export function TabsPages({
  pages,
  tabsId,
  selectedPage,
  position,
  fillsHeight,
  isBesideList,
  isRightToLeft,
  onSelectTab,
}: TabsPagesProps) {
  const isMotionReduced = useReducedMotion()
  const scroller = useRef<ScrollViewInstance>(null)
  const [pageWidth, setPageWidth] = useState(0)
  const [heightByTab, setHeightByTab] = useState<HeightByTab>({})
  const [openedTabs, setOpenedTabs] = useState<readonly string[]>([])

  const livePosition = useRef(selectedPage)
  const livePage = useRef(selectedPage)
  const pageOnItsWay = useRef<number | null>(null)
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const placedWidth = useRef(0)

  const pageCount = pages.length
  const isMeasured = pageWidth > 0

  function readPlace(): PagesPlace {
    return { pageCount, pageWidth, isRightToLeft }
  }

  function scrollToPage(page: number, isAnimated: boolean) {
    const scrolledFromLeft = readScrollOfPage(page, readPlace())

    scroller.current?.scrollTo({
      x: scrolledFromLeft,
      y: 0,
      animated: isAnimated,
    })
  }

  function glideToPage(page: number) {
    pageOnItsWay.current = page
    scrollToPage(page, isMotionReduced == false)
  }

  function jumpToSelectedPage() {
    if (isMeasured == false) {
      return
    }

    pageOnItsWay.current = null
    livePosition.current = selectedPage
    livePage.current = selectedPage
    position.setValue(selectedPage)
    scrollToPage(selectedPage, false)
  }

  // Also after a phone is turned, so half of two pages is never left on screen.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new selected page glides below, only a new size jumps
  useLayoutEffect(jumpToSelectedPage, [pageWidth, pageCount, isRightToLeft])

  // biome-ignore lint/correctness/useExhaustiveDependencies: only a newly selected page moves the pages
  useEffect(
    function followSelectedPage() {
      livePage.current = selectedPage

      const isAlreadyThere =
        pageOnItsWay.current == null &&
        Math.round(livePosition.current) == selectedPage

      if (isMeasured == false || isAlreadyThere) {
        return
      }

      glideToPage(selectedPage)
    },
    [selectedPage],
  )

  const nearPages = listPagesToOpen(selectedPage, pageCount)
  const newPages = pages.filter(function isNewAndNear(page, place) {
    return nearPages.includes(place) && openedTabs.includes(page.tab) == false
  })

  if (isMeasured && newPages.length > 0) {
    const newTabs = newPages.map(function readTab(page) {
      return page.tab
    })

    setOpenedTabs([...openedTabs, ...newTabs])
  }

  useEffect(function stopWaitingAtTheEnd() {
    return function clearSettleTimer() {
      clearTimeout(settleTimer.current)
    }
  }, [])

  function selectPage(page: number) {
    const nextPage = pages[page]

    if (nextPage == null || page == livePage.current) {
      return
    }

    livePage.current = page
    onSelectTab(nextPage.tab)
  }

  function settlePages() {
    if (isOnWholePage(livePosition.current) == false) {
      return
    }

    const page = Math.round(livePosition.current)
    const wasStoppedOnTheWay =
      pageOnItsWay.current != null && pageOnItsWay.current != page

    pageOnItsWay.current = null

    if (wasStoppedOnTheWay) {
      selectPage(page)
      return
    }

    // The app kept its own tab, so the pages go back to it.
    if (page != selectedPage) {
      livePage.current = selectedPage
      glideToPage(selectedPage)
    }
  }

  // A timer from an earlier drawing would know an older selected page.
  const settleNow = useRef(settlePages)

  useLayoutEffect(function rememberNewestSettle() {
    settleNow.current = settlePages
  })

  function settle() {
    settleNow.current()
  }

  function handleScroll({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) {
    if (isMeasured == false) {
      return
    }

    const nextPosition = readPagePosition(
      nativeEvent.contentOffset.x,
      readPlace(),
    )

    livePosition.current = nextPosition
    position.setValue(nextPosition)

    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(settle, SETTLED_AFTER_MILLISECONDS)

    if (pageOnItsWay.current != null) {
      return
    }

    const chosenPage = choosePage({
      position: nextPosition,
      chosenPage: livePage.current,
      pageCount,
    })

    selectPage(chosenPage)
  }

  // The finger takes over from a page that is still gliding.
  function handleTouchStart() {
    pageOnItsWay.current = null
  }

  function handleLayout(event: LayoutChangeEvent) {
    setPageWidth(event.nativeEvent.layout.width)
  }

  // A phone can only scroll once the new pages have their size.
  function handleContentSize(contentWidth: number) {
    if (contentWidth == placedWidth.current) {
      return
    }

    placedWidth.current = contentWidth
    jumpToSelectedPage()
  }

  function rememberHeight(tab: string, height: number) {
    setHeightByTab(function keepHeight(currentHeights) {
      if (currentHeights[tab] == height) {
        return currentHeights
      }

      return { ...currentHeights, [tab]: height }
    })
  }

  function showPage(page: TabPage) {
    const isSelected = pages[selectedPage] == page
    const isOpened = isSelected || openedTabs.includes(page.tab)

    if (isMeasured == false && isSelected == false) {
      return null
    }

    return (
      <PageFrame
        key={page.tab}
        fillsHeight={fillsHeight}
        isOpened={isOpened}
        isRightToLeft={isRightToLeft}
        isSelected={isSelected}
        page={page}
        tabsId={tabsId}
        width={pageWidth}
        onMeasure={rememberHeight}
      />
    )
  }

  function describeHeight() {
    if (fillsHeight) {
      return looks.fill
    }

    const selectedTab = pages[selectedPage]?.tab ?? ''
    const selectedHeight = heightByTab[selectedTab]

    if (isMeasured == false || selectedHeight == null) {
      return null
    }

    if (pageCount == 1) {
      return { height: selectedHeight }
    }

    const height = position.interpolate({
      inputRange: pages.map(function readPlaceOfPage(_page, place) {
        return place
      }),
      outputRange: pages.map(function readHeight(page) {
        return heightByTab[page.tab] ?? selectedHeight
      }),
      extrapolate: 'clamp',
    })

    return { height }
  }

  const drawnPages = pages.map(showPage)

  if (isRightToLeft) {
    drawnPages.reverse()
  }

  return (
    <Animated.View
      style={[looks.frame, isBesideList && looks.fill, describeHeight()]}
    >
      <ScrollView
        ref={scroller}
        contentContainerStyle={[
          pickRowLook(isMeasured),
          fillsHeight && looks.fullPages,
        ]}
        directionalLockEnabled={true}
        horizontal={true}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
        pagingEnabled={true}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        {...(isRightToLeft && describeDirection('ltr'))}
        style={[looks.scroller, isRightToLeft && pickDirectionLook('ltr')]}
        onContentSizeChange={handleContentSize}
        onLayout={handleLayout}
        onScroll={handleScroll}
        onTouchStart={handleTouchStart}
      >
        {drawnPages}
      </ScrollView>
    </Animated.View>
  )
}

function PageFrame({
  page,
  tabsId,
  width,
  fillsHeight,
  isRightToLeft,
  isSelected,
  isOpened,
  onMeasure,
}: PageFrameProps) {
  function handleLayout(event: LayoutChangeEvent) {
    if (isOpened) {
      onMeasure(page.tab, event.nativeEvent.layout.height)
    }
  }

  return (
    <View
      accessibilityElementsHidden={isSelected == false}
      aria-hidden={isSelected == false}
      aria-labelledby={writeTabId(tabsId, page.tab)}
      importantForAccessibility={pickImportance(isSelected)}
      inert={isSelected == false}
      role="tabpanel"
      {...(isRightToLeft && describeDirection('rtl'))}
      style={[
        pickWidth(width),
        fillsHeight && looks.fullHeight,
        isRightToLeft && pickDirectionLook('rtl'),
      ]}
    >
      <View
        style={[fillsHeight && looks.fill, page.style]}
        onLayout={handleLayout}
      >
        {isOpened && page.children}
      </View>
    </View>
  )
}

// The web reads the direction from the element, a phone from the style.
function describeDirection(dir: 'ltr' | 'rtl') {
  return { dir }
}

function pickDirectionLook(direction: 'ltr' | 'rtl'): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction }
}

function pickImportance(isSelected: boolean) {
  if (isSelected) {
    return 'auto'
  }

  return 'no-hide-descendants'
}

// Before the first measuring the selected page stands alone and fills the width.
function pickWidth(width: number): ViewStyle {
  if (width == 0) {
    return looks.fullWidth
  }

  return { width }
}

function pickRowLook(isMeasured: boolean) {
  if (isMeasured) {
    return looks.row
  }

  return looks.onePage
}

// On the web, a swipe past the last page would leave the site.
const webScrollLook = { overscrollBehaviorX: 'contain' } as const

const looks = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
    flexShrink: 1,
    minWidth: 0,
    overflow: 'hidden',
  },
  // As wide as its frame, and never the reason that the frame grows: the pages
  // take their width from here.
  scroller: {
    width: 0,
    minWidth: '100%',
    flexGrow: 1,
    flexShrink: 1,
    ...webScrollLook,
  },
  row: {
    height: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  onePage: {
    width: '100%',
    height: '100%',
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  fullPages: {
    alignItems: 'stretch',
  },
  fill: {
    flex: 1,
  },
  fullWidth: {
    width: '100%',
  },
  fullHeight: {
    height: '100%',
  },
})
