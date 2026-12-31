// Which tab is open, and the pages that can be swiped.
import {
  Children,
  type ComponentType,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useId,
  useState,
} from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  type ViewStyle,
} from 'react-native'

import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useOwnValue } from '../../hooks/use-own-value'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Entrance } from '../../motion/entrance/entrance'
import { type TabPage, TabsPages } from './pages'
import { showWords } from './panel'
import type { TabsContentProps, TabsOrientation, TabsProps } from './parts'
import { SharedTabs } from './share'

interface TabsRootProps extends TabsProps {
  orientation: TabsOrientation
  // TabsContent, so that the pages can be told from the list.
  contentType: ComponentType<TabsContentProps>
  // For a page that is only words.
  wordsStyle: StyleProp<TextStyle>
}

export function TabsRoot({
  children,
  style,
  value,
  defaultValue,
  onValueChange,
  orientation,
  swipeable = false,
  entrance,
  contentType,
  wordsStyle,
}: TabsRootProps) {
  const tabsId = useId()
  const isRightToLeft = useRightToLeft()
  const [currentTab, changeTab] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [disabledTabs, setDisabledTabs] = useState<readonly string[]>([])

  function isTabsContent(
    part: ReactNode,
  ): part is ReactElement<TabsContentProps> {
    return isValidElement(part) && part.type == contentType
  }

  const parts = Children.toArray(children)
  const panels = parts.filter(isTabsContent)
  const pages = panels
    .map(function readPage({ props }): TabPage {
      return {
        tab: props.value,
        style: props.style,
        children: showWords(props.children, wordsStyle),
      }
    })
    .filter(function canBeOpened({ tab }) {
      return disabledTabs.includes(tab) == false
    })
  const pageTabs = pages.map(function readTab({ tab }) {
    return tab
  })
  let selectedTab = currentTab ?? null

  // Pages beside each other always show one of them.
  if (selectedTab == null && swipeable) {
    selectedTab = pageTabs[0] ?? null
  }

  const selectedPage = pageTabs.indexOf(selectedTab ?? '')
  const isSwiped = swipeable && selectedPage >= 0

  const [firstTab] = useState(selectedTab)
  const [hasLeftFirstTab, setHasLeftFirstTab] = useState(false)

  if (hasLeftFirstTab == false && selectedTab != firstTab) {
    setHasLeftFirstTab(true)
  }

  const swipePosition = useAnimatedValue(Math.max(selectedPage, 0))

  function selectTab(nextTab: string) {
    if (nextTab == selectedTab) {
      return
    }

    changeTab(nextTab)
  }

  function rememberDisabledTab(tab: string, isDisabled: boolean) {
    setDisabledTabs(function updateDisabledTabs(latestTabs) {
      if (latestTabs.includes(tab) == isDisabled) {
        return latestTabs
      }

      if (isDisabled) {
        return [...latestTabs, tab]
      }

      return latestTabs.filter(function isOtherTab(disabledTab) {
        return disabledTab != tab
      })
    })
  }

  // Swiped pages lie beside each other in one part, where the first one stood.
  function showPart(part: ReactNode) {
    if (isSwiped == false || isTabsContent(part) == false) {
      return part
    }

    if (part != panels[0]) {
      return null
    }

    return (
      <TabsPages
        key="pages"
        fillsHeight={hasOwnHeight(style)}
        isBesideList={orientation == 'vertical'}
        isRightToLeft={isRightToLeft}
        pages={pages}
        position={swipePosition}
        selectedPage={selectedPage}
        tabsId={tabsId}
        onSelectTab={selectTab}
      />
    )
  }

  let swipedTabs: readonly string[] | null = null

  if (isSwiped) {
    swipedTabs = pageTabs
  }

  return (
    <SharedTabs
      value={{
        tabsId,
        selectedTab,
        hasChangedTab: hasLeftFirstTab,
        orientation,
        swipedTabs,
        swipePosition,
        selectTab,
        rememberDisabledTab,
      }}
    >
      <Entrance preset={entrance} style={style}>
        {parts.map(showPart)}
      </Entrance>
    </SharedTabs>
  )
}

// With a height of its own, every page fills what is left of it.
function hasOwnHeight(style: StyleProp<ViewStyle>): boolean {
  const { height, flex, flexGrow } = StyleSheet.flatten(style) ?? {}

  return height != null || (flex ?? 0) > 0 || (flexGrow ?? 0) > 0
}
