import { type ComponentRef, useLayoutEffect, useRef, useState } from 'react'
import {
  type DimensionValue,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { keepBetween } from '../device/keep-between'
import { Text } from '../words-and-labels/text'
import { EventBars, LANE_HEIGHT } from './event-calendar-bars'
import {
  EventBlock,
  type EventBlockLook,
  LOWEST_BLOCK,
} from './event-calendar-block'
import type { EventTools } from './event-calendar-handle'
import {
  countLanes,
  cutIntoPieces,
  type PlacedPiece,
  placeBars,
  placePieces,
} from './event-calendar-places'
import {
  type CalendarEvent,
  countDaysBetween,
  type EventMove,
  isDayLong,
  moveEvent,
  readMinuteOfDay,
  readTimeOnDay,
  snapToStep,
} from './event-calendar-times'
import { type Carry, type CarryScroller, useCarry } from './event-carry'
import { MINUTES_IN_DAY } from './time-units'

interface EventHoursProps {
  days: readonly Date[]
  events: readonly CalendarEvent[]
  startHour: number
  hasHeads: boolean
  // Where the days of the week above can be pressed already.
  hasSmallHeads: boolean
  tools: EventTools
  onDayPress: (day: Date) => void
  onEmptyPress: ((from: Date) => void) | undefined
}

interface DrawnPiece {
  piece: PlacedPiece
  look: EventBlockLook
}

interface GutterMark {
  minute: number
  look: 'now' | 'held'
}

const MINUTE_HEIGHT = 1
const HOURS = Array.from({ length: 24 }, function toHour(_, hour) {
  return hour
})
const LABEL_HEIGHT = 16
const FIRST_LINE_TOP = 10
const GRID_HEIGHT = MINUTES_IN_DAY * MINUTE_HEIGHT + FIRST_LINE_TOP * 2
const SHUT_LANES = 3
const LANE_TOP = 5

// The hours of one day or of several side by side.
export function EventHours({
  days,
  events,
  startHour,
  hasHeads,
  hasSmallHeads,
  tools,
  onDayPress,
  onEmptyPress,
}: EventHoursProps) {
  const styles = useStyles(createStyles)
  const { writer, words, now } = tools
  const [width, setWidth] = useState(0)
  const [isRowOpen, setIsRowOpen] = useState(false)
  const windowRef = useRef<ComponentRef<typeof View>>(null)
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const offsetRef = useRef(startHour * 60 * MINUTE_HEIGHT)
  const windowHeightRef = useRef(0)
  const startOffset = startHour * 60 * MINUTE_HEIGHT
  const columnWidth = width / days.length

  useLayoutEffect(
    function goToFirstHour() {
      offsetRef.current = startOffset
      scrollRef.current?.scrollTo({ y: startOffset, animated: false })
    },
    [startOffset],
  )

  const scroller: CarryScroller = {
    axis: 'y',
    windowRef,
    offsetRef,
    scrollTo: scrollInside,
  }

  function scrollInside(offset: number) {
    const furthest = Math.max(0, GRID_HEIGHT - windowHeightRef.current)
    const reached = Math.max(0, Math.min(furthest, offset))

    offsetRef.current = reached
    scrollRef.current?.scrollTo({ y: reached, animated: false })

    return reached
  }

  const {
    carry,
    areaRef,
    areaTouches,
    describeTouches,
    handleWebClick,
    letGo,
  } = useCarry({
    canCarry: tools.isChangeable,
    scroller,
    onDrop: dropBlock,
    onPress: tools.onPress,
    onLiftedChange: tools.onLiftedChange,
  })

  function readMove(lastCarry: Carry, event: CalendarEvent): EventMove {
    const { grip, moveX, moveY } = lastCarry

    if (columnWidth == 0) {
      return { grip, dayCount: 0, minutes: moveY / MINUTE_HEIGHT }
    }

    let columns = Math.round(moveX / columnWidth)

    if (tools.isRightToLeft) {
      columns = -columns
    }

    return {
      grip,
      dayCount: keepInShownDays(columns, event, days),
      minutes: moveY / MINUTE_HEIGHT,
    }
  }

  function findEvent(id: string | undefined) {
    return events.find(function hasId(event) {
      return event.id == id
    })
  }

  function dropBlock(lastCarry: Carry) {
    const event = findEvent(lastCarry.id)

    if (event != null) {
      tools.onMove(event.id, readMove(lastCarry, event))
    }
  }

  const heldEvent = findEvent(carry?.id)
  let movedEvent: CalendarEvent | null = null

  if (carry != null && heldEvent != null) {
    const move = readMove(carry, heldEvent)

    movedEvent = moveEvent(heldEvent, move, tools.step)
  }

  const leastMinutes = LOWEST_BLOCK / MINUTE_HEIGHT
  const placedPieces = placePieces(cutIntoPieces(events, days), leastMinutes)
  const dayLongEvents = events.filter(isDayLong)
  const laneCount = countLanes(placeBars(dayLongEvents, days))
  let shownLanes = Math.min(laneCount, SHUT_LANES)

  if (isRowOpen) {
    shownLanes = laneCount
  }

  const rowHeight = shownLanes * LANE_HEIGHT + LANE_TOP + 2
  const marks = listMarks()

  function listMarks() {
    const nowMarks: GutterMark[] = []
    const isTodayShown = days.some(function isToday(day) {
      return now != null && countDaysBetween(day, now) == 0
    })

    if (now != null && isTodayShown) {
      nowMarks.push({ minute: readMinuteOfDay(now), look: 'now' })
    }

    if (movedEvent == null || carry == null) {
      return nowMarks
    }

    let time = movedEvent.from

    if (carry.grip == 'end') {
      time = movedEvent.to
    }

    const held: GutterMark = { minute: readMinuteOfDay(time), look: 'held' }

    // Two times on top of each other can't be read, and the held one counts.
    const freeNowMarks = nowMarks.filter(function hasRoom({ minute }) {
      const distance = Math.abs(minute - held.minute) * MINUTE_HEIGHT

      return distance > LABEL_HEIGHT + 4
    })

    return [...freeNowMarks, held]
  }

  const midnight = new Date(2027, 0, 4)
  const hourLabels = HOURS.map(function writeHour(hour) {
    return writer.hour(readTimeOnDay(midnight, hour * 60))
  })
  // The exact time stands there as well, and is longer where hours are short.
  const exactTime = writer.shortTime(readTimeOnDay(midnight, 23 * 60 + 59))
  const gutter = {
    width: readGutterWidth([...hourLabels, exactTime, words.allDay]),
  }

  function rememberWidth({ nativeEvent }: LayoutChangeEvent) {
    setWidth(nativeEvent.layout.width)
  }

  function rememberWindow({ nativeEvent }: LayoutChangeEvent) {
    windowHeightRef.current = nativeEvent.layout.height
  }

  function rememberOffset({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) {
    offsetRef.current = nativeEvent.contentOffset.y
  }

  function addAtPress({ nativeEvent }: GestureResponderEvent) {
    let column = Math.floor(nativeEvent.locationX / columnWidth)

    if (tools.isRightToLeft) {
      column = days.length - 1 - column
    }

    const day = days[column]
    const minute = nativeEvent.locationY / MINUTE_HEIGHT

    if (day != null) {
      const line = snapToStep(minute - tools.step / 2, tools.step)

      onEmptyPress?.(readTimeOnDay(day, line))
    }
  }

  const drawnPieces = listDrawnPieces().map(function drawPiece({
    piece,
    look,
  }) {
    return (
      <EventBlock
        columnCount={days.length}
        describeTouches={describeTouches}
        key={`${look == 'trace'} ${piece.id}`}
        look={look}
        minuteHeight={MINUTE_HEIGHT}
        onCancel={letGo}
        onWebClick={handleWebClick}
        piece={piece}
        tools={tools}
        width={columnWidth * piece.share}
      />
    )
  })

  // The others keep their places while one is held, so nothing jumps about
  // under the finger.
  function listDrawnPieces() {
    if (movedEvent == null) {
      return placedPieces.map(function drawStill(piece): DrawnPiece {
        return { piece, look: 'still' }
      })
    }

    const heldId = movedEvent.id
    const heldPieces = placePieces(
      cutIntoPieces([movedEvent], days),
      leastMinutes,
    )
    const tracePieces = placedPieces.filter(function isTrace({ event }) {
      return event.id == heldId
    })

    // The held piece keeps its place in the list. A browser would let go of an
    // element that moves to another one.
    const firstPieces = placedPieces.map(function pickPiece(piece): DrawnPiece {
      const heldPiece = heldPieces.find(function hasId({ id }) {
        return id == piece.id
      })

      if (heldPiece != null) {
        return { piece: heldPiece, look: 'held' }
      }

      return { piece, look: 'still' }
    })

    const newHeldPieces = heldPieces.filter(function isNew({ id }) {
      return (
        tracePieces.some(function hasId(piece) {
          return piece.id == id
        }) == false
      )
    })

    return [
      ...firstPieces.filter(function isNoTrace({ piece, look }) {
        return look == 'held' || piece.event.id != heldId
      }),
      ...newHeldPieces.map(function drawHeld(piece): DrawnPiece {
        return { piece, look: 'held' }
      }),
      ...tracePieces.map(function drawTrace(piece): DrawnPiece {
        return { piece, look: 'trace' }
      }),
    ]
  }

  return (
    <View style={styles.frame}>
      {(hasHeads || laneCount > 0) && (
        <View style={styles.top}>
          {hasHeads && (
            <View style={styles.heads}>
              <View style={gutter} />
              {days.map(function drawHead(day) {
                function openDay() {
                  onDayPress(day)
                }

                if (hasSmallHeads) {
                  return (
                    <Text key={day.getTime()} style={styles.smallHead}>
                      {writer.weekday(day)} {day.getDate()}
                    </Text>
                  )
                }

                return (
                  <Pressable
                    accessibilityLabel={writer.longDay(day)}
                    accessibilityRole="button"
                    key={day.getTime()}
                    onPress={openDay}
                    style={styles.head}
                  >
                    <Text aria-hidden style={styles.weekday}>
                      {writer.weekday(day)}
                    </Text>
                    <DayNumber day={day} now={now} />
                  </Pressable>
                )
              })}
            </View>
          )}

          {laneCount > 0 && (
            <View style={styles.allDay}>
              <View style={[gutter, styles.allDayName]}>
                <Text numberOfLines={2} style={styles.hourLabel}>
                  {words.allDay}
                </Text>
              </View>
              <View style={[styles.allDayBars, { height: rowHeight }]}>
                <EventBars
                  events={dayLongEvents}
                  laneLimit={shownLanes}
                  laneTop={LANE_TOP}
                  onMorePress={openRow}
                  rowHeight={rowHeight}
                  rows={[days]}
                  tools={tools}
                />
              </View>
            </View>
          )}
        </View>
      )}

      <View onLayout={rememberWindow} ref={windowRef} style={styles.window}>
        <ScrollView
          contentOffset={{ x: 0, y: startOffset }}
          onScroll={rememberOffset}
          ref={scrollRef}
          scrollEnabled={carry == null}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          style={styles.scroll}
        >
          <View ref={areaRef} style={styles.grid} {...areaTouches}>
            {HOURS.map(function drawHour(hour) {
              const isCovered = marks.some(function isNear({ minute }) {
                return (
                  Math.abs(minute - hour * 60) * MINUTE_HEIGHT < LABEL_HEIGHT
                )
              })

              return (
                <View
                  key={hour}
                  pointerEvents="none"
                  style={[styles.hour, { top: hour * 60 * MINUTE_HEIGHT }]}
                >
                  <View style={gutter}>
                    {hour > 0 && isCovered == false && (
                      <Text
                        allowFontScaling={false}
                        numberOfLines={1}
                        style={styles.hourLabel}
                      >
                        {hourLabels[hour]}
                      </Text>
                    )}
                  </View>
                  <View style={styles.hourLine} />
                </View>
              )
            })}

            {marks.map(function drawMark({ minute, look }) {
              return (
                <View
                  aria-hidden
                  key={look}
                  pointerEvents="none"
                  style={[styles.hour, { top: minute * MINUTE_HEIGHT }]}
                >
                  <View style={gutter}>
                    <Text
                      allowFontScaling={false}
                      numberOfLines={1}
                      style={[styles.mark, look == 'held' && styles.heldMark]}
                    >
                      {writer.shortTime(readTimeOnDay(midnight, minute))}
                    </Text>
                  </View>
                </View>
              )
            })}

            <View
              onLayout={rememberWidth}
              pointerEvents="box-none"
              style={[styles.columns, { start: gutter.width }]}
            >
              {onEmptyPress != null && (
                <View
                  onResponderRelease={addAtPress}
                  onStartShouldSetResponder={takeTouch}
                  style={styles.emptyTime}
                />
              )}

              {days.map(function drawColumnLine(day, column) {
                return (
                  <View
                    key={day.getTime()}
                    pointerEvents="none"
                    style={[
                      styles.columnLine,
                      { start: toPercent(column / days.length) },
                    ]}
                  />
                )
              })}

              {drawnPieces}

              <NowLine days={days} now={now} />
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  )

  function openRow() {
    setIsRowOpen(true)
  }
}

interface DayNumberProps {
  day: Date
  now: Date | undefined
}

export function DayNumber({ day, now }: DayNumberProps) {
  const styles = useStyles(createStyles)
  const isToday = now != null && countDaysBetween(day, now) == 0

  return (
    <View aria-hidden style={[styles.number, isToday && styles.todayNumber]}>
      <Text
        allowFontScaling={false}
        style={[styles.numberWords, isToday && styles.todayWords]}
      >
        {day.getDate()}
      </Text>
    </View>
  )
}

interface NowLineProps {
  days: readonly Date[]
  now: Date | undefined
}

// Strong in the column of today, thin across the others.
function NowLine({ days, now }: NowLineProps) {
  const styles = useStyles(createStyles)

  if (now == null) {
    return null
  }

  const today = now
  const column = days.findIndex(function isToday(day) {
    return countDaysBetween(day, today) == 0
  })

  if (column == -1) {
    return null
  }

  const top = readMinuteOfDay(now) * MINUTE_HEIGHT
  const place = {
    start: toPercent(column / days.length),
    width: toPercent(1 / days.length),
  }

  return (
    <View aria-hidden pointerEvents="none" style={[styles.now, { top }]}>
      <View style={styles.thinNowLine} />
      <View style={[styles.nowLine, place]}>
        <View style={styles.nowDot} />
      </View>
    </View>
  )
}

// The keys and a finger keep an event inside the days that are shown.
function keepInShownDays(
  dayCount: number,
  event: CalendarEvent,
  days: readonly Date[],
): number {
  const firstDay = days[0]

  if (firstDay == null) {
    return dayCount
  }

  const column = countDaysBetween(firstDay, event.from)
  const earliest = Math.min(0, -column)
  const latest = Math.max(0, days.length - 1 - column)

  return keepBetween(dayCount, earliest, latest)
}

// A long translation of "All day" goes over two lines and takes no more room.
function readGutterWidth(labels: readonly string[]) {
  const longestLabel = 8
  const lengths = labels.map(function readLength(label) {
    return Math.min(longestLabel, label.length)
  })

  return Math.max(...lengths) * 6.2 + 16
}

function toPercent(share: number): DimensionValue {
  return `${share * 100}%`
}

function takeTouch() {
  return true
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      flex: 1,
      minHeight: 0,
    },
    top: {
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    heads: {
      flexDirection: 'row',
    },
    head: {
      flex: 1,
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      paddingVertical: 6,
    },
    smallHead: {
      flex: 1,
      paddingVertical: 6,
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    weekday: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
    },
    number: {
      minWidth: 26,
      height: 26,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
      borderRadius: 13,
    },
    todayNumber: {
      backgroundColor: design.primary,
    },
    numberWords: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.2,
    },
    todayWords: {
      color: design.primaryForeground,
    },
    allDay: {
      flexDirection: 'row',
    },
    allDayName: {
      paddingTop: 7,
    },
    allDayBars: {
      flex: 1,
    },
    window: {
      flex: 1,
      minHeight: 0,
    },
    scroll: {
      flex: 1,
    },
    grid: {
      height: GRID_HEIGHT,
    },
    hour: {
      position: 'absolute',
      start: 0,
      end: 0,
      flexDirection: 'row',
      alignItems: 'center',
      height: LABEL_HEIGHT,
      marginTop: FIRST_LINE_TOP - LABEL_HEIGHT / 2,
    },
    hourLabel: {
      paddingEnd: 9,
      color: design.mutedForeground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      lineHeight: LABEL_HEIGHT,
      textAlign: 'right',
    },
    hourLine: {
      flex: 1,
      height: 1,
      backgroundColor: design.border,
    },
    mark: {
      alignSelf: 'flex-end',
      marginEnd: 3,
      paddingHorizontal: 4,
      borderRadius: LABEL_HEIGHT / 2,
      overflow: 'hidden',
      backgroundColor: design.primary,
      color: design.primaryForeground,
      fontSize: 10,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: LABEL_HEIGHT,
    },
    heldMark: {
      backgroundColor: design.background,
      color: design.foreground,
    },
    columns: {
      position: 'absolute',
      top: FIRST_LINE_TOP + 1,
      bottom: FIRST_LINE_TOP - 1,
      end: 0,
    },
    emptyTime: {
      ...StyleSheet.absoluteFill,
      cursor: 'pointer',
    },
    columnLine: {
      position: 'absolute',
      top: -FIRST_LINE_TOP - 1,
      bottom: -FIRST_LINE_TOP,
      width: 1,
      marginStart: -2,
      backgroundColor: design.border,
    },
    now: {
      position: 'absolute',
      start: 0,
      end: 0,
      height: 2,
      marginTop: -1,
      zIndex: 2,
    },
    thinNowLine: {
      height: 1,
      marginTop: 0.5,
      opacity: 0.3,
      backgroundColor: design.primary,
    },
    nowLine: {
      position: 'absolute',
      top: 0,
      height: 2,
      backgroundColor: design.primary,
    },
    nowDot: {
      position: 'absolute',
      start: -5,
      top: -3,
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
