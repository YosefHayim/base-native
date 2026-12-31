// How a list that can be put in order works. How it looks is in reorder-list.tsx.
import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  AccessibilityInfo,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { isScreenReaderClick } from '../buttons/confirm-slider'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { KEEP_FINGER, keepFinger } from '../device/keep-finger'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  readFingerOnScreen,
  readTopOnScreen,
  useStillPage,
} from './reorder-list-page'
import {
  ReorderGap,
  type ReorderListLayout,
  ReorderRow,
  type ReorderRowActions,
  type ReorderRowInks,
  type ReorderRowStyles,
} from './reorder-list-row'
import {
  measureTops,
  measureTotalHeight,
  moveItem,
  pickLandingIndex,
  type ReorderListItem,
  ROW_GAP,
  type RowHeights,
  readHeight,
  stepIndex,
} from './reorder-list-rules'
import { useListScroll } from './reorder-list-scroll'
import { englishReorderListWords, type ReorderMove } from './reorder-list-words'

export type { ReorderListItem, ReorderListLayout, ReorderMove }

export interface ReorderPlace<Item> {
  position: number
  items: readonly Item[]
  lifted: boolean
}

export interface ReorderListProps<Item extends ReorderListItem> {
  items?: readonly Item[]
  defaultItems?: readonly Item[]
  onItemsChange?: (items: Item[]) => void
  onLiftedChange?: (lifted: boolean) => void
  renderItem?: (item: Item, place: ReorderPlace<Item>) => ReactNode
  label: string
  layout?: ReorderListLayout
  maxHeight?: number
  disabled?: boolean
  hint?: string
  words?: SomeWords<typeof englishReorderListWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface Lift {
  id: string
  index: number
  // By presses, the next press says where the row goes.
  way: 'finger' | 'keys' | 'presses'
}

// Finger and list are measured on the screen, so the row stays under the finger
// while the page or the list scrolls.
interface FingerDrag {
  startX: number
  startY: number
  lastY: number
  rowTop: number
  listTop: number
  listScroll: number
  isWithFrame: boolean
  // Stays true when the finger comes back to where it started.
  hasMoved: boolean
  // An earlier press picked the row up, so this one can put it down.
  wasPickedUp: boolean
}

interface ReorderListFrameProps<Item extends ReorderListItem>
  extends ReorderListProps<Item> {
  renderItem: (item: Item, place: ReorderPlace<Item>) => ReactNode
  scrolledStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  rowStyles: ReorderRowStyles
  inks: ReorderRowInks
}

export function ReorderListFrame<Item extends ReorderListItem>({
  items,
  defaultItems = [],
  onItemsChange,
  onLiftedChange,
  renderItem,
  label,
  layout = 'handle',
  maxHeight,
  disabled = false,
  hint,
  words: passedWords,
  style,
  entrance,
  scrolledStyle,
  disabledStyle,
  rowStyles,
  inks,
}: ReorderListFrameProps<Item>) {
  const words = useWords('reorderList', englishReorderListWords, passedWords)
  let spokenHint = hint ?? words.touchHint

  if (hint == null && Platform.OS == 'web') {
    spokenHint = words.keyboardHint
  }

  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const [givenItems, changeItems] = useOwnValue(
    items,
    defaultItems,
    onItemsChange,
  )
  const [heights, setHeights] = useState<RowHeights>(new Map())
  const [hasPlaces, setHasPlaces] = useState(false)
  const [storedLift, setStoredLift] = useState<Lift | null>(null)
  const [pressedId, setPressedId] = useState<string | null>(null)
  const [spokenWords, setSpokenWords] = useState('')

  const frameRef = useRef<ComponentRef<typeof View>>(null)
  const rows = useRef(new Map<string, ReorderRowActions>())
  const drag = useRef<FingerDrag | null>(null)

  const lift = pickLift()
  const shownItems = pickShownItems()
  const tops = measureTops(shownItems, heights)
  const totalHeight = measureTotalHeight(shownItems, heights)
  const isCarriedByFinger = lift?.way == 'finger'

  const {
    scrollRef,
    readScroll,
    keepInSight,
    showRow,
    scrollNearEdge,
    rememberScroll,
    rememberWindowHeight,
  } = useListScroll({
    frameRef,
    scrollsInside: maxHeight != null,
    totalHeight,
  })

  // The first drawing is a plain column, the same as on a server. Once every
  // height is known, each row gets a place of its own and can move.
  const isEveryRowMeasured = givenItems.every(function isMeasured(item) {
    return heights.has(item.id)
  })

  if (isEveryRowMeasured && hasPlaces == false) {
    setHasPlaces(true)
  }

  // The app took the carried row away or fixed it. It must not come back lifted.
  if (storedLift != null && lift == null) {
    setStoredLift(null)
  }

  useStillPage(frameRef, isCarriedByFinger)

  const tellApp = useEffectEvent(function tellApp(lifted: boolean) {
    onLiftedChange?.(lifted)
  })

  // A row that waits for the next press leaves the page free to scroll.
  const isLifted = lift != null && lift.way != 'presses'

  // Also tells the end when the whole list leaves the screen, or the page
  // around it would stay locked.
  useEffect(
    function tellAboutLift() {
      if (isLifted == false) {
        return
      }

      tellApp(true)

      return function tellAboutEnd() {
        tellApp(false)
      }
    },
    [isLifted],
  )

  function pickLift(): Lift | null {
    if (storedLift == null || disabled) {
      return null
    }

    const isStillMovable = givenItems.some(function isLiftedItem(item) {
      return item.id == storedLift.id && item.disabled != true
    })

    if (isStillMovable) {
      return storedLift
    }

    return null
  }

  function pickShownItems(): readonly Item[] {
    if (lift == null) {
      return givenItems
    }

    return moveItem({ items: givenItems, id: lift.id, toIndex: lift.index })
  }

  function speak(step: ReorderMove['step'], id: string, index: number) {
    const spokenItem = givenItems.find(function isSpoken(item) {
      return item.id == id
    })

    if (spokenItem == null) {
      return
    }

    const moveWords = words.describeMove({
      step,
      label: spokenItem.label,
      position: index + 1,
      count: givenItems.length,
    })

    setSpokenWords(moveWords)

    if (Platform.OS == 'ios') {
      AccessibilityInfo.announceForAccessibility(moveWords)
    }
  }

  function findIndex(id: string) {
    return givenItems.findIndex(function isWanted(item) {
      return item.id == id
    })
  }

  function liftRow(id: string, way: Lift['way']) {
    const index = findIndex(id)

    if (index < 0 || disabled) {
      return
    }

    vibrate('tick')
    setPressedId(null)
    setStoredLift({ id, index, way })
    speak('lifted', id, index)
  }

  // The finger is gone, but a row that waits for its new place goes on waiting.
  function forgetTouch() {
    drag.current = null
    setPressedId(null)
  }

  function letGo() {
    forgetTouch()
    setStoredLift(null)
  }

  function bringBack() {
    if (lift != null) {
      speak('returned', lift.id, findIndex(lift.id))
    }

    letGo()
  }

  function putDown() {
    if (lift == null) {
      letGo()
      return
    }

    if (isCarriedByFinger && wasOnlyPressed()) {
      drag.current = null
      setStoredLift({ ...lift, way: 'presses' })
      return
    }

    let landingIndex = lift.index

    if (isCarriedByFinger) {
      landingIndex = readLandingIndex(lift.id)
    }

    letGo()
    vibrate('tick')
    placeItem(lift.id, landingIndex)
  }

  function hasFingerStayed() {
    return drag.current != null && drag.current.hasMoved == false
  }

  function wasOnlyPressed() {
    return hasFingerStayed() && drag.current?.wasPickedUp == false
  }

  function placeItem(id: string, toIndex: number) {
    const nextItems = moveItem({ items: givenItems, id, toIndex })

    const landingIndex = nextItems.findIndex(function isPlaced(item) {
      return item.id == id
    })

    speak('placed', id, landingIndex)

    if (landingIndex == findIndex(id)) {
      return
    }

    changeItems(nextItems)
  }

  function readCarriedTop(id: string): number {
    if (drag.current == null) {
      return 0
    }

    const { startY, lastY, rowTop, listTop, listScroll } = drag.current
    const fingerMoved = lastY - startY
    const pageScrolled = listTop - readTopOnScreen(frameRef.current)
    const listScrolled = readScroll() - listScroll

    return keepInSight({
      top: rowTop + fingerMoved + pageScrolled + listScrolled,
      height: readHeight(heights, id),
    })
  }

  function readLandingIndex(id: string): number {
    const carriedTop = readCarriedTop(id)

    return pickLandingIndex({ items: givenItems, id, carriedTop, heights })
  }

  function followFinger() {
    if (lift == null || drag.current == null) {
      return
    }

    const carriedTop = readCarriedTop(lift.id)
    const landingIndex = readLandingIndex(lift.id)

    rows.current.get(lift.id)?.followFinger(carriedTop)

    if (landingIndex != lift.index) {
      setStoredLift({ ...lift, index: landingIndex })
      speak('moved', lift.id, landingIndex)
    }
  }

  function startPress(id: string, event: GestureResponderEvent) {
    const fingerY = readFingerY(event)
    const isWaitingForPlace = lift?.way == 'presses'

    // A touch on a whole row may be the start of scrolling, so there only the
    // end of the press places the waiting row.
    if (layout == 'handle' && isWaitingForPlace && lift.id != id) {
      placeWaitingRow(lift.id, id)
      return true
    }

    drag.current = {
      startX: event.nativeEvent.pageX,
      startY: fingerY,
      lastY: fingerY,
      rowTop: tops.get(id) ?? 0,
      listTop: readTopOnScreen(frameRef.current),
      listScroll: readScroll(),
      isWithFrame: false,
      hasMoved: false,
      wasPickedUp: isWaitingForPlace,
    }

    if (layout == 'row') {
      setPressedId(id)
      return false
    }

    liftRow(id, 'finger')

    return KEEP_FINGER
  }

  function placeWaitingRow(waitingId: string, pressedPlaceId: string) {
    letGo()
    vibrate('tick')
    placeItem(waitingId, findIndex(pressedPlaceId))
  }

  function endPress(id: string) {
    if (layout == 'handle' || isCarriedByFinger) {
      putDown()
      return
    }

    const isPress = hasFingerStayed()

    forgetTouch()

    if (isPress) {
      pressRow(id, 'presses')
    }
  }

  // The first press picks a row up. The next one places it where it lands, and
  // on the same row that is where it already is.
  function pressRow(id: string, way: 'keys' | 'presses') {
    if (lift == null) {
      liftRow(id, way)
      return
    }

    if (lift.way == 'presses' && lift.id != id) {
      placeWaitingRow(lift.id, id)
      return
    }

    putDown()
  }

  function readFingerY(event: GestureResponderEvent) {
    return readFingerOnScreen(frameRef.current, event.nativeEvent.pageY)
  }

  function movePress(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    drag.current.lastY = readFingerY(event)

    const movedBy = Math.abs(drag.current.lastY - drag.current.startY)

    if (movedBy >= SMALLEST_MOVE) {
      drag.current.hasMoved = true
    }

    if (isCarriedByFinger) {
      followFinger()
      return
    }

    if (pressedId == null) {
      return
    }

    // A mouse has a wheel to scroll with, so its drag always means the row.
    if (isMouse(event.nativeEvent)) {
      if (drag.current.hasMoved) {
        liftRow(pressedId, 'finger')
      }

      return
    }

    const swipedAcross = Math.abs(event.nativeEvent.pageX - drag.current.startX)

    if (drag.current.hasMoved || swipedAcross >= SMALLEST_MOVE) {
      forgetTouch()
    }
  }

  function mayLoseTouch() {
    return isCarriedByFinger == false || drag.current?.isWithFrame == true
  }

  function loseTouch() {
    if (drag.current?.isWithFrame) {
      return
    }

    // The page took the finger to scroll. A waiting row is not part of that.
    if (lift?.way == 'presses') {
      forgetTouch()
      return
    }

    bringBack()
  }

  // Android decides at the start of a touch whether the page may scroll. A row
  // that is held first says yes. Once it is lifted, the frame around the list
  // starts the touch again and says no.
  function takeLiftedRow() {
    if (Platform.OS == 'web' || isCarriedByFinger == false) {
      return false
    }

    if (drag.current != null) {
      drag.current.isWithFrame = true
    }

    return true
  }

  const liftHeldRow = useEffectEvent(function liftHeldRow(id: string) {
    liftRow(id, 'finger')
  })

  // A slow press on the new place still places the waiting row.
  const isNewPlacePressed = lift?.way == 'presses' && lift.id != pressedId

  useEffect(
    function liftAfterHolding() {
      if (pressedId == null || isNewPlacePressed) {
        return
      }

      const holdTimer = setTimeout(liftHeldRow, HOLD_MILLISECONDS, pressedId)

      return function stopWaiting() {
        clearTimeout(holdTimer)
      }
    },
    [isNewPlacePressed, pressedId],
  )

  const catchUpWithFinger = useEffectEvent(followFinger)

  // The app may change the rows while one is in the air.
  useEffect(
    function stayUnderFinger() {
      if (givenItems.length == 0 || heights.size == 0) {
        return
      }

      const frame = requestAnimationFrame(function catchUp() {
        catchUpWithFinger()
      })

      return function forgetFrame() {
        cancelAnimationFrame(frame)
      }
    },
    [givenItems, heights],
  )

  const carryNearEdge = useEffectEvent(function carryNearEdge() {
    if (lift == null || drag.current == null) {
      return
    }

    scrollNearEdge({
      top: readCarriedTop(lift.id),
      height: readHeight(heights, lift.id),
      movedDown: drag.current.lastY - drag.current.startY,
    })

    followFinger()
  })

  useEffect(
    function keepScrollingNearEdges() {
      if (isCarriedByFinger == false) {
        return
      }

      let frame = requestAnimationFrame(scrollAgain)

      function scrollAgain() {
        carryNearEdge()
        frame = requestAnimationFrame(scrollAgain)
      }

      return function stopScrolling() {
        cancelAnimationFrame(frame)
      }
    },
    [isCarriedByFinger],
  )

  function moveByKeys(direction: 'up' | 'down') {
    if (lift == null) {
      return
    }

    const nextIndex = stepIndex(givenItems, lift.index, direction)

    if (nextIndex == lift.index) {
      return
    }

    setStoredLift({ ...lift, index: nextIndex })
    speak('moved', lift.id, nextIndex)

    const nextItems = moveItem({
      items: givenItems,
      id: lift.id,
      toIndex: nextIndex,
    })

    showRow({
      top: measureTops(nextItems, heights).get(lift.id) ?? 0,
      height: readHeight(heights, lift.id),
    })
  }

  function handleKeyDown(id: string, event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key == ' ' || key == 'Enter') {
      event.preventDefault()

      if (repeat != true) {
        pressRow(id, 'keys')
      }

      return
    }

    if (lift == null) {
      return
    }

    if (key == 'Escape') {
      // The dialog around the list would close as well.
      event.stopPropagation()
      bringBack()
      return
    }

    if (key != 'ArrowUp' && key != 'ArrowDown') {
      return
    }

    event.preventDefault()

    if (isCarriedByFinger) {
      return
    }

    if (key == 'ArrowUp') {
      moveByKeys('up')
      return
    }

    moveByKeys('down')
  }

