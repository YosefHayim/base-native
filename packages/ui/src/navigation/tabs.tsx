// Follows the open source component of Untitled UI under the MIT License.
// Copyright (c) 2025 Untitled UI. Keep this note and the full license with it:
// https://github.com/touchmade/touchmade/blob/main/packages/ui/licenses/untitled-ui.txt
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
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { UnreadCount } from '../buttons/unread-count'
import {
  type DescribeUnread,
  englishUnreadCountWords,
  readUnreadLabel,
} from '../buttons/unread-count-words'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useArrowKeys } from '../hooks/use-arrow-keys'
import { useFadeScale, useTimeScale } from '../hooks/use-reduced-motion'
import { useSelectionMotion } from '../hooks/use-selection-motion'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MarkerLane, useIsRightToLeft } from '../motion/moving-marker'
import {
  findNearestFrame,
  type MarkerFrame,
  readRestingGoal,
} from '../motion/moving-marker-shape'
import { SwipedTabsMarker, TabsMarker } from './tabs-marker'
import { writeTabId } from './tabs-page-rules'
import { type TabPage, TabsPages } from './tabs-pages'

type TabsOrientation = 'horizontal' | 'vertical'
type TabsListVariant =
  'default' | 'line' | 'brand' | 'gray' | 'border' | 'minimal' | 'underline'

interface TriggerFrame {
  x: number
  y: number
  width: number
  height: number
}

type TriggerFrames = Readonly<Record<string, TriggerFrame>>

interface SwipedPages {
  tabs: readonly string[]
  // Pages from the first one, 0.5 while a finger is halfway to the second.
  position: Animated.Value
}

interface TabsShared {
  tabsId: string
  selectedTab: string | null
  selectTab: (nextTab: string) => void
  orientation: TabsOrientation
  swipedPages: SwipedPages | null
  rememberDisabledTab: (tab: string, isDisabled: boolean) => void
}

interface TabsListFields {
  // The marker comes once the chosen tab has its place.
  isMeasured: boolean
  // The tab under the marker, also while the marker is on its way.
  shownTab: string | null
  variant: TabsListVariant
  rememberTriggerFrame: (triggerTab: string, frame: TriggerFrame) => void
}

type MovingAmount = Animated.Value | Animated.AnimatedInterpolation<number>

interface SlidingLook {
  height?: MovingAmount
  left?: MovingAmount
  top?: MovingAmount
  width?: MovingAmount
}

interface IndicatorMotion {
  shift: Animated.Value
  span: Animated.Value
  frame: TriggerFrame
  orientation: TabsOrientation
}

interface TriggerLabelProps {
  children: ReactNode
  isSelected: boolean
  variant: TabsListVariant
}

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

interface SlidingIndicatorProps {
  frame: TriggerFrame
  orientation: TabsOrientation
  variant: TabsListVariant
}

interface FollowingIndicatorProps {
  frames: readonly TriggerFrame[]
  position: Animated.Value
  orientation: TabsOrientation
  variant: TabsListVariant
}

interface TabsIndicatorProps {
  frame: TriggerFrame | null
  // The frame of every page, once all are measured and a finger can swipe them.
  pageFrames: readonly TriggerFrame[]
  swipedPages: SwipedPages | null
  selectedTab: string | null
  orientation: TabsOrientation
  variant: TabsListVariant
  onMove: (center: number) => void
}

interface TabsListProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  variant?: TabsListVariant
}

interface TabsTriggerProps {
  value: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
  disabled?: boolean
  count?: number | null
  hasDot?: boolean
  describeUnread?: DescribeUnread
}

interface SpokenTrigger {
  children: ReactNode
  count: number | null
  hasDot: boolean
  describeUnread: DescribeUnread
}

