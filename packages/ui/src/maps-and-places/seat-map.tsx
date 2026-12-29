import { type ComponentRef, useEffect, useRef, useState } from 'react'
import {
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { neverScrolls, scrollsUpAndDown } from '../device/web-touches'
import { useWords } from '../hooks/use-words'
import {
  chooseSeat,
  keepFreeIds,
  limitShift,
  NAME_WIDTH,
  type PlacedSeat,
  placeSeats,
  SEAT_SIDE,
  type SeatKind,
  type SeatMapLayout,
  type SeatPlan,
  type SeatRow,
  walkSeats,
} from './seat-map-rules'
import { SeatButton, type SeatLook, SeatMark } from './seat-map-seat'
import { englishSeatMapWords, writeAfter } from './seat-map-words'

export type {
  Seat,
  SeatKind,
  SeatMapLayout,
  SeatRow,
  SeatState,
} from './seat-map-rules'

interface SeatMapProps {
  rows: readonly SeatRow[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (seatIds: string[]) => void
  max?: number
  together?: number
  layout?: SeatMapLayout
  disabled?: boolean
  formatPrice?: (price: number) => string
  stageLabel?: string
  rowLabel?: string
  seatLabel?: string
  freeLabel?: string
  takenLabel?: string
  chosenLabel?: string
  legroomLabel?: string
  wheelchairLabel?: string
  closerLabel?: string
  wholeLabel?: string
  fullLabel?: string
  noRoomLabel?: string
  style?: StyleProp<ViewStyle>
}

interface Point {
  left: number
  top: number
}

interface Size {
  width: number
  height: number
}

interface OverviewProps {
  plan: SeatPlan
  chosenIds: readonly string[]
  shift: Point
  windowSize: Size
  scale: number
}

interface LegendEntry {
  look: SeatLook
  kind?: SeatKind | undefined
  words: string
}

const CLOSE_ZOOM = 1.9

// Seats grow a little in a wide window, and no further.
const LARGEST_FIT = 1.15
const DRAG_START = 6
const OVERVIEW_WIDTH = 84
const STAGE_HEIGHT = 34
const ARROW_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']

export function SeatMap({
  rows,
  value,
  defaultValue = [],
  onValueChange,
  max = 6,
  together = 1,
  layout = 'curved',
  disabled = false,
  formatPrice = formatTwoDecimals,
  stageLabel,
  rowLabel,
  seatLabel,
  freeLabel,
  takenLabel,
  chosenLabel,
  legroomLabel,
  wheelchairLabel,
  closerLabel,
  wholeLabel,
  fullLabel,
  noRoomLabel,
  style,
}: SeatMapProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('seatMap', englishSeatMapWords, {
    stage: stageLabel,
    rowName: writeAfter(rowLabel),
    seatName: writeAfter(seatLabel),
    free: freeLabel,
    taken: takenLabel,
    chosen: chosenLabel,
    extraLegroom: legroomLabel,
    wheelchairPlace: wheelchairLabel,
    closer: closerLabel,
    wholeRoom: wholeLabel,
    noMoreSeats: fullLabel,
    noRoomTogether: noRoomLabel,
  })
  const [storedIds, setStoredIds] = useState(defaultValue)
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

  const askedIds = value ?? storedIds
  const chosenIds = keepFreeIds(rows, askedIds)
  const plan = placeSeats(rows, layout)

  let fit = 1

  if (windowWidth > 0) {
    fit = Math.min(LARGEST_FIT, windowWidth / plan.width)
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

    if (value == null) {
      setStoredIds(chosenIds)
    }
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

    setStoredIds(answer.chosenIds)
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

    zoomTo(CLOSE_ZOOM)
  }

  // The page still scrolls under one finger until the room is closer. Two
  // fingers always belong to the room, not to the browser.
  function pickTouchStyle() {
    if (Platform.OS != 'web') {
      return looks.unscaled
    }

    if (isZoomed) {
      return looks.grabbable
    }

    return looks.scrollable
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
    const nextZoom = Math.min(CLOSE_ZOOM, Math.max(1, pinched))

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
    maxHeight: plan.height * LARGEST_FIT,
  }

  if (windowWidth > 0) {
    windowPlace = { height: windowSize.height }
  }

  const planPlace = {
    left: shift.left,
    top: shift.top,
    width: plan.width * scale,
    height: plan.height * scale,
  }

  return (
    <View style={[looks.frame, style]}>
      <Stage label={words.stage} />

      <View
        // A seating plan is a picture of a room, so it is never mirrored.
        dir="ltr"
        onLayout={rememberWidth}
        style={[looks.window, windowPlace, pickTouchStyle()]}
        onMoveShouldSetResponder={isPinchOrPan}
        onMoveShouldSetResponderCapture={isPinchOrPan}
        onResponderMove={moveAround}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponderCapture={noteTouchStart}
      >
        {windowWidth > 0 && (
          <View style={[looks.plan, planPlace]}>
            {plan.rowNames.map(function showRowName(rowName) {
              const top = rowName.startTop * scale
              const height = SEAT_SIDE * scale
              const width = NAME_WIDTH * scale

              return (
                <View aria-hidden={true} key={rowName.id}>
                  <Text
                    style={[
                      looks.rowName,
                      looks.firstName,
                      { top, width, lineHeight: height },
                    ]}
                  >
                    {rowName.label}
                  </Text>
                  <Text
                    style={[
                      looks.rowName,
                      {
                        left: planPlace.width - width,
                        top,
                        width,
                        lineHeight: height,
                      },
                    ]}
                  >
                    {rowName.label}
                  </Text>
                </View>
              )
            })}

            {plan.seats.map(function showSeat(placed) {
              const { id, kind, state } = placed.seat
              let look: SeatLook = state

              if (chosenIds.includes(id)) {
                look = 'chosen'
              }

              return (
                <SeatButton
                  id={id}
                  isLocked={disabled}
                  isTabStop={id == tabStopId}
                  key={id}
                  kind={kind}
                  left={placed.left * scale}
                  look={look}
                  name={nameSeat(placed, look)}
                  onSeatFocus={showFocusedSeat}
                  onSeatKey={pressSeatKey}
                  onSeatMount={rememberSeatView}
                  onSeatPress={pressSeat}
                  side={SEAT_SIDE * scale}
                  tilt={placed.tilt}
                  top={placed.top * scale}
                />
              )
            })}
          </View>
        )}

        {isZoomed && <EdgeFade />}
      </View>

      <Text accessibilityLiveRegion="polite" style={looks.notice}>
        {notice}
      </Text>

      <View style={looks.foot}>
        <View style={looks.legend}>
          {listLegend().map(function showLegendEntry(entry) {
            return (
              <View key={entry.words} style={looks.legendEntry}>
                <SeatMark kind={entry.kind} look={entry.look} side={18} />
                <Text style={looks.legendWords}>{entry.words}</Text>
              </View>
            )
          })}
        </View>

        <View style={looks.closeness}>
          {isZoomed && (
            <Overview
              chosenIds={chosenIds}
              plan={plan}
              scale={scale}
              shift={shift}
              windowSize={windowSize}
            />
          )}

          <Pressable
            accessibilityRole="button"
            onPress={toggleZoom}
            style={looks.zoom}
          >
            <Svg height={14} viewBox="0 0 14 14" width={14}>
              <Path
                d={pickZoomSign(isZoomed)}
                stroke={looks.zoomWords.color}
                strokeLinecap="round"
                strokeWidth={1.5}
              />
            </Svg>
            <Text style={looks.zoomWords}>{zoomLabel}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  )
}

function Stage({ label }: { label: string }) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.stage}>
      <Svg
        height={STAGE_HEIGHT}
        preserveAspectRatio="none"
        viewBox="0 0 300 34"
        width="100%"
      >
        <Defs>
          <LinearGradient id="seatMapLight" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={design.primary} stopOpacity={0.16} />
            <Stop offset="1" stopColor={design.primary} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d="M40 12Q150 -2 260 12L290 34H10Z" fill="url(#seatMapLight)" />
        <Path
          d="M40 12Q150 -2 260 12"
          fill="none"
          stroke={design.primary}
          strokeLinecap="round"
          strokeWidth={3}
        />
      </Svg>
      <Text style={looks.stageWords}>{label}</Text>
    </View>
  )
}

