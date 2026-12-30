import {
  Children,
  createContext,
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
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { UnreadCount } from '../buttons/unread-count'
import {
  englishUnreadCountWords,
  readUnreadLabel,
  type UnreadCountWords,
} from '../buttons/unread-count-words'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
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
  UNDERLINE_WIDTH,
} from './tabs-marker'
import { OUTLINE_WIDTH, readTabCorner, TRAY_EDGE } from './tabs-open-tab'
import type { PageSide, TabListSize } from './tabs-opening'
import { writeTabId } from './tabs-page-rules'
import { type TabPage, TabsPages } from './tabs-pages'
import { StillMarker } from './tabs-still-marker'

type TabsOrientation = 'horizontal' | 'vertical'

interface TabsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  value?: string
  defaultValue?: string
  onValueChange?: (selected: string) => void
  orientation?: TabsOrientation
  swipeable?: boolean
  entrance?: EntrancePreset
}

interface TabsState {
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

const SharedTabs = createContext<TabsState | null>(null)

export function Tabs({
  children,
  style,
  value,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
  swipeable = false,
  entrance,
}: TabsProps) {
  const styles = useStyles(createStyles)
  const tabsId = useId()
  const isRightToLeft = useRightToLeft()
  const [currentTab, changeTab] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [disabledTabs, setDisabledTabs] = useState<readonly string[]>([])

  const parts = Children.toArray(children)
  const panels = parts.filter(isTabsContent)
  const pages = panels
    .map(function readPage({ props }): TabPage {
      return {
        tab: props.value,
        style: props.style,
        children: showWords(props.children),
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
      <Entrance
        preset={entrance}
        style={[
          styles.tabs,
          orientation == 'vertical' && styles.tabsBesidePage,
          style,
        ]}
      >
        {parts.map(showPart)}
      </Entrance>
    </SharedTabs>
  )
}

interface TabsListProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  variant?: TabsListVariant
  // A clear drop in front of the tabs, such as GlassDrop from glass-drop. It
  // glides sideways, so tabs below each other keep their usual mark.
  drop?: TabDrop
}

interface TabsListState {
  variant: TabsListVariant
  pageSide: PageSide
  marker: MarkerChoices
  // The moving marker is drawn. Before that the open tab draws its own.
  isMarkerReady: boolean
}

const SharedTabsList = createContext<TabsListState | null>(null)
// Inside the drop the tabs are drawn once more, only to be looked at.
const DrawnInDrop = createContext(false)

export function TabsList({
  children,
  style,
  variant = 'default',
  drop: Drop,
}: TabsListProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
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

  const listStyle = [
    styles.list,
    pickListLook(variant, styles),
    isInColumn && styles.listInColumn,
    isInColumn && variant == 'default' && styles.trayInColumn,
    isInColumn && variant == 'border' && styles.linedListInColumn,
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
      style={listStyle}
      onLayout={rememberSize}
      {...(isDropShown && marker.touches)}
    >
      {variant == 'line' && (
        <View
          style={[styles.baseLine, isInColumn && styles.baseLineBesidePage]}
        />
      )}

      {variant == 'border' && isMarkerReady == false && (
        <View
          style={[
            styles.baseLine,
            styles.stillOutline,
            isInColumn && styles.baseLineBesidePage,
            isInColumn && styles.stillOutlineBesidePage,
          ]}
        />
      )}

      {isDropShown == false && marker.goal != null && list != null && (
        <MarkerLane style={styles.markerLane}>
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
          rowStyle={listStyle}
          surface={pickDropSurface(variant, design)}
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

interface TabsTriggerProps {
  value: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
  disabled?: boolean
  count?: number | null
  hasDot?: boolean
  words?: SomeWords<UnreadCountWords>
}

export function TabsTrigger({
  value,
  children,
  style,
  disabled = false,
  count = null,
  hasDot = false,
  words: passedWords,
}: TabsTriggerProps) {
  const styles = useStyles(createStyles)
  const words = useWords('unreadCount', englishUnreadCountWords, passedWords)
  const { tabsId, selectedTab, orientation, rememberDisabledTab } = useTabs()
  const { variant, marker, isMarkerReady } = useTabsList()
  const isInDrop = useContext(DrawnInDrop)

  const isOpen = isTriggerSelected(selectedTab, value)
  const isUnderMarker = isTriggerSelected(marker.shownValue, value)
  const isInColumn = orientation == 'vertical'
  const isBare = isBareVariant(variant)
  const { onLayout, onPress, onPressIn, onPressOut } =
    marker.readChoiceEvents(value)
  const label = readPlainWords(children)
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
        <StillMarker isInColumn={isInColumn} variant={variant} />
      )}

      {label != '' && (
        <Text
          numberOfLines={1}
          style={[
            styles.label,
            isUnderMarker && styles.openLabel,
            isUnderMarker && variant == 'brand' && styles.brandLabel,
          ]}
        >
          {label}
        </Text>
      )}

      {label == '' && children}

      <UnreadCount count={count} hasDot={hasDot} variant="quiet" />
    </>
  )

  if (isInDrop) {
    return (
      <View
        style={[
          styles.trigger,
          isBare && styles.bareTrigger,
          disabled && styles.disabledTrigger,
          style,
        ]}
      >
        {face}
      </View>
    )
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
        return [
          styles.trigger,
          isBare && styles.bareTrigger,
          isInColumn && styles.triggerInColumn,
          isInColumn && isBare && styles.bareTriggerInColumn,
          pressed && styles.pressedTrigger,
          disabled && styles.disabledTrigger,
          style,
        ]
      }}
    >
      {face}
    </Pressable>
  )
}

interface TabsContentProps {
  value: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TabsContent({ value, children, style }: TabsContentProps) {
  const { selectedTab } = useTabs()

  if (isTriggerSelected(selectedTab, value) == false) {
    return null
  }

  return (
    <OpenPanel style={style} tab={value}>
      {showWords(children)}
    </OpenPanel>
  )
}

interface OpenPanelProps {
  tab: string
  children: ReactNode
  style: StyleProp<ViewStyle>
}

function OpenPanel({ tab, children, style }: OpenPanelProps) {
  const styles = useStyles(createStyles)
  const fadeScale = useFadeScale()
  const { tabsId, orientation, hasChangedTab } = useTabs()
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
      style={[
        orientation == 'vertical' && styles.panelBesideTabs,
        style,
        { opacity },
      ]}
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

function isTabsContent(
  part: ReactNode,
): part is ReactElement<TabsContentProps> {
  return isValidElement(part) && part.type == TabsContent
}

// A phone only draws words inside a Text.
function showWords(children: ReactNode): ReactNode {
  if (typeof children == 'string') {
    return <PanelWords>{children}</PanelWords>
  }

  return children
}

function PanelWords({ children }: { children: string }) {
  const styles = useStyles(createStyles)

  return <Text style={styles.panelWords}>{children}</Text>
}

// "Step {number}" arrives as two parts. Empty when there is more than words.
function readPlainWords(children: ReactNode): string {
  const parts = Children.toArray(children)
  const hasOnlyWords = parts.every(function isWord(part) {
    return typeof part == 'string' || typeof part == 'number'
  })

  if (hasOnlyWords) {
    return parts.join('')
  }

  return ''
}

// With a height of its own, every page fills what is left of it.
function hasOwnHeight(style: StyleProp<ViewStyle>): boolean {
  const { height, flex, flexGrow } = StyleSheet.flatten(style) ?? {}

  return height != null || (flex ?? 0) > 0 || (flexGrow ?? 0) > 0
}

// The drop is filled with what lies behind the tabs, so they don't show twice.
function pickDropSurface(variant: TabsListVariant, design: Design) {
  if (variant == 'default') {
    return design.secondary
  }

  if (variant == 'brand') {
    return design.primary
  }

  return design.background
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

// Only words, without a plate or a tray. They start where the page starts.
function isBareVariant(variant: TabsListVariant): boolean {
  return variant == 'line' || variant == 'underline' || variant == 'minimal'
}

function pickListLook(variant: TabsListVariant, styles: Styles) {
  if (variant == 'default') {
    return styles.tray
  }

  if (variant == 'border') {
    return styles.linedList
  }

  if (isBareVariant(variant)) {
    return styles.bareList
  }

  return styles.plates
}

const FADE_MILLISECONDS = 180
const FINGER_ROOM = { top: 4, bottom: 4 }
const WORD_GAP = 20

function createStyles(design: Design) {
  const tabCorner = readTabCorner(design)

  const styles = StyleSheet.create({
    tabs: {
      gap: design.actionGap,
      minWidth: 0,
    },
    tabsBesidePage: {
      columnGap: design.dialogGap,
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    panelBesideTabs: {
      flex: 1,
      minWidth: 0,
    },
    panelWords: {
      color: design.foreground,
      fontSize: design.bodySize,
    },
    list: {
      flexGrow: 1,
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    listInColumn: {
      flexGrow: 0,
      flexDirection: 'column',
      rowGap: 0,
    },
    tray: {
      paddingHorizontal: TRAY_EDGE,
      backgroundColor: design.secondary,
      borderRadius: design.radiusLarge,
    },
    trayInColumn: {
      paddingHorizontal: 0,
      paddingVertical: TRAY_EDGE,
    },
    // Room for the foot of the first and the last tab.
    linedList: {
      paddingHorizontal: tabCorner,
    },
    linedListInColumn: {
      paddingHorizontal: 0,
      paddingVertical: tabCorner,
    },
    bareList: {
      gap: WORD_GAP,
    },
    plates: {
      gap: TRAY_EDGE,
    },
    markerLane: {
      alignItems: 'stretch',
      justifyContent: 'flex-start',
    },
    baseLine: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 0,
      height: UNDERLINE_WIDTH,
      backgroundColor: design.border,
    },
    baseLineBesidePage: {
      start: 'auto',
      top: 0,
      height: 'auto',
      width: UNDERLINE_WIDTH,
    },
    stillOutline: {
      height: OUTLINE_WIDTH,
      backgroundColor: design.foreground,
    },
    stillOutlineBesidePage: {
      height: 'auto',
      width: OUTLINE_WIDTH,
    },
    trigger: {
      flexGrow: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
      minHeight: design.controlHeight,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderRadius: design.radiusMedium,
      // The list cuts off what stands out, so the ring of the keyboard is inside.
      outlineOffset: -2,
    },
    triggerInColumn: {
      flexGrow: 0,
      justifyContent: 'flex-start',
    },
    bareTrigger: {
      flexGrow: 0,
      paddingHorizontal: 0,
    },
    bareTriggerInColumn: {
      paddingEnd: design.dialogGap,
    },
    pressedTrigger: {
      opacity: 0.6,
    },
    disabledTrigger: {
      opacity: design.disabledOpacity,
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      // One line that may end in dots cuts off a g that hangs lower than this.
      lineHeight: design.labelSize + 6,
      fontWeight: '500',
    },
    openLabel: {
      color: design.foreground,
    },
    brandLabel: {
      color: design.primaryForeground,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

prepareStyles(createStyles)
