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
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { isScreenReaderClick } from '../buttons/confirm-slider'
import { useIsRightToLeft } from '../charts/chart-axis'
import type { Design } from '../design/design'
import { prepareLooks, useLooks, useVibration } from '../design/design-provider'
import { Text } from '../design/text'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import {
  CardWords,
  type KanbanCardActions,
  KanbanCardFrame,
  KanbanGap,
  PlainCardStack,
} from './kanban-board-card'
import { KanbanColumnPlate } from './kanban-board-column'
import {
  type CardMoveChoice,
  KanbanMoveButton,
  KanbanMoveSheet,
} from './kanban-board-menu'
import {
  type CardHeights,
  type CardPlace,
  type CardSize,
  type CardSpot,
  COLUMN_GAP,
  COLUMN_PADDING,
  describeCardMove,
  findSpot,
  isMeasuredAtWidth,
  type KanbanCard,
  type KanbanColumn,
  type KanbanMove,
  listColumnCards,
  listOpenColumns,
  measureBoardHeight,
  measurePlaces,
  moveCard,
  pickLandingSpot,
  pickTurn,
  readCardHeight,
  stepSpot,
} from './kanban-board-rules'
import {
  englishKanbanBoardWords,
  type KanbanBoardWords,
} from './kanban-board-words'
import {
  readFingerOnScreen,
  readTopOnScreen,
  useStillPage,
} from './reorder-list-page'
import { useListScroll } from './reorder-list-scroll'

export type { KanbanCard, KanbanColumn, KanbanMove } from './kanban-board-rules'

interface KanbanBoardProps<Card extends KanbanCard> {
  label: string
  columns: readonly KanbanColumn[]
  cards?: readonly Card[]
  defaultCards?: readonly Card[]
  onCardsChange?: (cards: Card[]) => void
  onCardPress?: (id: string) => void
  renderCard?: (card: Card) => ReactNode
  columnWidth?: number
  disabled?: boolean
  hint?: string
  fullLabel?: string
  emptyLabel?: string
  moveUpLabel?: string
  moveDownLabel?: string
  moveToLabel?: (columnLabel: string) => string
  moveCardLabel?: (cardLabel: string) => string
  cancelLabel?: string
  describeMove?: (move: KanbanMove) => string
  style?: StyleProp<ViewStyle>
}

interface Lift {
  id: string
  spot: CardSpot
  way: 'finger' | 'keys'
}

interface FingerPlace {
  x: number
  y: number
}

// Measured on the screen, so the card stays under the finger while the page or
// the board scrolls.
interface FingerDrag {
  from: FingerPlace
  last: FingerPlace
  place: CardPlace
  boardTop: number
  boardScroll: number
  lean: number
  leanX: number
  nextTurnAt: number | null
  isWithFrame: boolean
}