// Lets the seats sink into the card at the edges instead of being cut hard.
function EdgeFade() {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const edges = [
    { id: 'seatMapStart', style: looks.fadeStart, from: [0, 0], to: [1, 0] },
    { id: 'seatMapEnd', style: looks.fadeEnd, from: [1, 0], to: [0, 0] },
    { id: 'seatMapTop', style: looks.fadeTop, from: [0, 0], to: [0, 1] },
    { id: 'seatMapBottom', style: looks.fadeBottom, from: [0, 1], to: [0, 0] },
  ]

  return edges.map(function showEdge(edge) {
    return (
      <View key={edge.id} pointerEvents="none" style={edge.style}>
        <Svg height="100%" width="100%">
          <Defs>
            <LinearGradient
              id={edge.id}
              x1={edge.from[0]}
              x2={edge.to[0]}
              y1={edge.from[1]}
              y2={edge.to[1]}
            >
              <Stop offset="0" stopColor={design.card} stopOpacity={1} />
              <Stop offset="1" stopColor={design.card} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect fill={`url(#${edge.id})`} height="100%" width="100%" />
        </Svg>
      </View>
    )
  })
}

// A small picture of the whole room with a frame around the part in view.
function Overview({
  plan,
  chosenIds,
  shift,
  windowSize,
  scale,
}: OverviewProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const height = (OVERVIEW_WIDTH * plan.height) / plan.width

  return (
    <View aria-hidden={true} pointerEvents="none" style={looks.overview}>
      <Svg
        height={height}
        viewBox={`0 0 ${plan.width} ${plan.height}`}
        width={OVERVIEW_WIDTH}
      >
        {plan.seats.map(function showDot(placed) {
          let fill = design.mutedForeground

          if (placed.seat.state == 'taken') {
            fill = design.switchTrack
          }

          if (chosenIds.includes(placed.seat.id)) {
            fill = design.primary
          }

          return (
            <Rect
              fill={fill}
              height={18}
              key={placed.seat.id}
              rx={6}
              width={20}
              x={placed.left + 3}
              y={placed.top + 4}
            />
          )
        })}
        <Rect
          fill="none"
          height={windowSize.height / scale}
          rx={10}
          stroke={design.primary}
          strokeWidth={6}
          width={windowSize.width / scale}
          x={-shift.left / scale}
          y={-shift.top / scale}
        />
      </Svg>
    </View>
  )
}

