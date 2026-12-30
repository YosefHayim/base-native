import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type GestureResponderEvent,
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
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { FirstFrameRules } from '../device/first-frame-rules'
import { KEEP_FINGER } from '../device/keep-finger'
import { canUseNativeDriver } from '../device/native-driver'
import { focusFirstButton } from '../device/undo-focus'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useBackButton } from '../hooks/use-back-button'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { glideEase } from '../hooks/use-glide'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { SplitViewDivider } from './split-view-divider'
import { giveFocusBack, readFocusedElement } from './split-view-focus'
import {
  closesDetail,
  hasRoomForBoth,
  limitListWidth,
} from './split-view-sizes'
import { englishSplitViewWords, type SplitViewWords } from './split-view-words'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

interface SplitViewProps {
  list: ReactNode
  detail: ReactNode
  // Whether something of the list is chosen.
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  // Stands beside the list while nothing is chosen.
  empty?: ReactNode
  // The name of the list, on the way back to it.
  listTitle?: string
  listWidth?: number
  defaultListWidth?: number
  onListWidthChange?: (listWidth: number) => void
  leastListWidth?: number
  leastDetailWidth?: number
  // Without it the detail draws its own, with useSplitView.
  backButton?: boolean
  words?: Partial<SplitViewWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SplitViewNow {
  // Both beside each other.
  isSplit: boolean
  goBack: () => void
}

const SharedSplitView = createContext<SplitViewNow>({
  isSplit: false,
  goBack() {},
})

// For a detail with a header of its own.
export function useSplitView(): SplitViewNow {
  return useContext(SharedSplitView)
}

const NOT_MEASURED = 0

export function SplitView({
  list,
  detail,
  open,
  defaultOpen = false,
  onOpenChange,
  empty,
  listTitle,
  listWidth,
  defaultListWidth = 320,
  onListWidthChange,
  leastListWidth = 240,
  leastDetailWidth = 320,
  backButton = true,
  words: passedWords,
  style,
  entrance,
}: SplitViewProps) {
  const styles = useStyles(createStyles)
  const words = useWords('splitView', englishSplitViewWords, passedWords)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [viewWidth, setViewWidth] = useState(NOT_MEASURED)
  const [settledListWidth, changeListWidth] = useOwnValue(
    listWidth,
    defaultListWidth,
    onListWidthChange,
  )
  const [movedListWidth, setMovedListWidth] = useState<number | null>(null)

  const viewId = `split-view-${useId().replaceAll(':', '')}`
  const limits = { viewWidth, leastListWidth, leastDetailWidth }
  const isMeasured = viewWidth != NOT_MEASURED
  const isSplit = isMeasured && hasRoomForBoth(limits)
  const isStacked = isMeasured && isSplit == false
  const wantedListWidth = movedListWidth ?? settledListWidth
  const shownListWidth = limitListWidth(wantedListWidth, limits)

  const shownDetail = useLastDetail(detail, isOpen)
  const { listRef, detailRef } = useStackedFocus(isStacked, isOpen)
  const slide = useDetailSlide({ isOpen, isStacked, viewWidth })

  function goBack() {
    changeOpen(false)
  }

  useBackButton(isStacked && isOpen, goBack)

  function measureView(event: LayoutChangeEvent) {
    setViewWidth(event.nativeEvent.layout.width)
  }

  function settleListWidth(nextWidth: number) {
    setMovedListWidth(null)
    changeListWidth(nextWidth)
  }

  function pickListPlace() {
    if (isSplit) {
      return { width: shownListWidth }
    }

    if (isStacked) {
      return [styles.stacked, { transform: [{ translateX: slide.listShift }] }]
    }

    if (Platform.OS == 'web') {
      return [
        styles.unmeasured,
        styles.givesWay,
        { flexBasis: wantedListWidth, minWidth: leastListWidth },
      ]
    }

    return [styles.unmeasured, { flexBasis: shownListWidth, flexGrow: 1 }]
  }

  function pickDetailPlace() {
    if (isSplit) {
      // The view may turn narrow before it is measured again. The words keep
      // their lines until then.
      return [styles.besideList, { minWidth: leastDetailWidth }]
    }

    if (isStacked) {
      return [
        styles.stacked,
        styles.stackedDetail,
        { transform: [{ translateX: slide.detailShift }] },
      ]
    }

    return [styles.unmeasured, styles.wrapped, { minWidth: leastDetailWidth }]
  }

  const isListHidden = isStacked && isOpen
  const isDetailHidden = isStacked && isOpen == false
  const needsRules = isMeasured == false && Platform.OS == 'web'
  // Until then rules decide whether both are there. A list beside its detail
  // marks the open row, and where the list is alone no row is open.
  const seemsSplit = isSplit || needsRules

  return (
    <SharedSplitView value={{ isSplit: seemsSplit, goBack }}>
      <Entrance preset={entrance} style={[styles.frame, style]}>
        {needsRules && (
          <FirstFrameRules
            rules={writeStackedRules({
              viewId,
              isOpen,
              leastWidth: leastListWidth + leastDetailWidth,
            })}
          />
        )}

        <View
          id={viewId}
          style={[
            styles.panes,
            isMeasured == false && Platform.OS != 'web' && styles.wrap,
          ]}
          onLayout={measureView}
        >
          <Animated.View
            aria-hidden={isListHidden}
            id={`${viewId}-list`}
            inert={isListHidden}
            ref={listRef}
            style={[styles.pane, pickListPlace()]}
          >
            {list}
            {isStacked && (
              <Animated.View
                pointerEvents="none"
                style={[styles.shade, { opacity: slide.shade }]}
              />
            )}
          </Animated.View>

          <Animated.View
            aria-hidden={isDetailHidden}
            id={`${viewId}-detail`}
            inert={isDetailHidden}
            ref={detailRef}
            style={[styles.pane, pickDetailPlace()]}
          >
            {needsRules && (
              <View id={`${viewId}-line`} style={styles.firstLine} />
            )}
            {(isStacked || needsRules) && backButton && (
              <View id={`${viewId}-back`}>
                <BackBar listTitle={listTitle} words={words} onPress={goBack} />
              </View>
            )}
            <View style={styles.detail}>
              {(isOpen || isStacked) && shownDetail}
              {isOpen == false && isStacked == false && (
                <Empty words={words}>{empty}</Empty>
              )}
            </View>
          </Animated.View>

          {isStacked && isOpen && (
            <EdgeSwipe
              follow={slide.follow}
              way={viewWidth + SHADOW_ROOM}
              onClose={goBack}
              onStay={slide.showDetail}
            />
          )}

          {isSplit && (
            <SplitViewDivider
              limits={limits}
              listWidth={shownListWidth}
              usualWidth={defaultListWidth}
              words={words}
              onMove={setMovedListWidth}
              onSettle={settleListWidth}
            />
          )}
        </View>
      </Entrance>
    </SharedSplitView>
  )
}

interface StackedRules {
  viewId: string
  isOpen: boolean
  // Narrower than this only one of the two is there.
  leastWidth: number
}

function writeStackedRules({ viewId, isOpen, leastWidth }: StackedRules) {
  let shown = 'list'
  let hidden = 'detail'

  if (isOpen) {
    shown = 'detail'
    hidden = 'list'
  }

  // The clear side takes the room of the hair of light that comes with the
  // shadow, so no word moves to another line.
  const alone = [
    `#${viewId}-${hidden},#${viewId}-line{display:none !important}`,
    `#${viewId}-${shown}{flex:1 1 100% !important;min-width:0 !important}`,
    `#${viewId}-detail{border-inline-start:1px solid transparent !important}`,
  ]

  return [
    `#${viewId}{container-type:inline-size}`,
    `@container (width >= ${leastWidth}px){#${viewId}-back{display:none !important}}`,
    `@container (width < ${leastWidth}px){${alone.join('')}}`,
  ]
}

// The app takes the detail away as soon as nothing is chosen. It still has to
// be there while it slides out.
function useLastDetail(detail: ReactNode, isOpen: boolean) {
  const [lastDetail, setLastDetail] = useState(detail)

  if (isOpen && detail != lastDetail) {
    setLastDetail(detail)
    return detail
  }

  return lastDetail
}

// The focus goes to the back button, and later back to the row it came from.
function useStackedFocus(isStacked: boolean, isOpen: boolean) {
  const listRef = useRef<ViewInstance>(null)
  const detailRef = useRef<ViewInstance>(null)
  const pressedRow = useRef<unknown>(null)
  const wasOpen = useRef(isOpen)

  useLayoutEffect(
    function moveFocus() {
      if (wasOpen.current == isOpen) {
        return
      }

      wasOpen.current = isOpen

      if (isStacked == false) {
        return
      }

      if (isOpen) {
        pressedRow.current = readFocusedElement()
        focusFirstButton(detailRef.current)
        return
      }

      giveFocusBack(pressedRow.current)
    },
    [isOpen, isStacked],
  )

  return { listRef, detailRef }
}

interface DetailSlide {
  isOpen: boolean
  isStacked: boolean
  viewWidth: number
}

// 0 is the list and 1 the detail. The list goes a part of the way with it.
function useDetailSlide({ isOpen, isStacked, viewWidth }: DetailSlide) {
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const goal = Number(isOpen)
  const progress = useAnimatedValue(goal)

  useEffect(
    function slideToGoal() {
      if (isStacked == false) {
        progress.setValue(goal)
        return
      }

      const slide = createSlide(progress, goal, timeScale)

      slide.start()

      return function stopSlide() {
        slide.stop()
      }
    },
    [goal, isStacked, progress, timeScale],
  )

  let farSide = viewWidth + SHADOW_ROOM

  if (isRightToLeft) {
    farSide = -farSide
  }

  return {
    listShift: progress.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -farSide * LIST_SHARE],
    }),
    detailShift: progress.interpolate({
      inputRange: [0, 1],
      outputRange: [farSide, 0],
    }),
    shade: progress.interpolate({
      inputRange: [0, 1],
      outputRange: [0, MOST_SHADE],
    }),
    follow(openShare: number) {
      progress.setValue(openShare)
    },
    showDetail() {
      createSlide(progress, 1, timeScale).start()
    },
  }
}

