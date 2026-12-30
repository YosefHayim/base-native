// How tabs work. How they look is in tabs.tsx.
import {
  Children,
  type ComponentType,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import {
  englishUnreadCountWords,
  readUnreadLabel,
  type UnreadCountWords,
} from '../buttons/unread-count-words'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useArrowKeys } from '../hooks/use-arrow-keys'
import {
  type MarkerChoices,
  useMarkerChoices,
} from '../hooks/use-marker-choices'
import { useOwnValue } from '../hooks/use-own-value'
import { useFadeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MarkerLane } from '../motion/moving-marker'
import type { MarkerFrame } from '../motion/moving-marker-shape'
import { Text } from '../words-and-labels/text'
import { type TabDrop, useIsDropShown } from './tab-drop'
import { TabsLane } from './tabs-lane'
import { pickLaneLook, pickTabsLook } from './tabs-list-look'
import {
  SwipedTabsMarker,
  type TabsListVariant,
  TabsMarker,
} from './tabs-marker'
import type { PageSide, TabListSize } from './tabs-opening'
import { writeTabId } from './tabs-page-rules'
import { type TabPage, TabsPages } from './tabs-pages'
import { DrawnInDrop, SharedTabs, SharedTabsList } from './tabs-share'
import { StillMarker } from './tabs-still-marker'

export type TabsOrientation = 'horizontal' | 'vertical'

export interface TabsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  value?: string
  defaultValue?: string
  onValueChange?: (selected: string) => void
  orientation?: TabsOrientation
  swipeable?: boolean
  entrance?: EntrancePreset
}

export interface TabsListProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  variant?: TabsListVariant
  // A clear drop in front of the tabs, such as GlassDrop from glass-drop. It
  // glides sideways, so tabs below each other keep their usual mark.
  drop?: TabDrop
}

export interface TabsTriggerProps {
  value: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
  disabled?: boolean
  count?: number | null
  hasDot?: boolean
  words?: SomeWords<UnreadCountWords>
}

export interface TabsContentProps {
  value: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface TabsState {
  tabsId: string
  selectedTab: string | null
  // The first page is simply there, and every page after it fades in.
  hasChangedTab: boolean
  orientation: TabsOrientation
  // The tabs whose pages can be swiped. Nothing when they can't.
  swipedTabs: readonly string[] | null
  // Pages from the first one, 0.5 while a finger is halfway to the second.
  swipePosition: Animated.Value
  selectTab: (nextTab: string) => void
  rememberDisabledTab: (tab: string, isDisabled: boolean) => void
}

export interface TabsListState {
  variant: TabsListVariant
  pageSide: PageSide
  marker: MarkerChoices
  // The moving marker is drawn. Before that the open tab draws its own.
  isMarkerReady: boolean
}

const FADE_MILLISECONDS = 180
const FINGER_ROOM = { top: 4, bottom: 4 }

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

// The tabs stand below each other, beside their pages.
export function useIsInColumn(): boolean {
  const { orientation } = useTabs()

  return orientation == 'vertical'
}

interface TabsRowProps extends TabsListProps {
  variant: TabsListVariant
  listStyle: StyleProp<ViewStyle>
  // The line that the tabs of the line variant stand on.
  baseLineStyle: StyleProp<ViewStyle>
  // The same line before the outline around the open tab is drawn.
  outlineStyle: StyleProp<ViewStyle>
  markerLaneStyle: StyleProp<ViewStyle>
  // What lies behind the tabs. The drop is filled with it.
  dropSurface: ViewStyle['backgroundColor']
}

export function TabsRow({
  children,
  style,
  variant,
  drop: Drop,
  listStyle,
  baseLineStyle,
  outlineStyle,
  markerLaneStyle,
  dropSurface,
}: TabsRowProps) {
  const canShowDrop = useIsDropShown(Drop)
  const isRightToLeft = useRightToLeft()
  const listRef = useRef<ViewInstance>(null)
  const [list, setList] = useState<TabListSize | null>(null)
  const { selectedTab, orientation, swipedTabs, swipePosition, selectTab } =
    useTabs()

  const isInColumn = orientation == 'vertical'
  const isDropShown = canShowDrop && isInColumn == false

  const pageSide = pickPageSide(isInColumn, isRightToLeft)
  const marker = useMarkerChoices({
    value: selectedTab,
    onChoose: selectTab,
    isInColumn,
  })
  const isMarkerReady = marker.goal != null && list != null
  const swipedFrames = readSwipedFrames(swipedTabs, marker)

  useArrowKeys({
    groupRef: listRef,
    stopRole: 'tab',
    axis: pickArrowAxis(orientation),
  })

  function rememberSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setList({ width, height })
    marker.measureAgain()
  }