export function KanbanBoard<Card extends KanbanCard>({
  label,
  columns,
  cards,
  defaultCards = [],
  onCardsChange,
  onCardPress,
  renderCard,
  columnWidth = 248,
  disabled = false,
  hint,
  fullLabel,
  emptyLabel,
  moveUpLabel,
  moveDownLabel,
  moveToLabel,
  moveCardLabel,
  cancelLabel,
  describeMove,
  style,
}: KanbanBoardProps<Card>) {
  const looks = useLooks(describeLooks)
  const words = useWords('kanbanBoard', englishKanbanBoardWords, {
    keyboardHint: hint,
    touchHint: hint,
    fullColumn: fullLabel,
    emptyColumn: emptyLabel,
    moveUp: moveUpLabel,
    moveDown: moveDownLabel,
    moveToColumn: moveToLabel,
    moveCard: moveCardLabel,
    cancel: cancelLabel,
  })
  const vibrate = useVibration()
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useIsRightToLeft()
  const [storedCards, setStoredCards] = useState(defaultCards)
  const [heights, setHeights] = useState<CardHeights>(new Map())
  const [frameWidth, setFrameWidth] = useState(0)
  const [hasPlaces, setHasPlaces] = useState(false)
  const [storedLift, setStoredLift] = useState<Lift | null>(null)
  const [pressedId, setPressedId] = useState<string | null>(null)
  const [spokenWords, setSpokenWords] = useState('')
  const [menuCardId, setMenuCardId] = useState<string | null>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const frameRef = useRef<ComponentRef<typeof View>>(null)
  const boardRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const cardActions = useRef(new Map<string, KanbanCardActions>())
  const drag = useRef<FingerDrag | null>(null)
  const boardScroll = useRef(0)

  const givenCards = cards ?? storedCards
  const lift = pickLift()
  const shownCards = pickShownCards()
  const isCarriedByFinger = lift?.way == 'finger'

  // A screen reader reads column by column, whatever order the app sends.
  const cardsByColumn = columns.flatMap(function listCards(column) {
    return listColumnCards(givenCards, column.id)
  })

  const menuCard = givenCards.find(function isInMenu(card) {
    return card.id == menuCardId
  })

  const shownColumnWidth = fitColumns()
  const columnStep = shownColumnWidth + COLUMN_GAP
  const cardWidth = shownColumnWidth - 2 * COLUMN_PADDING
  const boardWidth = columns.length * columnStep - COLUMN_GAP
  const isWiderThanScreen = boardWidth > frameWidth + 1

  const places = measurePlaces({
    columns,
    cards: shownCards,
    heights,
    columnStep,
  })

  // It never gets shorter while a card is in the air, so the page stands still.
  const boardHeight = Math.max(
    measureBoardHeight({ columns, cards: shownCards, heights }),
    measureBoardHeight({ columns, cards: givenCards, heights }),
  )

  let readingSide = 1

  if (isRightToLeft) {
    readingSide = -1
  }

  const { scrollNearEdge } = useListScroll({
    frameRef,
    scrollsInside: false,
    totalHeight: boardHeight,
  })

  // The first drawing is plain columns, the same as on a server. Once every
  // height is known, each card gets a place of its own and can be carried.
  const isEveryCardMeasured = cardsByColumn.every(function isMeasured(card) {
    return isMeasuredAtWidth(heights.get(card.id), cardWidth)
  })

  if (isEveryCardMeasured && frameWidth > 0 && hasPlaces == false) {
    setHasPlaces(true)
  }

  // The app took the carried card away. It must not come back lifted.
  if (storedLift != null && lift == null) {
    setStoredLift(null)
  }

  useStillPage(frameRef, isCarriedByFinger)

  // Few columns share the whole width. On a phone the next column peeks in.
  function fitColumns(): number {
    if (frameWidth == 0) {
      return columnWidth
    }

    const gaps = (columns.length - 1) * COLUMN_GAP
    const evenWidth = (frameWidth - gaps) / Math.max(columns.length, 1)

    if (evenWidth >= columnWidth) {
      return evenWidth
    }

    return Math.min(columnWidth, frameWidth - PEEKING_COLUMN)
  }

  function pickLift(): Lift | null {
    if (storedLift == null || disabled) {
      return null
    }

    const isStillThere = findSpot(givenCards, storedLift.id) != null

    if (isStillThere) {
      return storedLift
    }

    return null
  }

  function pickShownCards(): readonly Card[] {
    if (lift == null) {
      return givenCards
    }

    return moveCard({ cards: givenCards, id: lift.id, spot: lift.spot })
  }

  function describe(step: KanbanMove['step'], id: string, spot: CardSpot) {
    const describedCards = moveCard({ cards: givenCards, id, spot })

    const card = describedCards.find(function isDescribed(givenCard) {
      return givenCard.id == id
    })

    const column = columns.find(function isUnderCard(givenColumn) {
      return givenColumn.id == spot.columnId
    })

    const move = {
      step,
      label: card?.label ?? '',
      columnLabel: column?.label ?? '',
      position: spot.index + 1,
      count: listColumnCards(describedCards, spot.columnId).length,
    }

    if (describeMove != null) {
      return describeMove(move)
    }

    return describeCardMove(move, words)
  }

  function speak(step: KanbanMove['step'], id: string, spot: CardSpot) {
    const sentence = describe(step, id, spot)

    setSpokenWords(sentence)

    if (Platform.OS == 'ios') {
      AccessibilityInfo.announceForAccessibility(sentence)
    }
  }

  function liftCard(id: string, way: Lift['way']) {
    const spot = findSpot(givenCards, id)

    if (spot == null || disabled) {
      return
    }

    vibrate('tick')
    setPressedId(null)
    setStoredLift({ id, spot, way })
    speak('lifted', id, spot)
  }

  function letGo() {
    drag.current = null
    setPressedId(null)
    setStoredLift(null)
  }

  function bringBack() {
    if (lift != null) {
      const oldSpot = findSpot(givenCards, lift.id)

      if (oldSpot != null) {
        speak('returned', lift.id, oldSpot)
      }
    }

    letGo()
  }

  function putDown() {
    if (lift == null) {
      letGo()
      return
    }

    let landingSpot = lift.spot

    if (isCarriedByFinger) {
      landingSpot = readLandingSpot(lift) ?? lift.spot
    }

    letGo()
    vibrate('tick')
    placeCard(lift.id, landingSpot)
  }

  function placeCard(id: string, spot: CardSpot) {
    const oldSpot = findSpot(givenCards, id)

    speak('placed', id, spot)
    showColumn(spot.columnId)

    if (
      oldSpot == null ||
      (oldSpot.columnId == spot.columnId && oldSpot.index == spot.index)
    ) {
      return
    }

    const nextCards = moveCard({ cards: givenCards, id, spot })

    setStoredCards(nextCards)
    onCardsChange?.(nextCards)
  }

  function showColumn(columnId: string) {
    const columnIndex = columns.findIndex(function isWanted(column) {
      return column.id == columnId
    })

    const spaceBeside = (frameWidth - shownColumnWidth) / 2
    const furthestScroll = Math.max(boardWidth - frameWidth, 0)
    const wantedScroll = columnIndex * columnStep - spaceBeside
    const nextScroll = Math.max(Math.min(wantedScroll, furthestScroll), 0)

    boardRef.current?.scrollTo({
      x: nextScroll * readScrollSide(isRightToLeft),
      animated: isMotionReduced == false,
    })
  }

  // Column by column, with a rest at each, so there is time to put the card
  // down before the board goes on.
  function turnBoard(direction: 'before' | 'after' | null, now: number) {
    if (drag.current == null) {
      return
    }

    if (direction == null) {
      drag.current.nextTurnAt = null
      return
    }

    if (drag.current.nextTurnAt == null) {
      drag.current.nextTurnAt = now + FIRST_TURN_MILLISECONDS
      return
    }

    if (now < drag.current.nextTurnAt) {
      return
    }

    let columnsAway = 1

    if (direction == 'before') {
      columnsAway = -1
    }

    const middle = boardScroll.current + frameWidth / 2
    const middleColumn = Math.floor(middle / columnStep)
    const nextColumn = columns[middleColumn + columnsAway]

    drag.current.nextTurnAt = now + NEXT_TURN_MILLISECONDS

    if (nextColumn != null) {
      showColumn(nextColumn.id)
    }
  }

  function readCarriedPlace(): CardPlace {
    if (drag.current == null) {
      return { start: 0, top: 0 }
    }

    const { from, last, place, boardTop } = drag.current
    const boardMoved = boardScroll.current - drag.current.boardScroll
    const pageMoved = boardTop - readTopOnScreen(frameRef.current)
    const start = place.start + (last.x - from.x) * readingSide + boardMoved
    const top = place.top + (last.y - from.y) + pageMoved

    return {
      start: Math.max(Math.min(start, boardWidth - cardWidth), 0),
      top: Math.max(top, 0),
    }
  }

  function readLandingSpot(carriedLift: Lift): CardSpot | null {
    return pickLandingSpot({
      columns,
      cards: givenCards,
      heights,
      columnStep,
      id: carriedLift.id,
      carried: readCarriedPlace(),
    })
  }

  function followFinger() {
    if (lift == null || drag.current == null) {
      return
    }

    const landingSpot = readLandingSpot(lift)

    cardActions.current
      .get(lift.id)
      ?.followFinger(readCarriedPlace(), drag.current.lean)

    if (landingSpot == null) {
      return
    }

    const isSameSpot =
      landingSpot.columnId == lift.spot.columnId &&
      landingSpot.index == lift.spot.index

    if (isSameSpot == false) {
      setStoredLift({ ...lift, spot: landingSpot })
      speak('moved', lift.id, landingSpot)
    }
  }

  // A card held at its upper edge swings a little behind the finger.
  function leanWithFinger() {
    if (drag.current == null || isMotionReduced) {
      return
    }

    const { last, leanX, lean } = drag.current
    const movedAcross = last.x - leanX

    drag.current.leanX = last.x
    drag.current.lean = lean * 0.86 + movedAcross * 0.012
  }

  const carryOn = useEffectEvent(function carryOn(now: number) {
    if (lift == null || drag.current == null) {
      return
    }

    const carriedPlace = readCarriedPlace()
    const { from, last } = drag.current
    const spaceBefore = carriedPlace.start - boardScroll.current

    const turn = pickTurn({
      spaceBefore,
      spaceAfter: frameWidth - spaceBefore - cardWidth,
      movedAcross: (last.x - from.x) * readingSide,
    })

    turnBoard(turn, now)

    scrollNearEdge({
      top: carriedPlace.top,
      height: readCardHeight(heights, lift.id),
      movedDown: last.y - from.y,
    })

    leanWithFinger()
    followFinger()
  })

  useEffect(
    function keepCarrying() {
      if (isCarriedByFinger == false) {
        return
      }

      let frame = requestAnimationFrame(carryAgain)

      function carryAgain(now: number) {
        carryOn(now)
        frame = requestAnimationFrame(carryAgain)
      }

      return function stopCarrying() {
        cancelAnimationFrame(frame)
      }
    },
    [isCarriedByFinger],
  )

  const liftHeldCard = useEffectEvent(function liftHeldCard(id: string) {
    liftCard(id, 'finger')
  })

  useEffect(
    function liftAfterHolding() {
      if (pressedId == null) {
        return
      }

      const holdTimer = setTimeout(liftHeldCard, HOLD_MILLISECONDS, pressedId)

      return function stopWaiting() {
        clearTimeout(holdTimer)
      }
    },
    [pressedId],
  )

  function readFinger(event: GestureResponderEvent): FingerPlace {
    const { pageX, pageY } = event.nativeEvent

    return { x: pageX, y: readFingerOnScreen(frameRef.current, pageY) }
  }

  function startPress(id: string, event: GestureResponderEvent) {
    const finger = readFinger(event)

    drag.current = {
      from: finger,
      last: finger,
      place: places.get(id) ?? { start: 0, top: 0 },
      boardTop: readTopOnScreen(frameRef.current),
      boardScroll: boardScroll.current,
      lean: 0,
      leanX: finger.x,
      nextTurnAt: null,
      isWithFrame: false,
    }

    setPressedId(id)
  }

  function movePress(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    drag.current.last = readFinger(event)

    if (isCarriedByFinger) {
      followFinger()
      return
    }

    const { from, last } = drag.current
    const movedBy = Math.hypot(last.x - from.x, last.y - from.y)

    if (pressedId == null || movedBy < SMALLEST_MOVE) {
      return
    }

    // A mouse has a wheel to scroll with, so its drag always means the card.
    if (isMouse(event.nativeEvent)) {
      liftCard(pressedId, 'finger')
      return
    }

    letGo()
  }

  function endPress() {
    const tappedId = pressedId

    putDown()

    if (lift == null && tappedId != null) {
      onCardPress?.(tappedId)
    }
  }

  function mayLoseTouch() {
    return isCarriedByFinger == false || drag.current?.isWithFrame == true
  }

  function loseTouch() {
    if (drag.current?.isWithFrame != true) {
      bringBack()
    }
  }

  // Android decides at the start of a touch whether the page may scroll. Once a
  // card is lifted, the frame around the board starts the touch again.
  function takeLiftedCard() {
    if (Platform.OS == 'web' || isCarriedByFinger == false) {
      return false
    }

    if (drag.current != null) {
      drag.current.isWithFrame = true
    }

    return true
  }

  function liftOrPutDown(id: string) {
    if (lift == null) {
      liftCard(id, 'keys')
      return
    }

    putDown()
  }

  function moveByKeys(direction: 'up' | 'down' | 'before' | 'after') {
    if (lift == null || isCarriedByFinger) {
      return
    }

    const nextSpot = stepSpot({
      columns,
      cards: givenCards,
      id: lift.id,
      spot: lift.spot,
      direction,
    })

    setStoredLift({ ...lift, spot: nextSpot })
    speak('moved', lift.id, nextSpot)
    showColumn(nextSpot.columnId)
  }

  function handleKeyDown(id: string, event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key == 'Enter' && lift == null && onCardPress != null) {
      event.preventDefault()
      onCardPress(id)
      return
    }

    if (key == ' ' || key == 'Enter') {
      event.preventDefault()

      if (repeat != true) {
        liftOrPutDown(id)
      }

      return
    }

    if (lift == null) {
      return
    }

    if (key == 'Escape') {
      // The dialog around the board would close as well.
      event.stopPropagation()
      bringBack()
      return
    }

    const direction = readKeyDirection(key, isRightToLeft)

    if (direction != null) {
      event.preventDefault()
      moveByKeys(direction)
    }
  }

  function handleBlur() {
    if (lift?.way == 'keys') {
      bringBack()
    }
  }

  // Only the moves that change something. Full columns are not among them.
  function listMoveChoices(id: string): CardMoveChoice[] {
    const spot = findSpot(givenCards, id)

    if (spot == null) {
      return []
    }

    const steps = { columns, cards: givenCards, id, spot }

    const sameColumnChoices = [
      {
        name: 'moveUp',
        label: words.moveUp,
        spot: stepSpot({ ...steps, direction: 'up' }),
      },
      {
        name: 'moveDown',
        label: words.moveDown,
        spot: stepSpot({ ...steps, direction: 'down' }),
      },
    ].filter(function movesTheCard(choice) {
      return choice.spot.index != spot.index
    })

    const otherColumns = listOpenColumns(
      { columns, cards: givenCards },
      id,
    ).filter(function isOther(column) {
      return column.id != spot.columnId
    })

    const otherColumnChoices = otherColumns.map(function offerColumn(column) {
      return {
        name: `column-${column.id}`,
        label: words.moveToColumn(column.label),
        spot: { columnId: column.id, index: 0 },
      }
    })

    return [...sameColumnChoices, ...otherColumnChoices]
  }

  function openMoveSheet(id: string) {
    setMenuCardId(id)
    setIsMenuOpen(true)
  }

  function drawMoveButton(card: Card) {
    if (disabled || listMoveChoices(card.id).length == 0) {
      return null
    }

    return (
      <KanbanMoveButton
        label={words.moveCard(card.label)}
        onPress={function openForCard() {
          openMoveSheet(card.id)
        }}
      />
    )
  }

  function createGrip(card: Card): ViewProps | null {
    const { id } = card
    const spot = findSpot(givenCards, id)

    if (disabled || spot == null) {
      return null
    }

    const choices = listMoveChoices(id)

    function handleAction(event: AccessibilityActionEvent) {
      const { actionName } = event.nativeEvent

      if (actionName == 'activate') {
        onCardPress?.(id)
        return
      }

      const chosenMove = choices.find(function isChosen(choice) {
        return choice.name == actionName
      })

      if (chosenMove != null) {
        placeCard(id, chosenMove.spot)
      }
    }

    function handleWebClick(event: GestureResponderEvent) {
      if (isScreenReaderClick(event.nativeEvent) == false) {
        return
      }

      if (onCardPress == null) {
        openMoveSheet(id)
        return
      }

      onCardPress(id)
    }

    const webClicks = { onClick: handleWebClick }

    return {
      accessibilityActions: [
        { name: 'activate' },
        ...choices.map(function offerMove(choice) {
          return { name: choice.name, label: choice.label }
        }),
      ],
      accessibilityHint: pickHint(words),
      accessibilityLabel: describe('resting', id, spot),
      accessibilityRole: 'button',
      accessible: true,
      onAccessibilityAction: handleAction,
      onBlur: handleBlur,
      onKeyDown: function moveWithKeys(event) {
        handleKeyDown(id, event)
      },
      onStartShouldSetResponder: takeTouch,
      onResponderGrant: function rememberPress(event) {
        startPress(id, event)
      },
      onResponderMove: movePress,
      onResponderRelease: endPress,
      onResponderTerminate: loseTouch,
      onResponderTerminationRequest: mayLoseTouch,
      tabIndex: 0,
      ...(Platform.OS == 'web' && webClicks),
    }
  }

  function drawInside(card: Card) {
    if (renderCard == null) {
      return <CardWords card={card} />
    }

    return renderCard(card)
  }

  function drawColumn(column: KanbanColumn) {
    let state: 'resting' | 'landing' | 'refusing' = 'resting'

    if (lift != null) {
      const openColumns = listOpenColumns(
        { columns, cards: givenCards },
        lift.id,
      )

      if (openColumns.includes(column) == false) {
        state = 'refusing'
      }

      if (lift.spot.columnId == column.id) {
        state = 'landing'
      }
    }

    return (
      <KanbanColumnPlate
        cardCount={listColumnCards(shownCards, column.id).length}
        column={column}
        emptyLabel={words.emptyColumn}
        fullLabel={words.fullColumn}
        key={column.id}
        state={state}
        width={shownColumnWidth}
      >
        {hasPlaces == false && (
          <PlainCardStack
            cards={listColumnCards(givenCards, column.id)}
            drawInside={drawInside}
          />
        )}
      </KanbanColumnPlate>
    )
  }

  function drawCard(card: Card) {
    const isLifted = lift?.id == card.id

    function rememberCard(actions: KanbanCardActions) {
      cardActions.current.set(card.id, actions)

      return function forgetCard() {
        cardActions.current.delete(card.id)
      }
    }

    function rememberSize(size: CardSize) {
      setHeights(function changeHeight(oldHeights) {
        const oldSize = oldHeights.get(card.id)

        if (oldSize?.width == size.width && oldSize.height == size.height) {
          return oldHeights
        }

        return new Map(oldHeights).set(card.id, size)
      })
    }

    return (
      <KanbanCardFrame
        followsFinger={isLifted && isCarriedByFinger}
        grip={createGrip(card)}
        key={card.id}
        lifted={isLifted}
        measured={hasPlaces && heights.has(card.id)}
        moveButton={drawMoveButton(card)}
        heights={heights}
        onSizeChange={rememberSize}
        place={places.get(card.id) ?? { start: 0, top: 0 }}
        readingSide={readingSide}
        ref={rememberCard}
        width={cardWidth}
      >
        {drawInside(card)}
      </KanbanCardFrame>
    )
  }

  function measureFrame(event: LayoutChangeEvent) {
    setFrameWidth(event.nativeEvent.layout.width)
  }

  function rememberScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    boardScroll.current = Math.abs(event.nativeEvent.contentOffset.x)
  }

  return (
    <View style={[looks.outside, style]}>
      <View
        aria-label={label}
        onLayout={measureFrame}
        onMoveShouldSetResponderCapture={takeLiftedCard}
        onResponderGrant={takeTouch}
        onResponderMove={movePress}
        onResponderRelease={putDown}
        onResponderTerminate={bringBack}
        onResponderTerminationRequest={keepTouch}
        ref={frameRef}
        role="group"
        style={disabled && looks.disabled}
      >
        <ScrollView
          decelerationRate="fast"
          horizontal
          nestedScrollEnabled
          onScroll={rememberScroll}
          ref={boardRef}
          scrollEnabled={isWiderThanScreen && isCarriedByFinger == false}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          snapToInterval={columnStep}
        >
          <View style={[looks.board, hasPlaces && { height: boardHeight }]}>
            {columns.map(drawColumn)}

            {lift != null && (
              <KanbanGap
                height={readCardHeight(heights, lift.id)}
                place={places.get(lift.id) ?? { start: 0, top: 0 }}
                readingSide={readingSide}
                width={cardWidth}
              />
            )}

            {cardsByColumn.map(drawCard)}
          </View>
        </ScrollView>
      </View>

      {menuCard != null && (
        <KanbanMoveSheet
          cancelLabel={words.cancel}
          choices={listMoveChoices(menuCard.id)}
          onChoose={function moveMenuCard(spot) {
            placeCard(menuCard.id, spot)
          }}
          onOpenChange={setIsMenuOpen}
          open={isMenuOpen}
          title={menuCard.label}
        />
      )}

      <Text accessibilityLiveRegion="polite" style={looks.spoken}>
        {spokenWords}
      </Text>
    </View>
  )
}