interface TabsContentProps {
  value: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function TriggerLabel({
  children,
  isSelected,
  variant,
}: TriggerLabelProps): ReactNode {
  const looks = useLooks(describeLooks)
  const isStringLabel = typeof children == 'string'

  if (isStringLabel == false) {
    return children
  }

  const labelLook = pickTriggerLabel(isSelected, variant, looks)

  return (
    <Text numberOfLines={1} style={labelLook}>
      {children}
    </Text>
  )
}

export function Tabs({
  children,
  style,
  value: passedTab,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
  swipeable = false,
  entrance,
}: TabsProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const tabsId = useId()
  const startingTab = readStartingTab(defaultValue)
  const [keptTab, setKeptTab] = useState(startingTab)
  const [disabledTabs, setDisabledTabs] = useState<readonly string[]>([])

  function selectTab(nextTab: string) {
    const isKeptHere = passedTab == null

    if (isKeptHere) {
      setKeptTab(nextTab)
    }

    const isMissingChange = onValueChange == null

    if (isMissingChange) {
      return
    }

    onValueChange(nextTab)
  }

  const selectedTab = readSelectedTab(passedTab, keptTab)
  const direction = pickTabsDirection(orientation, looks)
  const extraLook = style ?? null
  const tabsLook = [direction, extraLook]

  function rememberDisabledTab(tab: string, isDisabled: boolean) {
    setDisabledTabs(function keepDisabledTab(currentTabs) {
      if (currentTabs.includes(tab) == isDisabled) {
        return currentTabs
      }

      if (isDisabled) {
        return [...currentTabs, tab]
      }

      return currentTabs.filter(function isAnotherTab(currentTab) {
        return currentTab != tab
      })
    })
  }

  // A finger can't reach what a press can't reach.
  const pages = listPages(children).filter(function canBeShown(page) {
    return page.tab == selectedTab || disabledTabs.includes(page.tab) == false
  })
  const pageTabs = pages.map(function readTab(page) {
    return page.tab
  })
  const selectedPage = Math.max(pageTabs.indexOf(selectedTab ?? ''), 0)

  const [position] = useState(function createPosition() {
    return new Animated.Value(selectedPage)
  })

  if (swipeable == false) {
    const shared: TabsShared = {
      orientation,
      rememberDisabledTab,
      selectTab,
      selectedTab,
      swipedPages: null,
      tabsId,
    }

    return (
      <Entrance preset={entrance}>
        <TabsSelection.Provider value={shared}>
          <View style={tabsLook}>{children}</View>
        </TabsSelection.Provider>
      </Entrance>
    )
  }

  const shared: TabsShared = {
    orientation,
    rememberDisabledTab,
    selectTab,
    selectedTab: selectedTab ?? pageTabs[0] ?? null,
    swipedPages: { tabs: pageTabs, position },
    tabsId,
  }
  const isFilling = isFillingItsParent(style)
  const pagesFillHeight = isFilling || hasOwnHeight(style)

  return (
    <Entrance preset={entrance} style={[looks.wide, isFilling && looks.fill]}>
      <TabsSelection.Provider value={shared}>
        <View style={tabsLook}>
          {listPartsBesidePages(children)}

          <View style={pickPagesFrame(orientation, pagesFillHeight, looks)}>
            <TabsPages
              fillsHeight={pagesFillHeight}
              isRightToLeft={isRightToLeft}
              pages={pages}
              position={position}
              selectedPage={selectedPage}
              tabsId={tabsId}
              onSelectTab={selectTab}
            />
          </View>
        </View>
      </TabsSelection.Provider>
    </Entrance>
  )
}

function listPages(children: ReactNode): readonly TabPage[] {
  const pages: TabPage[] = []

  for (const child of Children.toArray(children)) {
    if (isTabsContent(child)) {
      pages.push({
        tab: child.props.value,
        children: child.props.children,
        style: child.props.style,
      })
    }
  }

  return pages
}

function listPartsBesidePages(children: ReactNode): ReactNode {
  return Children.toArray(children).filter(function isBesidePages(child) {
    return isTabsContent(child) == false
  })
}

function isTabsContent(
  child: ReactNode,
): child is ReactElement<TabsContentProps> {
  return isValidElement<TabsContentProps>(child) && child.type == TabsContent
}

// With a height of its own every page is as high as the tabs, so a list in it
// scrolls. Without one the height follows the page.
function isFillingItsParent(style: StyleProp<ViewStyle>): boolean {
  const ownLook = StyleSheet.flatten(style)

  return ownLook?.flex != null || ownLook?.flexGrow != null
}

function hasOwnHeight(style: StyleProp<ViewStyle>): boolean {
  const ownLook = StyleSheet.flatten(style)

  return ownLook?.height != null
}

function SlidingIndicator({
  frame,
  orientation,
  variant,
}: SlidingIndicatorProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const [shift] = useState(function createStoredShift() {
    return createIndicatorAmount(readIndicatorShift(frame, orientation))
  })
  const [span] = useState(function createStoredSpan() {
    return createIndicatorAmount(readIndicatorSpan(frame, orientation))
  })
  const hasPlaced = useRef(false)

  useEffect(
    function slideIndicator() {
      const motion: IndicatorMotion = {
        frame,
        orientation,
        shift,
        span,
      }

      const isFirstPlace = hasPlaced.current == false

      if (isFirstPlace) {
        placeIndicator(motion)
        hasPlaced.current = true
        return
      }

      playIndicatorSlide(motion, timeScale)
    },
    [frame, orientation, shift, span, timeScale],
  )

  const chrome = pickIndicatorChrome(variant, looks)
  const crossPlace = readCrossPlace(frame, orientation, variant)
  const slidingLook = readSlidingLook(orientation, shift, span)

  return (
    <Animated.View
      pointerEvents="none"
      style={[chrome, crossPlace, slidingLook]}
    />
  )
}

// Never moves by itself: it stands wherever the pages stand.
function FollowingIndicator({
  frames,
  position,
  orientation,
  variant,
}: FollowingIndicatorProps) {
  const looks = useLooks(describeLooks)
  const places = Array.from(frames.keys())
  const [firstFrame] = frames

  if (firstFrame == null) {
    return null
  }

  const shift = position.interpolate({
    inputRange: places,
    outputRange: frames.map(function readShift(frame) {
      return readIndicatorShift(frame, orientation)
    }),
    extrapolate: 'clamp',
  })
  const span = position.interpolate({
    inputRange: places,
    outputRange: frames.map(function readSpan(frame) {
      return readIndicatorSpan(frame, orientation)
    }),
    extrapolate: 'clamp',
  })

  const chrome = pickIndicatorChrome(variant, looks)
  const crossPlace = readCrossPlace(firstFrame, orientation, variant)
  const followingLook = readSlidingLook(orientation, shift, span)

  return (
    <Animated.View
      pointerEvents="none"
      style={[chrome, crossPlace, followingLook]}
    />
  )
}

function TabsIndicator({
  frame,
  pageFrames,
  swipedPages,
  selectedTab,
  orientation,
  variant,
  onMove,
}: TabsIndicatorProps) {
  const looks = useLooks(describeLooks)
  const selectionMotion = useSelectionMotion()
  const isFrameMissing = frame == null

  if (isFrameMissing) {
    return null
  }

  const isMinimal = variant == 'minimal'

  if (isMinimal) {
    return null
  }

  if (selectionMotion == 'liquid') {
    const marker = {
      across: readAcross(frame, orientation, variant),
      isInColumn: orientation == 'vertical',
      onMove,
      style: pickIndicatorChrome(variant, looks),
    }

    if (swipedPages != null && pageFrames.length > 1) {
      return (
        <SwipedTabsMarker
          {...marker}
          frames={pageFrames.map(function readAlong(pageFrame) {
            return readMarkerFrame(pageFrame, orientation)
          })}
          position={swipedPages.position}
          selectedPage={swipedPages.tabs.indexOf(selectedTab ?? '')}
        />
      )
    }

    return (
      <TabsMarker
        {...marker}
        goal={readRestingGoal(readMarkerFrame(frame, orientation), false)}
      />
    )
  }

  if (swipedPages != null && pageFrames.length > 1) {
    return (
      <FollowingIndicator
        frames={pageFrames}
        orientation={orientation}
        position={swipedPages.position}
        variant={variant}
      />
    )
  }

  return (
    <SlidingIndicator
      frame={frame}
      orientation={orientation}
      variant={variant}
    />
  )
}

export function TabsList({
  children,
  style,
  variant = 'default',
}: TabsListProps) {
  const looks = useLooks(describeLooks)
  const shared = useTabsShared()
  const isRightToLeft = useIsRightToLeft()
  const selectionMotion = useSelectionMotion()
  const [frames, setFrames] = useState<TriggerFrames>({})
  const [passedTab, setPassedTab] = useState<string | null>(null)
  const listRef = useRef<ViewInstance | null>(null)

  useArrowKeys({
    groupRef: listRef,
    stopRole: 'tab',
    axis: pickArrowAxis(shared.orientation),
  })

  const direction = pickListDirection(shared.orientation, looks)
  const chrome = pickListChrome(variant, looks)
  const extraLook = style ?? null
  const listLook = [looks.list, direction, chrome, extraLook]

  function rememberTriggerFrame(triggerTab: string, nextFrame: TriggerFrame) {
    function keepFrames(currentFrames: TriggerFrames) {
      return keepTriggerFrames(currentFrames, triggerTab, nextFrame)
    }

    setFrames(keepFrames)
  }

  const selectedFrame = readSelectedFrame(frames, shared.selectedTab)

  function followMarker(center: number) {
    const namedFrames = Object.entries(frames).map(function readAlong([
      tab,
      frame,
    ]) {
      return { tab, ...readMarkerFrame(frame, shared.orientation) }
    })
    const nearestFrame = findNearestFrame(namedFrames, center)

    setPassedTab(nearestFrame?.tab ?? null)
  }

  const listFields: TabsListFields = {
    isMeasured: selectedFrame != null,
    rememberTriggerFrame,
    shownTab: pickShownTab(),
    variant,
  }

  function pickShownTab() {
    const hasMarker = selectedFrame != null && variant != 'minimal'

    if (hasMarker && selectionMotion == 'liquid') {
      return passedTab ?? shared.selectedTab
    }

    return shared.selectedTab
  }

  // The other direction puts every tab in a new place, and a browser only
  // reports a new size. Drawn anew, they are all measured again.
  return (
    <TabsListSelection.Provider value={listFields}>
      <View
        accessibilityRole="tablist"
        key={String(isRightToLeft)}
        ref={listRef}
        style={listLook}
      >
        <MarkerLane>
          <TabsIndicator
            frame={selectedFrame}
            orientation={shared.orientation}
            pageFrames={listPageFrames(frames, shared.swipedPages)}
            selectedTab={shared.selectedTab}
            swipedPages={shared.swipedPages}
            variant={variant}
            onMove={followMarker}
          />
        </MarkerLane>

        {children}
      </View>
    </TabsListSelection.Provider>
  )
}

function pickArrowAxis(orientation: TabsOrientation) {
  switch (orientation) {
    case 'horizontal':
      return 'sideways'

    case 'vertical':
      return 'down'
  }
}

export function TabsTrigger({
  value: triggerTab,
  children,
  style,
  disabled,
  count = null,
  hasDot = false,
  describeUnread,
}: TabsTriggerProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('unreadCount', englishUnreadCountWords, {
    unread: describeUnread,
  })
  const shared = useTabsShared()
  const listFields = useTabsListFields()
  const isDisabled = disabled == true

  const isSelected = readIsTriggerSelected(shared.selectedTab, triggerTab)
  const axis = pickTriggerAxis(shared.orientation, looks)
  const extraLook = style ?? null
  const isSwipeable = shared.swipedPages != null

  // biome-ignore lint/correctness/useExhaustiveDependencies: the function is new in every drawing and always does the same
  useEffect(
    function tellPagesWhatIsDisabled() {
      if (isSwipeable) {
        shared.rememberDisabledTab(triggerTab, isDisabled)
      }
    },
    [isDisabled, isSwipeable, triggerTab],
  )

  function handleTriggerPress() {
    const isPressBlocked = isDisabled

    if (isPressBlocked) {
      return
    }

    shared.selectTab(triggerTab)
  }

  function handleTriggerLayout(layoutEvent: LayoutChangeEvent) {
    const layout = layoutEvent.nativeEvent.layout

    listFields.rememberTriggerFrame(triggerTab, {
      x: layout.x,
      y: layout.y,
      width: layout.width,
      height: layout.height,
    })
  }

  function pickPressableLook({
    pressed,
  }: PressableStateCallbackType): StyleProp<ViewStyle> {
    const isPressBlocked = isDisabled

    if (isPressBlocked) {
      return [
        looks.trigger,
        looks.triggerClear,
        axis,
        looks.disabled,
        extraLook,
      ]
    }

    if (pressed) {
      return [looks.trigger, looks.triggerClear, axis, looks.pressed, extraLook]
    }

    return [looks.trigger, looks.triggerClear, axis, extraLook]
  }

  function showFace() {
    const label = (
      <TriggerLabel
        isSelected={listFields.shownTab == triggerTab}
        variant={listFields.variant}
      >
        {children}
      </TriggerLabel>
    )

    if (count == null && hasDot == false) {
      return label
    }

    return (
      <View style={looks.labelWithCount}>
        {label}
        <UnreadCount count={count} hasDot={hasDot} variant="quiet" />
      </View>
    )
  }

  const spokenWords = readSpokenWords({
    children,
    count,
    hasDot,
    describeUnread: words.unread,
  })

  return (
    <Pressable
      aria-label={spokenWords}
      accessibilityRole="tab"
      accessibilityState={{ disabled: isDisabled, selected: isSelected }}
      disabled={isDisabled}
      nativeID={writeTabId(shared.tabsId, triggerTab)}
      onLayout={handleTriggerLayout}
      style={pickPressableLook}
      onPress={handleTriggerPress}
    >
      {isSelected && listFields.isMeasured == false && (
        <View
          style={[
            pickIndicatorChrome(listFields.variant, looks),
            pickFirstPlace(listFields.variant, shared.orientation),
          ]}
        />
      )}
      {showFace()}
    </Pressable>
  )
}

function readSpokenWords({
  children,
  count,
  hasDot,
  describeUnread,
}: SpokenTrigger): string | undefined {
  if (typeof children != 'string') {
    return undefined
  }

  return readUnreadLabel({ label: children, count, hasDot, describeUnread })
}

export function TabsContent({
  value: panelTab,
  children,
  style,
}: TabsContentProps) {
  const looks = useLooks(describeLooks)
  const shared = useTabsShared()
  const fadeScale = useFadeScale()
  const [opacity] = useState(createHiddenOpacity)
  const isPanelSelected = readIsTriggerSelected(shared.selectedTab, panelTab)

  useEffect(
    function fadePanelIn() {
      const isPanelHidden = isPanelSelected == false

      if (isPanelHidden) {
        opacity.setValue(0)
        return
      }

      playPanelEntrance(opacity, fadeScale)
    },
    [fadeScale, isPanelSelected, opacity],
  )

  if (isPanelSelected == false) {
    return null
  }

  const extraLook = style ?? null
  const panelLook = [looks.panel, extraLook, { opacity }]

  return (
    <Animated.View
      aria-labelledby={writeTabId(shared.tabsId, panelTab)}
      role="tabpanel"
      style={panelLook}
    >
      {children}
    </Animated.View>
  )
}
const listInset = 3
const lineListGap = 4
const outlineWidth = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    tabsColumn: {
      flexDirection: 'column',
      gap: design.actionGap,
    },
    tabsRow: {
      flexDirection: 'row',
      gap: design.actionGap,
    },
    list: {
      alignItems: 'center',
      alignSelf: 'flex-start',
      position: 'relative',
      padding: listInset,
    },
    listRow: {
      flexDirection: 'row',
    },
    listColumn: {
      alignItems: 'stretch',
      flexDirection: 'column',
    },
    listDefault: {
      backgroundColor: design.secondary,
      borderRadius: design.radiusLarge,
    },
    listLine: {
      backgroundColor: design.transparent,
      gap: lineListGap,
    },
    listOpen: {
      backgroundColor: design.transparent,
      gap: design.actionGap,
      padding: 0,
    },
    trigger: {
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.buttonPaddingExtraSmall,
      paddingVertical: design.captionGap,
      position: 'relative',
    },
    triggerHorizontal: {
      flexGrow: 1,
      justifyContent: 'center',
    },
    triggerVertical: {
      alignItems: 'flex-start',
      justifyContent: 'center',
    },
    triggerClear: {
      backgroundColor: design.transparent,
    },
    indicator: {
      position: 'absolute',
      backgroundColor: design.background,
      borderRadius: design.radiusMedium,
    },
    lineIndicator: {
      position: 'absolute',
      backgroundColor: design.primary,
    },
    brandIndicator: {
      position: 'absolute',
      backgroundColor: design.primary,
      borderRadius: design.radiusMedium,
    },
    grayIndicator: {
      position: 'absolute',
      backgroundColor: design.secondary,
      borderRadius: design.radiusMedium,
    },
    borderIndicator: {
      position: 'absolute',
      backgroundColor: design.transparent,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderWidth: outlineWidth,
    },
    minimalIndicator: {
      position: 'absolute',
      backgroundColor: design.transparent,
    },
    underlineIndicator: {
      position: 'absolute',
      backgroundColor: design.primary,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    pressed: {
      opacity: 0.6,
    },
    label: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    labelWithCount: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    labelSelected: {
      color: design.foreground,
    },
    labelOnBrand: {
      color: design.primaryForeground,
    },
    labelIdle: {
      color: design.mutedForeground,
    },
    panel: {
      flexGrow: 1,
    },
    fill: {
      flex: 1,
    },
    wide: {
      alignSelf: 'stretch',
    },
    pagesBesideList: {
      flexGrow: 1,
      flexBasis: 0,
      minWidth: 0,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function isTriggerSelected(
  selectedTab: string,
  triggerTab: string,
): boolean {
  const isSameTab = selectedTab == triggerTab

  return isSameTab
}

function readStartingTab(defaultValue: string | undefined): string | null {
  const isDefaultMissing = defaultValue == null

  if (isDefaultMissing) {
    return null
  }

  return defaultValue
}

function readSelectedTab(
  passedTab: string | undefined,
  keptTab: string | null,
): string | null {
  const isControlled = passedTab != null

  if (isControlled) {
    return passedTab
  }

  return keptTab
}

function readIsTriggerSelected(
  selectedTab: string | null,
  triggerTab: string,
): boolean {
  const isThereNoSelectedTab = selectedTab == null

  if (isThereNoSelectedTab) {
    return false
  }

  return isTriggerSelected(selectedTab, triggerTab)
}

function pickTabsDirection(
  orientation: TabsOrientation,
  looks: Looks,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.tabsColumn

    case 'vertical':
      return looks.tabsRow
  }
}

function pickPagesFrame(
  orientation: TabsOrientation,
  isFilling: boolean,
  looks: Looks,
) {
  if (orientation == 'vertical') {
    return looks.pagesBesideList
  }

  if (isFilling) {
    return looks.fill
  }

  return null
}

function pickListDirection(
  orientation: TabsOrientation,
  looks: Looks,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.listRow

    case 'vertical':
      return looks.listColumn
  }
}

function pickListChrome(variant: TabsListVariant, looks: Looks): ViewStyle {
  switch (variant) {
    case 'default':
      return looks.listDefault

    case 'line':
      return looks.listLine

    case 'brand':
      return looks.listOpen

    case 'gray':
      return looks.listOpen

    case 'border':
      return looks.listOpen

    case 'minimal':
      return looks.listOpen

    case 'underline':
      return looks.listOpen
  }
}

function pickTriggerAxis(
  orientation: TabsOrientation,
  looks: Looks,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.triggerHorizontal

    case 'vertical':
      return looks.triggerVertical
  }
}