  const rowStyle = [
    listStyle,
    isInColumn && style,
    isInColumn == false && pickTabsLook(style),
  ]

  // The other direction puts every tab in a new place, and a browser only
  // reports a new size. Drawn anew, they are all measured again.
  const tabList = (
    <View
      key={String(isRightToLeft)}
      ref={listRef}
      accessibilityRole="tablist"
      aria-orientation={orientation}
      style={rowStyle}
      onLayout={rememberSize}
      {...(isDropShown && marker.touches)}
    >
      {variant == 'line' && <View style={baseLineStyle} />}

      {variant == 'border' && isMarkerReady == false && (
        <View style={[baseLineStyle, outlineStyle]} />
      )}

      {isDropShown == false && marker.goal != null && list != null && (
        <MarkerLane style={markerLaneStyle}>
          {swipedFrames == null && (
            <TabsMarker
              goal={marker.goal}
              list={list}
              pageSide={pageSide}
              variant={variant}
              onMove={marker.followMarker}
            />
          )}

          {swipedFrames != null && (
            <SwipedTabsMarker
              frames={swipedFrames}
              list={list}
              pageSide={pageSide}
              position={swipePosition}
              selectedPage={swipedTabs?.indexOf(selectedTab ?? '') ?? 0}
              variant={variant}
              onMove={marker.followMarker}
            />
          )}
        </MarkerLane>
      )}

      {children}

      {isDropShown && Drop != null && marker.goal != null && list != null && (
        <Drop
          goal={marker.goal}
          row={list}
          rowStyle={rowStyle}
          surface={dropSurface}
          onMove={marker.followMarker}
        >
          <DrawnInDrop value={true}>{children}</DrawnInDrop>
        </Drop>
      )}
    </View>
  )

  return (
    <SharedTabsList value={{ variant, pageSide, marker, isMarkerReady }}>
      {isInColumn && tabList}

      {isInColumn == false && (
        <TabsLane
          hasTray={variant == 'default'}
          openFrame={marker.readFrame(selectedTab ?? '')}
          style={pickLaneLook(style)}
        >
          {tabList}
        </TabsLane>
      )}
    </SharedTabsList>
  )
}

// What the look of one tab depends on.
export function useTabPlace(value: string) {
  const isInColumn = useIsInColumn()
  const { variant, marker } = useTabsList()
  const isUnderMarker = isTriggerSelected(marker.shownValue, value)

  return { variant, isInColumn, isUnderMarker }
}

interface TabButtonProps extends TabsTriggerProps {
  // The words of the tab. Empty when it shows more than words.
  label: string
  look: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
}

