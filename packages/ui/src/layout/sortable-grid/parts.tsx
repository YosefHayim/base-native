// How a sortable grid works. How it looks is in sortable-grid.tsx.
import {
  type ComponentRef,
  type ComponentType,
  type ReactElement,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { isScreenReaderClick } from '../../buttons/confirm-slider/confirm-slider'
import { useVibration } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { keepFinger } from '../../device/keep-finger'
import { useOwnValue } from '../../hooks/use-own-value'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import {
  readFingerOnScreen,
  readTopOnScreen,
  useStillPage,
} from '../../lists-and-tables/reorder-list/page'
import {
  moveItem,
  type ReorderListItem,
} from '../../lists-and-tables/reorder-list/rules'
import { useListScroll } from '../../lists-and-tables/reorder-list/scroll'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import {
  countInCells,
  countRows,
  findLandingIndex,
  type GridBox,
  type GridCell,
  type GridCover,
  type GridDirection,
  type GridPoint,
  measureCells,
  pickCellAt,
  placeCells,
  readBox,
  stepInGrid,
} from './rules'
import { GridSlot, GridTile, type GridTileActions } from './tile'
import {
  englishSortableGridWords,
  type GridMove,
  type SortableGridWords,
} from './words'

export type { SortableGridWords }
export type SortableGridCover = GridCover

export interface SortableGridItem extends ReorderListItem {
  // Of its photo. Without one the label is shown.
  address?: string
}

export interface SortableGridItemFaceProps {
  item: SortableGridItem
}

export interface SortableGridAddFaceProps {
  label: string
  spokenName: string
  // Such as "4 of 9".
  countLine: string | null
  onPress: () => void
}

export interface GridPlace {
  position: number
  cover: boolean
  lifted: boolean
}

export interface SortableGridProps<Item extends SortableGridItem> {
  items?: readonly Item[]
  defaultItems?: readonly Item[]
  onItemsChange?: (items: Item[]) => void
  renderItem?: (item: Item, place: GridPlace) => ReactNode
  label: string
  columns?: number
  gap?: number
  // Width of a tile divided by its height.
  ratio?: number
  cover?: GridCover
  removable?: boolean
  onAdd?: () => void
  maxItems?: number
  onItemPress?: (item: Item) => void
  // On a phone the page around the grid must stand still while one is carried.
  onLiftedChange?: (lifted: boolean) => void
  disabled?: boolean
  words?: SomeWords<SortableGridWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SortableGridBoxProps<Item extends SortableGridItem>
  extends SortableGridProps<Item> {
  ItemFace: ComponentType<SortableGridItemFaceProps>
  AddFace: ComponentType<SortableGridAddFaceProps>
  renderCoverBadge: (words: string) => ReactElement
  removeSign: ReactElement
  outsideStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  slotStyle: StyleProp<ViewStyle>
}

interface Lift {
  id: string
  index: number
  // Nothing when the arrow keys carry it.
  held: GridPoint | null
}

interface FingerDrag {
  id: string
  startX: number
  startY: number
  lastX: number
  lastY: number
  // Where the finger landed on the grid, and on the tile as shares of it.
  point: GridPoint
  held: GridPoint
  gridTop: number
  isWithFrame: boolean
}

interface LeavingItem<Item> {
  item: Item
  cell: GridCell
  box: GridBox
}

export function SortableGridBox<Item extends SortableGridItem>({
  items,
  defaultItems = [],
  onItemsChange,
  renderItem,
  label,
  columns = 3,
  gap = 8,
  ratio = 1,
  cover = 'large',
  removable = false,
  onAdd,
  maxItems,
  onItemPress,
  onLiftedChange,
  disabled = false,
  words: passedWords,
  style,
  entrance,
  ItemFace,
  AddFace,
  renderCoverBadge,
  removeSign,
  outsideStyle,
  disabledStyle,
  slotStyle,
}: SortableGridBoxProps<Item>) {
  const words = useWords('sortableGrid', englishSortableGridWords, passedWords)
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()

  const [givenItems, changeItems] = useOwnValue(
    items,
    defaultItems,
    onItemsChange,
  )
  const [storedLift, setStoredLift] = useState<Lift | null>(null)
  const [leaving, setLeaving] = useState<LeavingItem<Item> | null>(null)
  const [pressedId, setPressedId] = useState<string | null>(null)
  const [gridWidth, setGridWidth] = useState(0)
  const [spokenWords, setSpokenWords] = useState('')

  const frameRef = useRef<ComponentRef<typeof View>>(null)
  const tiles = useRef(new Map<string, GridTileActions>())
  const drag = useRef<FingerDrag | null>(null)

  const itemCount = givenItems.length
  const canAdd =
    onAdd != null && disabled == false && itemCount < (maxItems ?? Infinity)
  const placeCount = itemCount + Number(canAdd)

  const cells = useMemo(
    function placeAll() {
      return placeCells({ count: placeCount, columns, cover })
    },
    [placeCount, columns, cover],
  )

  const measures = useMemo(
    function measureAll() {
      return measureCells({ width: gridWidth, columns, gap, ratio })
    },
    [gridWidth, columns, gap, ratio],
  )

  const boxes = useMemo(
    function readAllBoxes() {
      if (gridWidth == 0) {
        return []
      }

      return cells.map(function readItsBox(cell) {
        return readBox(cell, measures)
      })
    },
    [cells, gridWidth, measures],
  )

  const rowCount = Math.max(countRows(cells), 1)
  const { cellHeight } = measures
  const totalHeight = rowCount * cellHeight + (rowCount - 1) * gap
  const lift = pickLift()
  const shownItems = pickShownItems()
  const isLifted = lift != null
  const isCarriedByFinger = lift?.held != null

  const { showRow, scrollNearEdge } = useListScroll({
    frameRef,
    scrollsInside: false,
    totalHeight,
  })

  // The app took the carried photo away. It must not come back lifted.
  if (storedLift != null && lift == null) {
    setStoredLift(null)
  }

  useStillPage(frameRef, isCarriedByFinger)

  const tellApp = useEffectEvent(function tellApp(lifted: boolean) {
    onLiftedChange?.(lifted)
  })

  // Also tells the end when the whole grid leaves the screen, or the page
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

  function findIndex(id: string, list: readonly Item[] = givenItems) {
    return list.findIndex(function isWanted(item) {
      return item.id == id
    })
  }

  function speak(step: GridMove['step'], id: string, index: number) {
    const spokenItem = givenItems[findIndex(id)]

    if (spokenItem == null) {
      return
    }

    const spokenMove = words.describeMove({
      step,
      label: spokenItem.label,
      position: index + 1,
      count: itemCount,
    })

    setSpokenWords(spokenMove)
  }

  function liftItem(id: string, held: GridPoint | null) {
    const index = findIndex(id)

    if (index < 0 || disabled) {
      return
    }

    vibrate('tick')
    setPressedId(null)
    setStoredLift({ id, index, held })
    speak('lifted', id, index)
  }

  function letGo() {
    drag.current = null
    setPressedId(null)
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
      pressItem()
      letGo()
      return
    }

    letGo()
    vibrate('tick')
    placeItem(lift.id, lift.index)
  }

  function pressItem() {
    const pressedItem = givenItems.find(function isPressed(item) {
      return item.id == pressedId
    })

    if (pressedItem != null) {
      onItemPress?.(pressedItem)
    }
  }

  function placeItem(id: string, toIndex: number) {
    const landingIndex = findLandingIndex(givenItems, id, toIndex)

    speak('placed', id, landingIndex)

    if (landingIndex != findIndex(id)) {
      changeItems(moveItem({ items: givenItems, id, toIndex }))
    }
  }

  function removeItem(item: Item, isByKeyboard: boolean) {
    const index = findIndex(item.id)
    const cell = cells[index]
    const box = boxes[index]

    if (cell == null || box == null) {
      return
    }

    const nextItems = givenItems.filter(function stays(other) {
      return other.id != item.id
    })

    // The focus goes on to the photo that takes the place, never to nowhere.
    const nextFocus = nextItems[index] ?? nextItems.at(-1)

    if (isByKeyboard && nextFocus != null) {
      tiles.current.get(nextFocus.id)?.takeFocus()
    }

    letGo()
    vibrate('tick')
    setLeaving({ item, cell, box })
    setSpokenWords(words.removed(item.label))
    changeItems(nextItems)
  }

  function forgetLeaving() {
    setLeaving(null)
  }

  function readFingerPoint(): GridPoint {
    if (drag.current == null) {
      return { x: 0, y: 0 }
    }

    const { startX, startY, lastX, lastY, point, gridTop } = drag.current
    const pageScrolled = gridTop - readTopOnScreen(frameRef.current)
    let movedForward = lastX - startX

    if (isRightToLeft) {
      movedForward = -movedForward
    }

    return {
      x: point.x + movedForward,
      y: point.y + lastY - startY + pageScrolled,
    }
  }

  function followFinger() {
    if (lift == null || drag.current == null) {
      return
    }

    const point = readFingerPoint()

    tiles.current.get(lift.id)?.followFinger(point)

    const wantedIndex = pickCellAt({
      cells: cells.slice(0, itemCount),
      point: countInCells(point, measures),
      currentIndex: lift.index,
    })
    const landingIndex = findLandingIndex(givenItems, lift.id, wantedIndex)

    if (landingIndex != lift.index) {
      vibrate('tick')
      setStoredLift({ ...lift, index: landingIndex })
      speak('moved', lift.id, landingIndex)
    }
  }

  function startPress(id: string, event: GestureResponderEvent) {
    const { pageX, locationX, locationY } = event.nativeEvent
    const box = boxes[findIndex(id)]

    if (box == null) {
      return
    }

    const fingerY = readFingerY(event)
    const held = { x: locationX / box.width, y: locationY / box.height }

    if (isRightToLeft) {
      held.x = 1 - held.x
    }

    drag.current = {
      id,
      startX: pageX,
      startY: fingerY,
      lastX: pageX,
      lastY: fingerY,
      point: {
        x: box.middleX + (held.x - 0.5) * box.width,
        y: box.middleY + (held.y - 0.5) * box.height,
      },
      held,
      gridTop: readTopOnScreen(frameRef.current),
      isWithFrame: false,
    }

    setPressedId(id)
  }

  function readFingerY(event: GestureResponderEvent) {
    return readFingerOnScreen(frameRef.current, event.nativeEvent.pageY)
  }

  function movePress(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    drag.current.lastX = event.nativeEvent.pageX
    drag.current.lastY = readFingerY(event)

    if (isCarriedByFinger) {
      followFinger()
      return
    }

    const { startX, startY, lastX, lastY, held } = drag.current
    const movedBy = Math.hypot(lastX - startX, lastY - startY)

    if (pressedId == null || movedBy < SMALLEST_MOVE) {
      return
    }

    // A mouse has a wheel to scroll with, so its drag always means the photo.
    if (isMouse(event.nativeEvent)) {
      liftItem(pressedId, held)
      return
    }

    letGo()
  }

  function mayLoseTouch() {
    return isCarriedByFinger == false || drag.current?.isWithFrame == true
  }

  function loseTouch() {
    if (drag.current?.isWithFrame != true) {
      bringBack()
    }
  }

  // Android decides at the start of a touch whether the page may scroll. A photo
  // that is held first says yes. Once it is lifted, the frame around the grid
  // starts the touch again and says no.
  function takeLiftedItem() {
    if (Platform.OS == 'web' || isCarriedByFinger == false) {
      return false
    }

    if (drag.current != null) {
      drag.current.isWithFrame = true
    }

    return true
  }

  const liftHeldItem = useEffectEvent(function liftHeldItem(id: string) {
    if (drag.current != null) {
      liftItem(id, drag.current.held)
    }
  })

  useEffect(
    function liftAfterHolding() {
      if (pressedId == null) {
        return
      }

      const holdTimer = setTimeout(liftHeldItem, HOLD_MILLISECONDS, pressedId)

      return function stopWaiting() {
        clearTimeout(holdTimer)
      }
    },
    [pressedId],
  )

  const carryNearEdge = useEffectEvent(function carryNearEdge() {
    if (lift == null || drag.current == null) {
      return
    }

    scrollNearEdge({
      top: readFingerPoint().y - cellHeight / 2,
      height: cellHeight,
      movedDown: drag.current.lastY - drag.current.startY,
    })

    followFinger()
  })

  useEffect(
    function keepScrollingNearEdges() {
      if (isCarriedByFinger == false || Platform.OS != 'web') {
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

  function moveByKeys(direction: GridDirection) {
    if (lift == null) {
      return
    }

    const nextIndex = stepInGrid({
      items: givenItems,
      cells: cells.slice(0, itemCount),
      fromIndex: lift.index,
      direction,
    })
    const nextBox = boxes[nextIndex]

    if (nextIndex == lift.index || nextBox == null) {
      return
    }

    setStoredLift({ ...lift, index: nextIndex })
    speak('moved', lift.id, nextIndex)
    showRow({
      top: nextBox.middleY - nextBox.height / 2,
      height: nextBox.height,
    })
  }

  function liftOrPutDown(id: string) {
    if (lift == null) {
      liftItem(id, null)
      return
    }

    putDown()
  }

  function handleKeyDown(item: Item, event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent
    const isPressKey = key == ' ' || key == 'Enter'

    if (isPressKey) {
      event.preventDefault()
    }

    if (isPressKey && repeat != true) {
      answerPressKey(item, key)
      return
    }

    if (lift == null) {
      answerRemoveKey(item, key)
      return
    }

    if (key == 'Escape') {
      // The dialog around the grid would close as well.
      event.stopPropagation()
      bringBack()
      return
    }

    const direction = readDirection(key, isRightToLeft)

    if (direction != null) {
      event.preventDefault()
    }

    if (direction != null && isCarriedByFinger == false) {
      moveByKeys(direction)
    }
  }

  // Enter opens a photo where the app opens photos, and so does the press of a
  // screen reader. Space always lifts it.
  function answerPressKey(item: Item, key: string) {
    if (key == 'Enter' && lift == null && onItemPress != null) {
      onItemPress(item)
      return
    }

    liftOrPutDown(item.id)
  }

  function answerRemoveKey(item: Item, key: string) {
    if (removable && (key == 'Delete' || key == 'Backspace')) {
      removeItem(item, true)
    }
  }

  function handleBlur() {
    if (lift != null && isCarriedByFinger == false) {
      bringBack()
    }
  }

  function pickHint() {
    if (Platform.OS != 'web') {
      return words.touchHint
    }

    if (removable) {
      return `${words.keyboardHint}. ${words.removeHint}`
    }

    return words.keyboardHint
  }

  function listActions() {
    const actions = [
      { name: 'moveEarlier', label: words.moveEarlier },
      { name: 'moveLater', label: words.moveLater },
    ]

    if (cover != 'none') {
      actions.push({ name: 'makeCover', label: words.makeCover })
    }

    return actions
  }

  function createGrip(item: Item): ViewProps | null {
    if (disabled || item.disabled) {
      return null
    }

    const { id } = item
    const index = findIndex(id)

    function stepBy(direction: GridDirection) {
      const itemCells = cells.slice(0, itemCount)

      placeItem(
        id,
        stepInGrid({
          items: givenItems,
          cells: itemCells,
          fromIndex: index,
          direction,
        }),
      )
    }

    function handleAction(event: AccessibilityActionEvent) {
      switch (event.nativeEvent.actionName) {
        case 'moveEarlier':
          return stepBy('back')

        case 'moveLater':
          return stepBy('forward')

        case 'makeCover':
          return placeItem(id, 0)
      }
    }

    function handleWebClick(event: GestureResponderEvent) {
      if (isScreenReaderClick(event.nativeEvent)) {
        answerPressKey(item, 'Enter')
      }
    }

    const webClicks = { onClick: handleWebClick }

    return {
      accessibilityActions: listActions(),
      accessibilityHint: pickHint(),
      accessibilityLabel: words.describeMove({
        step: 'resting',
        label: item.label,
        position: index + 1,
        count: itemCount,
      }),
      accessibilityRole: 'button',
      accessible: true,
      onAccessibilityAction: handleAction,
      onBlur: handleBlur,
      onKeyDown: function moveWithKeys(event) {
        handleKeyDown(item, event)
      },
      onStartShouldSetResponder: takeTouch,
      onResponderGrant: function rememberPress(event) {
        startPress(id, event)
      },
      onResponderMove: movePress,
      onResponderRelease: putDown,
      onResponderTerminate: loseTouch,
      onResponderTerminationRequest: mayLoseTouch,
      tabIndex: 0,
      ...(Platform.OS == 'web' && webClicks),
    }
  }

  const tileFrame = {
    gap,
    gridWidth,
    isNew: gridWidth > 0,
    shares: { x: columns, y: rowCount },
  }

  function renderTile(item: Item) {
    const isLeaving = findIndex(item.id) < 0
    const index = findIndex(item.id, shownItems)
    const isLiftedItem = lift?.id == item.id
    const isCover = cover != 'none' && index == 0
    let cell = cells[index]
    let box = boxes[index] ?? null

    if (isLeaving && leaving != null) {
      cell = leaving.cell
      box = leaving.box
    }

    if (cell == null) {
      return null
    }

    function rememberTile(actions: GridTileActions) {
      tiles.current.set(item.id, actions)

      return function forgetTile() {
        tiles.current.delete(item.id)
      }
    }

    function remove(isByKeyboard: boolean) {
      removeItem(item, isByKeyboard)
    }

    const canRemove = removable && disabled == false && item.disabled != true

    return (
      <GridTile
        {...tileFrame}
        {...(isCover && { coverBadge: renderCoverBadge(words.cover) })}
        {...(isLiftedItem && { held: lift.held })}
        {...(canRemove && { removeLabel: words.remove(item.label) })}
        removeSign={removeSign}
        box={box}
        cell={cell}
        grip={createGrip(item)}
        key={item.id}
        leaving={isLeaving}
        lifted={isLiftedItem}
        onGone={forgetLeaving}
        onRemove={remove}
        ref={rememberTile}
      >
        {renderItem == null && <ItemFace item={item} />}
        {renderItem?.(item, {
          position: index + 1,
          cover: isCover,
          lifted: isLiftedItem,
        })}
      </GridTile>
    )
  }

  const drawnItems = [...givenItems]

  if (leaving != null && findIndex(leaving.item.id) < 0) {
    drawnItems.push(leaving.item)
  }

  const slotBox = boxes[lift?.index ?? -1]
  const addCell = cells[itemCount]
  const addBox = boxes[itemCount]

  function pickCountLine() {
    if (maxItems == null) {
      return null
    }

    return words.countOfMost(itemCount, maxItems)
  }

  function measureGrid(event: LayoutChangeEvent) {
    setGridWidth(event.nativeEvent.layout.width)
  }

  function renderAddFace() {
    const countLine = pickCountLine()
    let spokenName = words.add

    if (countLine != null) {
      spokenName = `${words.add}, ${countLine}`
    }

    return (
      <AddFace
        countLine={countLine}
        label={words.add}
        onPress={function addAnother() {
          onAdd?.()
        }}
        spokenName={spokenName}
      />
    )
  }

  return (
    <Entrance preset={entrance} style={[outsideStyle, style]}>
      <View
        aria-label={label}
        onLayout={measureGrid}
        onMoveShouldSetResponderCapture={takeLiftedItem}
        onResponderGrant={keepFinger}
        onResponderMove={movePress}
        onResponderRelease={putDown}
        onResponderTerminate={bringBack}
        onResponderTerminationRequest={keepTouch}
        ref={frameRef}
        role="list"
        style={[
          disabled && disabledStyle,
          gridWidth > 0 && { height: totalHeight },
        ]}
      >
        <View
          style={
            gridWidth == 0 && {
              margin: -gap / 2,
              aspectRatio: (columns * ratio) / rowCount,
            }
          }
        >
          {slotBox != null && <GridSlot box={slotBox} style={slotStyle} />}

          {canAdd && addCell != null && (
            <GridTile {...tileFrame} box={addBox ?? null} cell={addCell}>
              {renderAddFace()}
            </GridTile>
          )}

          {drawnItems.map(renderTile)}
        </View>
      </View>

      <Announcement words={spokenWords} />
    </Entrance>
  )
}

const HOLD_MILLISECONDS = 220
const SMALLEST_MOVE = 6

function readDirection(
  key: string,
  isRightToLeft: boolean,
): GridDirection | null {
  switch (key) {
    case 'ArrowUp':
      return 'up'

    case 'ArrowDown':
      return 'down'

    case 'ArrowLeft':
      if (isRightToLeft) {
        return 'forward'
      }

      return 'back'

    case 'ArrowRight':
      if (isRightToLeft) {
        return 'back'
      }

      return 'forward'

    default:
      return null
  }
}

function isMouse(touch: object): boolean {
  return 'type' in touch && touch.type == 'mousemove'
}

function takeTouch() {
  return true
}

function keepTouch() {
  return false
}