function pickSelectedLabelLook(variant: TabsListVariant, looks: Looks) {
  switch (variant) {
    case 'default':
      return looks.labelSelected

    case 'line':
      return looks.labelSelected

    case 'brand':
      return looks.labelOnBrand

    case 'gray':
      return looks.labelSelected

    case 'border':
      return looks.labelSelected

    case 'minimal':
      return looks.labelSelected

    case 'underline':
      return looks.labelSelected
  }
}

function pickTriggerLabel(
  isSelected: boolean,
  variant: TabsListVariant,
  looks: Looks,
) {
  const isChosen = isSelected

  if (isChosen) {
    const selectedLook = pickSelectedLabelLook(variant, looks)

    return [looks.label, selectedLook]
  }

  return [looks.label, looks.labelIdle]
}

function isSameTriggerFrame(
  currentFrame: TriggerFrame,
  nextFrame: TriggerFrame,
): boolean {
  const isSameX = currentFrame.x == nextFrame.x

  if (isSameX == false) {
    return false
  }

  const isSameY = currentFrame.y == nextFrame.y

  if (isSameY == false) {
    return false
  }

  const isSameWidth = currentFrame.width == nextFrame.width

  if (isSameWidth == false) {
    return false
  }

  const isSameHeight = currentFrame.height == nextFrame.height

  if (isSameHeight == false) {
    return false
  }

  return true
}