function pickZoomSign(isZoomed: boolean) {
  if (isZoomed) {
    return 'M2 7h10'
  }

  return 'M2 7h10M7 2v10'
}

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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      gap: 8,
    },
    stage: {
      alignItems: 'center',
    },
    stageWords: {
      marginTop: -18,
      color: design.mutedForeground,
      fontSize: 11,
      fontWeight: '600',
      letterSpacing: 3,
      textTransform: 'uppercase',
    },
    window: {
      overflow: 'hidden',
    },
    unscaled: {},
    scrollable: {
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    grabbable: {
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    fadeStart: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      width: 24,
    },
    fadeEnd: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      right: 0,
      width: 24,
    },
    fadeTop: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 24,
    },
    fadeBottom: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 24,
    },
    closeness: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },
    plan: {
      position: 'absolute',
    },
    rowName: {
      position: 'absolute',
      color: design.mutedForeground,
      fontSize: 11,
      fontWeight: '600',
      textAlign: 'center',
    },
    firstName: {
      left: 0,
    },
    overview: {
      padding: 4,
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.card,
    },
    notice: {
      minHeight: 16,
      color: design.foreground,
      fontSize: 12,
      textAlign: 'center',
    },
    foot: {
      gap: 10,
    },
    legend: {
      justifyContent: 'center',
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 12,
      rowGap: 6,
    },
    legendEntry: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    legendWords: {
      color: design.mutedForeground,
      fontSize: 12,
    },
    zoom: {
      minHeight: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      borderColor: design.border,
    },
    zoomWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)
