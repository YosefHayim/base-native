import { type ComponentRef, useEffect, useRef, useState } from 'react'
import {
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  type View,
  type ViewStyle,
} from 'react-native'
import type { SomeWords } from '../design/language'
import { keepFinger } from '../device/keep-finger'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import {
  chooseSeat,
  keepFreeIds,
  limitShift,
  type PlacedSeat,
  placeSeats,
  SEAT_SIDE,
  type SeatKind,
  type SeatMapLayout,
  type SeatRow,
  walkSeats,
} from './seat-map-rules'
import type { SeatLook } from './seat-map-seat'
import { englishSeatMapWords, type SeatMapWords } from './seat-map-words'

export interface SeatMapProps {
  rows: readonly SeatRow[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (seatIds: string[]) => void
  max?: number
  together?: number
  layout?: SeatMapLayout
  disabled?: boolean
  formatPrice?: (price: number) => string
  words?: SomeWords<SeatMapWords>
  style?: StyleProp<ViewStyle>
}

interface Point {
  left: number
  top: number
}

interface LegendEntry {
  look: SeatLook
  kind?: SeatKind | undefined
  words: string
}

// How large the room may be shown.
interface RoomFit {
  closeZoom: number
  // Seats grow a little in a wide window, and no further.
  largestFit: number
}

export function useSeatMap(
  {
    rows,
    value,
    defaultValue = [],
    onValueChange,
    max = 6,
    together = 1,
    layout = 'curved',
    disabled = false,
    formatPrice = formatTwoDecimals,
    words: passedWords,
  }: SeatMapProps,
  { closeZoom, largestFit }: RoomFit,
) {
  const words = useWords('seatMap', englishSeatMapWords, passedWords)
  const [askedIds, setAskedIds] = useOwnValue(value, defaultValue)
  const [windowWidth, setWindowWidth] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [wantedShift, setWantedShift] = useState({ left: 0, top: 0 })
  const [walkedId, setWalkedId] = useState<string>()
  const [notice, setNotice] = useState('')
  const [loss, setLoss] = useState<{ key: string; keptIds: string[] }>()
  const seatViews = useRef(new Map<string, ComponentRef<typeof View>>())
  const dragStart = useRef({
    left: 0,
    top: 0,
    pageX: 0,
    pageY: 0,
    spread: 0,
    zoom: 1,
  })
  const shouldFocus = useRef(false)

  const chosenIds = keepFreeIds(rows, askedIds)
  const plan = placeSeats(rows, layout)

  let fit = 1

  if (windowWidth > 0) {
    fit = Math.min(largestFit, windowWidth / plan.width)
  }

  const scale = fit * zoom
  const windowSize = { width: windowWidth, height: plan.height * fit }
  const shift = limitBoth(wantedShift)
  const isZoomed = zoom > 1
  const walkedSeat = plan.seats.find(function isWalked(placed) {
    return placed.seat.id == walkedId
  })
  const tabStopId = (walkedSeat ?? plan.seats[0])?.seat.id
  const hasLostSeats = rows.length > 0 && chosenIds.length < askedIds.length
  const keptKey = chosenIds.join(' ')

  const lossKey = `${askedIds.join(' ')} > ${keptKey}`

  // A chosen seat the app has since taken away also leaves the value. It is
  // noted while drawing, so the seat cannot come back chosen.
  if (hasLostSeats && loss?.key != lossKey) {
    setLoss({ key: lossKey, keptIds: chosenIds })

    setAskedIds(chosenIds)
  }

  const latestValueChange = useRef(onValueChange)

  useEffect(function keepLatestValueChange() {
    latestValueChange.current = onValueChange
  })

  useEffect(
    function tellAboutLostSeats() {
      if (loss != null) {
        latestValueChange.current?.(loss.keptIds)
      }
    },
    [loss],
  )

  // Focus waits until the plan has moved, so the browser does not scroll it.
  useEffect(
    function focusWalkedSeat() {
      if (shouldFocus.current == false || walkedId == null) {
        return
      }

      shouldFocus.current = false
      seatViews.current.get(walkedId)?.focus()
    },
    [walkedId],
  )

  function limitBoth(point: Point) {
    return {
      left: limitShift(point.left, windowSize.width, plan.width * scale),
      top: limitShift(point.top, windowSize.height, plan.height * scale),
    }
  }

  function pressSeat(id: string) {
    setWalkedId(id)

    if (disabled) {
      return
    }

    const answer = chooseSeat({
      rows,
      chosenIds,
      pressedId: id,
      max,
      together,
    })

    if (answer.refusal == 'full') {
      setNotice(words.noMoreSeats)
      return
    }

    if (answer.refusal == 'noRoom') {
      setNotice(words.noRoomTogether)
      return
    }

    setNotice('')
    // The same seats may be lost again after a new choice.
    setLoss(undefined)

    if (answer.chosenIds.join(' ') == keptKey) {
      return
    }

    setAskedIds(answer.chosenIds)
    onValueChange?.(answer.chosenIds)
  }

  function pressSeatKey(id: string, event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (ARROW_KEYS.includes(key) == false) {
      return
    }

    event.preventDefault()

    const nextId = walkSeats(plan, id, key)
    const next = plan.seats.find(function isNext(placed) {
      return placed.seat.id == nextId
    })

    if (next == null) {
      return
    }

    shouldFocus.current = true
    setWalkedId(nextId)
    moveSeatToMiddle(next)
  }

  function moveSeatToMiddle(placed: PlacedSeat) {
    setWantedShift({
      left: windowSize.width / 2 - placed.left * scale,
      top: windowSize.height / 2 - placed.top * scale,
    })
  }

  // The Tab key can land on a seat outside the window of a closer room. A seat
  // in view stays where it is, so a press never slides away under the pointer.
  function showFocusedSeat(id: string) {
    const focused = plan.seats.find(function isFocused(placed) {
      return placed.seat.id == id
    })

    if (focused == null) {
      return
    }

    const left = shift.left + focused.left * scale
    const top = shift.top + focused.top * scale
    const side = SEAT_SIDE * scale
    const isOutsideAcross = left + side <= 0 || left >= windowSize.width
    const isOutsideDown = top + side <= 0 || top >= windowSize.height

    if (isOutsideAcross || isOutsideDown) {
      moveSeatToMiddle(focused)
    }
  }

  function rememberSeatView(
    id: string,
    view: ComponentRef<typeof View> | null,
  ) {
    if (view == null) {
      seatViews.current.delete(id)
      return
    }

    seatViews.current.set(id, view)
  }

  // Keeps the middle of the window on the same spot of the room.
  function zoomTo(nextZoom: number) {
    const growth = nextZoom / zoom
    const middleLeft = windowSize.width / 2
    const middleTop = windowSize.height / 2

    setZoom(nextZoom)
    setWantedShift({
      left: middleLeft - (middleLeft - shift.left) * growth,
      top: middleTop - (middleTop - shift.top) * growth,
    })
  }

  function toggleZoom() {
    if (isZoomed) {
      zoomTo(1)
      return
    }

    zoomTo(closeZoom)
  }

  // Only watches the start of a touch, so a press still reaches its seat.
  function noteTouchStart(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    dragStart.current = { ...shift, pageX, pageY, spread: 0, zoom }
    return false
  }

  function isPinchOrPan(event: GestureResponderEvent) {
    if (readSpread(event) > 0) {
      return true
    }

    const { pageX, pageY } = event.nativeEvent
    const start = dragStart.current
    const distance = Math.hypot(pageX - start.pageX, pageY - start.pageY)

    return isZoomed && distance > DRAG_START
  }

  function moveAround(event: GestureResponderEvent) {
    const spread = readSpread(event)
    const start = dragStart.current
    const { pageX, pageY } = event.nativeEvent

    if (spread == 0 && start.spread > 0) {
      dragStart.current = { ...shift, pageX, pageY, spread: 0, zoom }
      return
    }

    if (spread == 0) {
      setWantedShift({
        left: start.left + pageX - start.pageX,
        top: start.top + pageY - start.pageY,
      })
      return
    }

    // Two fingers that just landed, or one left of two: measure from here.
    if (start.spread == 0) {
      dragStart.current = { ...start, spread, zoom }
      return
    }

    const pinched = (start.zoom * spread) / start.spread
    const nextZoom = Math.min(closeZoom, Math.max(1, pinched))

    zoomTo(nextZoom)
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWindowWidth(event.nativeEvent.layout.width)
  }

  function nameSeat(placed: PlacedSeat, look: SeatLook) {
    const { seat } = placed
    const stateWords = {
      free: words.free,
      taken: words.taken,
      chosen: words.chosen,
    }
    const nameParts = [
      words.rowName(placed.rowLabel),
      words.seatName(seat.label),
    ]

    if (seat.price != null) {
      nameParts.push(formatPrice(seat.price))
    }

    if (seat.kind == 'legroom') {
      nameParts.push(words.extraLegroom)
    }

    if (seat.kind == 'wheelchair') {
      nameParts.push(words.wheelchairPlace)
    }

    nameParts.push(stateWords[look])

    return nameParts.join(', ')
  }

  // Everything one seat of the plan needs to be drawn and pressed.
  function readSeat(placed: PlacedSeat) {
    const { id, kind, state } = placed.seat
    let look: SeatLook = state

    if (chosenIds.includes(id)) {
      look = 'chosen'
    }

    return {
      id,
      isLocked: disabled,
      isTabStop: id == tabStopId,
      kind,
      left: placed.left * scale,
      look,
      name: nameSeat(placed, look),
      onSeatFocus: showFocusedSeat,
      onSeatKey: pressSeatKey,
      onSeatMount: rememberSeatView,
      onSeatPress: pressSeat,
      side: SEAT_SIDE * scale,
      tilt: placed.tilt,
      top: placed.top * scale,
    }
  }

  function listLegend() {
    const entries: LegendEntry[] = [
      { look: 'free', words: words.free },
      { look: 'chosen', words: words.chosen },
      { look: 'taken', words: words.taken },
    ]
    const kinds = plan.seats.map(function readKind(placed) {
      return placed.seat.kind
    })

    if (kinds.includes('legroom')) {
      entries.push({
        look: 'free',
        kind: 'legroom',
        words: words.extraLegroom,
      })
    }

    if (kinds.includes('wheelchair')) {
      entries.push({
        look: 'free',
        kind: 'wheelchair',
        words: words.wheelchairPlace,
      })
    }

    return entries
  }

  let zoomLabel = words.closer

  if (isZoomed) {
    zoomLabel = words.wholeRoom
  }

  // The room has its height before its width is known, so nothing below it moves.
  let windowPlace: ViewStyle = {
    aspectRatio: plan.width / plan.height,
    maxHeight: plan.height * largestFit,
  }

  if (windowWidth > 0) {
    windowPlace = { height: windowSize.height }
  }

  return {
    words,
    plan,
    chosenIds,
    scale,
    shift,
    windowSize,
    isZoomed,
    isMeasured: windowWidth > 0,
    notice,
    zoomLabel,
    legend: listLegend(),
    windowPlace,
    planPlace: {
      left: shift.left,
      top: shift.top,
      width: plan.width * scale,
      height: plan.height * scale,
    },
    windowTouches: {
      onLayout: rememberWidth,
      onMoveShouldSetResponder: isPinchOrPan,
      onMoveShouldSetResponderCapture: isPinchOrPan,
      onResponderGrant: keepFinger,
      onResponderMove: moveAround,
      onResponderTerminationRequest: keepTouch,
      onStartShouldSetResponderCapture: noteTouchStart,
    },
    readSeat,
    toggleZoom,
  }
}

export function ZoomButton({
  onPress,
  style,
  children,
}: {
  onPress: () => void
  style: StyleProp<ViewStyle>
  children: React.ReactNode
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={style}>
      {children}
    </Pressable>
  )
}

const DRAG_START = 6
const ARROW_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']

function readSpread(event: GestureResponderEvent) {
  const fingers = event.nativeEvent.touches

  const [first, second] = fingers ?? []

  if (first == null || second == null) {
    return 0
  }

  return Math.hypot(first.pageX - second.pageX, first.pageY - second.pageY)
}

function formatTwoDecimals(price: number) {
  return price.toFixed(2)
}

function keepTouch() {
  return false
}