function keepTriggerFrames(
  currentFrames: TriggerFrames,
  triggerTab: string,
  nextFrame: TriggerFrame,
): TriggerFrames {
  const currentFrame = currentFrames[triggerTab]

  const isMissing = currentFrame == null

  if (isMissing) {
    return {
      ...currentFrames,
      [triggerTab]: nextFrame,
    }
  }

  const isUnchanged = isSameTriggerFrame(currentFrame, nextFrame)

  if (isUnchanged) {
    return currentFrames
  }

  return {
    ...currentFrames,
    [triggerTab]: nextFrame,
  }
}

function readSelectedFrame(
  frames: TriggerFrames,
  selectedTab: string | null,
): TriggerFrame | null {
  const isThereNoSelectedTab = selectedTab == null

  if (isThereNoSelectedTab) {
    return null
  }

  const frame = frames[selectedTab]

  const isFrameMissing = frame == null

  if (isFrameMissing) {
    return null
  }

  return frame
}

// Empty until every page has its frame, because the marker needs a stop for each.
function listPageFrames(
  frames: TriggerFrames,
  swipedPages: SwipedPages | null,
): readonly TriggerFrame[] {
  if (swipedPages == null) {
    return []
  }

  const pageFrames: TriggerFrame[] = []

  for (const tab of swipedPages.tabs) {
    const frame = frames[tab]

    if (frame == null) {
      return []
    }

    pageFrames.push(frame)
  }

  return pageFrames
}