const HOLD_MILLISECONDS = 220
const FIRST_TURN_MILLISECONDS = 220
const NEXT_TURN_MILLISECONDS = 1000
const SMALLEST_MOVE = 6
const PEEKING_COLUMN = 36

function readKeyDirection(key: string, isRightToLeft: boolean) {
  let leftDirection: 'before' | 'after' = 'before'
  let rightDirection: 'before' | 'after' = 'after'

  if (isRightToLeft) {
    leftDirection = 'after'
    rightDirection = 'before'
  }

  switch (key) {
    case 'ArrowUp':
      return 'up'

    case 'ArrowDown':
      return 'down'

    case 'ArrowLeft':
      return leftDirection

    case 'ArrowRight':
      return rightDirection

    default:
      return null
  }
}

// A browser counts below zero where reading starts on the right.
function readScrollSide(isRightToLeft: boolean): number {
  if (isRightToLeft && Platform.OS == 'web') {
    return -1
  }

  return 1
}

function pickHint(words: KanbanBoardWords): string {
  if (Platform.OS == 'web') {
    return words.keyboardHint
  }

  return words.touchHint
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    board: {
      flexDirection: 'row',
      gap: COLUMN_GAP,
    },
    spoken: {
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
      color: design.transparent,
    },
  })

  return looks
}

prepareLooks(describeLooks)