export function TabButton({
  value,
  children,
  style,
  disabled = false,
  count = null,
  hasDot = false,
  words: passedWords,
  label,
  look,
  pressedStyle,
  disabledStyle,
}: TabButtonProps) {
  const words = useWords('unreadCount', englishUnreadCountWords, passedWords)
  const { tabsId, selectedTab, orientation, rememberDisabledTab } = useTabs()
  const { variant, marker, isMarkerReady } = useTabsList()
  const isInDrop = useContext(DrawnInDrop)

  const isOpen = isTriggerSelected(selectedTab, value)
  const { onLayout, onPress, onPressIn, onPressOut } =
    marker.readChoiceEvents(value)
  let spokenLabel: string | undefined

  if (label != '') {
    spokenLabel = readUnreadLabel({
      label,
      count,
      hasDot,
      describeUnread: words.unread,
    })
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: both functions are new on every drawing and do the same
  useEffect(
    function tellDisabled() {
      if (isInDrop) {
        return
      }

      rememberDisabledTab(value, disabled)
      marker.rememberDisabled(value, disabled)

      return function forgetTab() {
        rememberDisabledTab(value, false)
        marker.rememberDisabled(value, false)
      }
    },
    [value, disabled],
  )

  const face = (
    <>
      {isOpen && isMarkerReady == false && (
        <StillMarker isInColumn={orientation == 'vertical'} variant={variant} />
      )}

      {children}
    </>
  )

  if (isInDrop) {
    return <View style={[look, disabled && disabledStyle, style]}>{face}</View>
  }

  return (
    <Pressable
      accessibilityLabel={spokenLabel}
      accessibilityRole="tab"
      aria-selected={isOpen}
      aria-disabled={disabled}
      disabled={disabled}
      hitSlop={FINGER_ROOM}
      id={writeTabId(tabsId, value)}
      onLayout={onLayout}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={function pickTriggerLook({ pressed }) {
        return [look, pressed && pressedStyle, disabled && disabledStyle, style]
      }}
    >
      {face}
    </Pressable>
  )
}

interface TabPanelProps extends TabsContentProps {
  wordsStyle: StyleProp<TextStyle>
}

export function TabPanel({
  value,
  children,
  style,
  wordsStyle,
}: TabPanelProps) {
  const { selectedTab } = useTabs()

  if (isTriggerSelected(selectedTab, value) == false) {
    return null
  }

  return (
    <OpenPanel style={style} tab={value}>
      {showWords(children, wordsStyle)}
    </OpenPanel>
  )
}

interface OpenPanelProps {
  tab: string
  children: ReactNode
  style: StyleProp<ViewStyle>
}

function OpenPanel({ tab, children, style }: OpenPanelProps) {
  const fadeScale = useFadeScale()
  const { tabsId, hasChangedTab } = useTabs()
  const [opacity] = useState(function createOpacity() {
    if (hasChangedTab) {
      return new Animated.Value(0)
    }

    return new Animated.Value(1)
  })

  useEffect(
    function fadeIn() {
      const fade = Animated.timing(opacity, {
        toValue: 1,
        duration: FADE_MILLISECONDS * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      fade.start()

      return function stopFade() {
        fade.stop()
      }
    },
    [fadeScale, opacity],
  )

  return (
    <Animated.View
      aria-labelledby={writeTabId(tabsId, tab)}
      role="tabpanel"
      style={[style, { opacity }]}
    >
      {children}
    </Animated.View>
  )
}

export function isTriggerSelected(
  selectedTab: string | null,
  triggerTab: string,
): boolean {
  return selectedTab == triggerTab
}

// "Step {number}" arrives as two parts. Empty when there is more than words.
export function readPlainWords(children: ReactNode): string {
  const parts = Children.toArray(children)
  const hasOnlyWords = parts.every(function isWord(part) {
    return typeof part == 'string' || typeof part == 'number'
  })

  if (hasOnlyWords) {
    return parts.join('')
  }

  return ''
}

function useTabs(): TabsState {
  const tabs = useContext(SharedTabs)

  if (tabs == null) {
    throw new Error('Put TabsList, TabsTrigger and TabsContent inside Tabs.')
  }

  return tabs
}

function useTabsList(): TabsListState {
  const tabsList = useContext(SharedTabsList)

  if (tabsList == null) {
    throw new Error('Put TabsTrigger inside TabsList.')
  }

  return tabsList
}

// A phone only draws words inside a Text.
function showWords(
  children: ReactNode,
  wordsStyle: StyleProp<TextStyle>,
): ReactNode {
  if (typeof children == 'string') {
    return <Text style={wordsStyle}>{children}</Text>
  }

  return children
}

// With a height of its own, every page fills what is left of it.
function hasOwnHeight(style: StyleProp<ViewStyle>): boolean {
  const { height, flex, flexGrow } = StyleSheet.flatten(style) ?? {}

  return height != null || (flex ?? 0) > 0 || (flexGrow ?? 0) > 0
}

function pickPageSide(isInColumn: boolean, isRightToLeft: boolean): PageSide {
  if (isInColumn == false) {
    return 'below'
  }

  if (isRightToLeft) {
    return 'left'
  }

  return 'right'
}

function pickArrowAxis(orientation: TabsOrientation) {
  if (orientation == 'vertical') {
    return 'down'
  }

  return 'sideways'
}

// The marker follows a finger once every page's tab is measured.
function readSwipedFrames(
  swipedTabs: readonly string[] | null,
  marker: MarkerChoices,
): readonly MarkerFrame[] | null {
  if (swipedTabs == null) {
    return null
  }

  const frames: MarkerFrame[] = []

  for (const tab of swipedTabs) {
    const frame = marker.readFrame(tab)

    if (frame == null) {
      return null
    }

    frames.push(frame)
  }

  return frames
}