// Along the way it moves, a column is read like a row.
function readMarkerFrame(
  frame: TriggerFrame,
  orientation: TabsOrientation,
): MarkerFrame {
  return {
    left: readIndicatorShift(frame, orientation),
    width: readIndicatorSpan(frame, orientation),
  }
}

function readAcross(
  frame: TriggerFrame,
  orientation: TabsOrientation,
  variant: TabsListVariant,
) {
  if (variant == 'line' || variant == 'underline') {
    return {
      start: readLineStart(frame, orientation),
      size: LINE_BAR_THICKNESS,
    }
  }

  if (orientation == 'vertical') {
    return { start: frame.x, size: frame.width }
  }

  return { start: frame.y, size: frame.height }
}

// Inside the chosen tab, where the marker will stand.
function pickFirstPlace(
  variant: TabsListVariant,
  orientation: TabsOrientation,
): ViewStyle {
  if (variant != 'line' && variant != 'underline') {
    return { left: 0, right: 0, top: 0, bottom: 0 }
  }

  if (orientation == 'vertical') {
    return { right: 0, top: 0, bottom: 0, width: LINE_BAR_THICKNESS }
  }

  return { left: 0, right: 0, bottom: 0, height: LINE_BAR_THICKNESS }
}

function readIndicatorShift(
  frame: TriggerFrame,
  orientation: TabsOrientation,
): number {
  switch (orientation) {
    case 'horizontal':
      return frame.x

    case 'vertical':
      return frame.y
  }
}