function createSlide(
  progress: Animated.Value,
  goal: number,
  timeScale: number,
) {
  return Animated.timing(progress, {
    toValue: goal,
    duration: SLIDE_MILLISECONDS * timeScale,
    easing: glideEase,
    useNativeDriver: canUseNativeDriver(),
  })
}

interface EdgeSwipeProps {
  // How far the detail goes until it is out of sight.
  way: number
  follow: (openShare: number) => void
  onClose: () => void
  onStay: () => void
}

// A swipe from the side of the glass brings the list back, as phones do it.
function EdgeSwipe({ way, follow, onClose, onStay }: EdgeSwipeProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const start = useRef(0)
  const latest = useRef({ share: 0, time: 0, speed: 0 })

  function startSwipe(event: GestureResponderEvent) {
    // On the web a mouse drag also selects text unless the press is taken.
    event.preventDefault()
    start.current = event.nativeEvent.pageX
    latest.current = { share: 0, time: Date.now(), speed: 0 }

    return KEEP_FINGER
  }

  function followFinger(event: GestureResponderEvent) {
    let moved = event.nativeEvent.pageX - start.current

    if (isRightToLeft) {
      moved = -moved
    }

    const now = Date.now()
    const share = Math.min(1, Math.max(0, moved / way))
    const milliseconds = Math.max(1, now - latest.current.time)
    // In points for every millisecond.
    const speed = ((share - latest.current.share) * way) / milliseconds

    latest.current = { share, time: now, speed }
    follow(1 - share)
  }

  function endSwipe() {
    const { share, speed } = latest.current

    if (closesDetail({ movedShare: share, speed })) {
      onClose()
      return
    }

    onStay()
  }

  return (
    <View
      aria-hidden
      style={styles.edge}
      onMoveShouldSetResponder={claimTouch}
      onResponderGrant={startSwipe}
      onResponderMove={followFinger}
      onResponderRelease={endSwipe}
      onResponderTerminate={onStay}
      onStartShouldSetResponder={claimTouch}
    />
  )
}