  function handleBlur() {
    if (lift?.way == 'keys') {
      bringBack()
    }
  }

  function createGrip(item: Item): ViewProps | null {
    if (disabled || item.disabled) {
      return null
    }

    const { id } = item
    const index = findIndex(id)

    function handleAction(event: AccessibilityActionEvent) {
      const { actionName } = event.nativeEvent

      if (actionName == 'moveUp') {
        placeItem(id, stepIndex(givenItems, index, 'up'))
      }

      if (actionName == 'moveDown') {
        placeItem(id, stepIndex(givenItems, index, 'down'))
      }
    }

    function handleWebClick(event: GestureResponderEvent) {
      if (isScreenReaderClick(event.nativeEvent)) {
        pressRow(id, 'presses')
      }
    }

    const webClicks = { onClick: handleWebClick }

    return {
      accessibilityActions: [
        { name: 'moveUp', label: words.moveUp },
        { name: 'moveDown', label: words.moveDown },
      ],
      accessibilityHint: spokenHint,
      accessibilityLabel: words.describeMove({
        step: 'resting',
        label: item.label,
        position: index + 1,
        count: givenItems.length,
      }),
      accessibilityRole: 'button',
      accessible: true,
      onAccessibilityAction: handleAction,
      onBlur: handleBlur,
      onKeyDown: function moveWithKeys(event) {
        handleKeyDown(id, event)
      },
      onStartShouldSetResponder: takeTouch,
      onResponderGrant: function rememberPress(event) {
        return startPress(id, event)
      },
      onResponderMove: movePress,
      onResponderRelease: function releaseRow() {
        endPress(id)
      },
      onResponderTerminate: loseTouch,
      onResponderTerminationRequest: mayLoseTouch,
      tabIndex: 0,
      ...(Platform.OS == 'web' && webClicks),
    }
  }