function readIndicatorSpan(
  frame: TriggerFrame,
  orientation: TabsOrientation,
): number {
  switch (orientation) {
    case 'horizontal':
      return frame.width

    case 'vertical':
      return frame.height
  }
}

function readLineStart(
  frame: TriggerFrame,
  orientation: TabsOrientation,
): number {
  switch (orientation) {
    case 'horizontal':
      return frame.y + frame.height - LINE_BAR_THICKNESS

    case 'vertical':
      return frame.x + frame.width - LINE_BAR_THICKNESS
  }
}

function readDefaultCrossPlace(
  frame: TriggerFrame,
  orientation: TabsOrientation,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return {
        top: frame.y,
        height: frame.height,
      }

    case 'vertical':
      return {
        left: frame.x,
        width: frame.width,
      }
  }
}

function readLineCrossPlace(
  frame: TriggerFrame,
  orientation: TabsOrientation,
): ViewStyle {
  const lineStart = readLineStart(frame, orientation)

  switch (orientation) {
    case 'horizontal':
      return {
        top: lineStart,
        height: LINE_BAR_THICKNESS,
      }

    case 'vertical':
      return {
        left: lineStart,
        width: LINE_BAR_THICKNESS,
      }
  }
}

function readCrossPlace(
  frame: TriggerFrame,
  orientation: TabsOrientation,
  variant: TabsListVariant,
): ViewStyle {
  switch (variant) {
    case 'default':
      return readDefaultCrossPlace(frame, orientation)

    case 'line':
      return readLineCrossPlace(frame, orientation)

    case 'brand':
      return readDefaultCrossPlace(frame, orientation)

    case 'gray':
      return readDefaultCrossPlace(frame, orientation)

    case 'border':
      return readDefaultCrossPlace(frame, orientation)

    case 'minimal':
      return readDefaultCrossPlace(frame, orientation)

    case 'underline':
      return readLineCrossPlace(frame, orientation)
  }
}