function claimTouch() {
  return true
}

interface BackBarProps {
  listTitle: string | undefined
  words: SplitViewWords
  onPress: () => void
}

function BackBar({ listTitle, words, onPress }: BackBarProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  let arrow: IconName = 'chevron-left'
  let label = words.back

  if (isRightToLeft) {
    arrow = 'chevron-right'
  }

  if (listTitle != null) {
    label = words.backTo.replace('{list}', listTitle)
  }

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [styles.back, pressed && styles.pressed]
  }

  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        style={pickButtonLook}
        onPress={onPress}
      >
        <Icon color={design.foreground} height={22} name={arrow} width={22} />
        <Text numberOfLines={1} style={styles.backWords}>
          {listTitle ?? words.back}
        </Text>
      </Pressable>
    </View>
  )
}

interface EmptyProps {
  words: SplitViewWords
  children: ReactNode
}

function Empty({ words, children }: EmptyProps) {
  const styles = useStyles(createStyles)

  if (children != null) {
    return children
  }

  return (
    <View style={styles.empty}>
      <Text style={styles.emptyWords}>{words.nothingChosen}</Text>
    </View>
  )
}

const SLIDE_MILLISECONDS = 340
const LIST_SHARE = 0.26
// The hidden detail goes this much further, so its shadow is gone too.
const SHADOW_ROOM = 80
const MOST_SHADE = 0.2
const EDGE_WIDTH = 20
const BAR_HEIGHT = 52

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Fills a screen, and still takes a height from outside.
    frame: {
      flexGrow: 1,
      flexShrink: 1,
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    panes: {
      flex: 1,
      flexDirection: 'row',
      overflow: 'hidden',
    },
    // Until a phone has measured the view. Side by side where both fit, else the
    // detail wraps out of sight.
    wrap: {
      flexWrap: 'wrap',
    },
    pane: {
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    unmeasured: {
      height: '100%',
    },
    givesWay: {
      flexShrink: 1,
    },
    wrapped: {
      flexBasis: 0,
      flexGrow: 999,
    },
    besideList: {
      flex: 1,
    },
    firstLine: {
      position: 'absolute',
      zIndex: 1,
      top: 0,
      bottom: 0,
      start: 0,
      width: 1,
      backgroundColor: design.border,
    },
    stacked: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      width: '100%',
    },
    // In the dark a shadow is hard to see, so a hair of light marks the side.
    stackedDetail: {
      overflow: 'visible',
      borderStartWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
      boxShadow: design.sheetShadow,
    },
    shade: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: design.scrim,
    },
    detail: {
      flex: 1,
      minHeight: 0,
    },
    bar: {
      height: BAR_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    back: {
      minHeight: 44,
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      paddingEnd: 12,
      borderRadius: design.radiusMedium,
    },
    pressed: {
      opacity: 0.55,
    },
    backWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
    },
    edge: {
      position: 'absolute',
      zIndex: 1,
      top: BAR_HEIGHT,
      bottom: 0,
      start: 0,
      width: EDGE_WIDTH,
    },
    empty: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    emptyWords: {
      color: design.mutedForeground,
      fontSize: design.bodySize,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