  function renderRow(item: Item) {
    const isLifted = lift?.id == item.id

    const position = shownItems.findIndex(function isShown(shownItem) {
      return shownItem.id == item.id
    })

    function rememberRow(actions: ReorderRowActions) {
      rows.current.set(item.id, actions)

      return function forgetRow() {
        rows.current.delete(item.id)
      }
    }

    function rememberHeight(height: number) {
      setHeights(function changeHeight(oldHeights) {
        if (oldHeights.get(item.id) == height) {
          return oldHeights
        }

        return new Map(oldHeights).set(item.id, height)
      })
    }

    return (
      <ReorderRow
        fixed={item.disabled == true}
        followsFinger={isLifted && isCarriedByFinger}
        grip={createGrip(item)}
        hasPlaces={hasPlaces}
        key={item.id}
        layout={layout}
        lifted={isLifted}
        measured={heights.has(item.id)}
        onHeightChange={rememberHeight}
        ref={rememberRow}
        rowStyles={rowStyles}
        inks={inks}
        top={tops.get(item.id) ?? 0}
      >
        {renderItem(item, {
          position: position + 1,
          items: shownItems,
          lifted: isLifted,
        })}
      </ReorderRow>
    )
  }

  const column = (
    <View
      aria-label={label}
      role="list"
      style={[
        styles.column,
        hasPlaces && { height: totalHeight },
        disabled && disabledStyle,
      ]}
    >
      {lift != null && (
        <ReorderGap
          style={rowStyles.gap}
          height={readHeight(heights, lift.id)}
          top={tops.get(lift.id) ?? 0}
        />
      )}

      {givenItems.map(renderRow)}
    </View>
  )