function pickIndicatorChrome(
  variant: TabsListVariant,
  looks: Looks,
): ViewStyle {
  switch (variant) {
    case 'default':
      return looks.indicator

    case 'line':
      return looks.lineIndicator

    case 'brand':
      return looks.brandIndicator

    case 'gray':
      return looks.grayIndicator

    case 'border':
      return looks.borderIndicator

    case 'minimal':
      return looks.minimalIndicator

    case 'underline':
      return looks.underlineIndicator
  }
}

function readSlidingLook(
  orientation: TabsOrientation,
  shift: MovingAmount,
  span: MovingAmount,
): SlidingLook {
  switch (orientation) {
    case 'horizontal':
      return {
        left: shift,
        width: span,
      }

    case 'vertical':
      return {
        top: shift,
        height: span,
      }
  }
}

function createIndicatorAmount(start: number) {
  return new Animated.Value(start)
}

function playIndicatorSlide(motion: IndicatorMotion, timeScale: number) {
  const nextShift = readIndicatorShift(motion.frame, motion.orientation)
  const nextSpan = readIndicatorSpan(motion.frame, motion.orientation)

  const slideMilliseconds = SLIDE_MILLISECONDS * timeScale

  // Width is not a transform, so the native driver cannot run it.
  const slide = Animated.timing(motion.shift, {
    toValue: nextShift,
    duration: slideMilliseconds,
    useNativeDriver: false,
  })

  const resize = Animated.timing(motion.span, {
    toValue: nextSpan,
    duration: slideMilliseconds,
    useNativeDriver: false,
  })

  const travel = Animated.parallel([slide, resize])

  travel.start()
}

function useTabsShared(): TabsShared {
  const shared = useContext(TabsSelection)

  const isMissingShared = shared == null

  if (isMissingShared) {
    throw new Error('Tabs parts must sit inside Tabs')
  }

  return shared
}

function useTabsListFields(): TabsListFields {
  const listFields = useContext(TabsListSelection)

  const isMissingList = listFields == null

  if (isMissingList) {
    throw new Error('TabsTrigger must sit inside TabsList')
  }

  return listFields
}

function placeIndicator(motion: IndicatorMotion) {
  const nextShift = readIndicatorShift(motion.frame, motion.orientation)
  const nextSpan = readIndicatorSpan(motion.frame, motion.orientation)

  motion.shift.setValue(nextShift)
  motion.span.setValue(nextSpan)
}

function createHiddenOpacity() {
  return new Animated.Value(0)
}

function canUseNativeDriver(): boolean {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return false
  }

  return true
}

function playPanelEntrance(opacity: Animated.Value, fadeScale: number) {
  const fade = Animated.timing(opacity, {
    toValue: 1,
    duration: SLIDE_MILLISECONDS * fadeScale,
    useNativeDriver: canUseNativeDriver(),
  })

  fade.start()
}

const LINE_BAR_THICKNESS = 2
const SLIDE_MILLISECONDS = 200

const TabsSelection = createContext<TabsShared | null>(null)
const TabsListSelection = createContext<TabsListFields | null>(null)

prepareLooks(describeLooks)