  return (
    <Entrance preset={entrance} style={style}>
      <View
        onMoveShouldSetResponderCapture={takeLiftedRow}
        onResponderGrant={keepFinger}
        onResponderMove={movePress}
        onResponderRelease={putDown}
        onResponderTerminate={bringBack}
        onResponderTerminationRequest={keepTouch}
        ref={frameRef}
      >
        {maxHeight == null && column}

        {maxHeight != null && (
          <ScrollView
            contentContainerStyle={scrolledStyle}
            nestedScrollEnabled={true}
            onLayout={rememberWindowHeight}
            onScroll={rememberScroll}
            ref={scrollRef}
            scrollEnabled={isCarriedByFinger == false}
            scrollEventThrottle={16}
            style={[styles.window, { maxHeight }]}
          >
            {column}
          </ScrollView>
        )}
      </View>

      <Text accessibilityLiveRegion="polite" style={styles.spoken}>
        {spokenWords}
      </Text>
    </Entrance>
  )
}

const HOLD_MILLISECONDS = 220
const SMALLEST_MOVE = 6

function isMouse(touch: object): boolean {
  return 'type' in touch && touch.type == 'mousemove'
}

function takeTouch() {
  return true
}

function keepTouch() {
  return false
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // The places of the rows are counted with this gap.
    column: {
      gap: ROW_GAP,
    },
    window: {
      flexGrow: 0,
    },
    // Only heard, with a screen reader.
    spoken: {
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
      color: design.transparent,
    },
  })

  return styles
}

prepareStyles(createStyles)
