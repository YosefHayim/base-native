import { useState } from 'react'
import {
  type DimensionValue,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Text } from '../words-and-labels/text'
import { type EventTools, useEventHandle } from './event-calendar-handle'
import { type EventBar, limitBars, placeBars } from './event-calendar-places'
import {
  type CalendarEvent,
  countDaysBetween,
  type EventMove,
  isDayLong,
  moveEvent,
  readLastDay,
} from './event-calendar-times'
import {
  type Carry,
  type CarryHandle,
  type CarryTouches,
  useCarry,
} from './event-carry'

interface EventBarsProps {
  events: readonly CalendarEvent[]
  // The weeks of a month, or one row with the shown days.
  rows: readonly (readonly Date[])[]
  rowHeight: number
  laneTop: number
  laneLimit: number
  tools: EventTools
  onMorePress: (day: Date) => void
}

interface BarProps {
  bar: EventBar
  top: number
  columnCount: number
  hasTime: boolean
  weekDays: number
  carry: Carry | null
  tools: EventTools
  describeTouches: (handle: CarryHandle) => CarryTouches
  onWebClick: (id: string) => void
  onCancel: () => void
}

export const LANE_HEIGHT = 24

const LEAST_WIDTH_WITH_TIME = 132

const RESIZE_CURSOR: object = Platform.select({
  web: { cursor: 'ew-resize' },
  default: {},
})

// Events as bars over whole days: the all-day row, and every week of a month.
export function EventBars({
  events,
  rows,
  rowHeight,
  laneTop,
  laneLimit,
  tools,
  onMorePress,
}: EventBarsProps) {
  const styles = useStyles(createStyles)
  const [width, setWidth] = useState(0)
  const columnCount = rows[0]?.length ?? 1
  const columnWidth = width / columnCount
  let weekDays = 0

  if (rows.length > 1) {
    weekDays = columnCount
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
    onDrop: dropBar,
    onPress: tools.onPress,
    onLiftedChange: tools.onLiftedChange,
  })

  function readMove({ grip, moveX, moveY }: Carry): EventMove {
    if (columnWidth == 0) {
      return { grip, dayCount: 0, minutes: 0 }
    }

    let columns = Math.round(moveX / columnWidth)

    if (tools.isRightToLeft) {
      columns = -columns
    }

    const weeks = Math.round(moveY / rowHeight)

    return { grip, dayCount: columns + weeks * weekDays, minutes: 0 }
  }

  function dropBar(lastCarry: Carry) {
    tools.onMove(lastCarry.id, readMove(lastCarry))
  }

  function readLiveEvent(event: CalendarEvent) {
    if (carry == null || carry.id != event.id) {
      return event
    }

    return moveEvent(event, readMove(carry), tools.step)
  }

  const heldEvent = events.find(function isHeld(event) {
    return carry?.id == event.id && carry.grip == 'all'
  })

  // Pulling the end shows the new length at once. A whole bar follows the
  // finger, and the days it would land on light up.
  function readShownEvent(event: CalendarEvent) {
    if (carry?.grip == 'end') {
      return readLiveEvent(event)
    }

    return event
  }

  const shownEvents = events.map(readShownEvent)

  function isCarried(bar: EventBar) {
    return bar.event.id == carry?.id
  }

  function rememberWidth({ nativeEvent }: LayoutChangeEvent) {
    setWidth(nativeEvent.layout.width)
  }

  return (
    <View
      onLayout={rememberWidth}
      pointerEvents="box-none"
      ref={areaRef}
      style={[styles.area, { height: rows.length * rowHeight }]}
      {...areaTouches}
    >
      {rows.map(function drawRow(days, row) {
        const rowTop = row * rowHeight
        const firstDay = days[0]
        const { bars, hiddenCounts } = limitBars(
          placeBars(shownEvents, days),
          columnCount,
          laneLimit,
        )

        return (
          <View
            key={firstDay?.getTime()}
            pointerEvents="box-none"
            style={[
              styles.row,
              { top: rowTop, height: rowHeight },
              bars.some(isCarried) && styles.carriedRow,
            ]}
          >
            {heldEvent != null && (
              <LandingPlace days={days} event={readLiveEvent(heldEvent)} />
            )}

            {bars.map(function drawBar(bar) {
              return (
                <Bar
                  bar={bar}
                  carry={pickCarry(carry, bar.event.id)}
                  columnCount={columnCount}
                  describeTouches={describeTouches}
                  hasTime={columnWidth >= LEAST_WIDTH_WITH_TIME}
                  key={bar.event.id}
                  onCancel={letGo}
                  onWebClick={handleWebClick}
                  tools={tools}
                  top={laneTop + bar.lane * LANE_HEIGHT}
                  weekDays={weekDays}
                />
              )
            })}

            {hiddenCounts.map(function drawMore(count, column) {
              const day = days[column]

              if (count == 0 || day == null) {
                return null
              }

              function showDay() {
                if (day != null) {
                  onMorePress(day)
                }
              }

              const place = {
                top: laneTop + (laneLimit - 1) * LANE_HEIGHT,
                start: toPercent(column / columnCount),
                width: toPercent(1 / columnCount),
              }

              return (
                <Pressable
                  accessibilityLabel={`${tools.words.more(count)}, ${tools.writer.longDay(day)}`}
                  accessibilityRole="button"
                  hitSlop={{ top: 8, bottom: 12 }}
                  key={day.getTime()}
                  onPress={showDay}
                  style={[styles.more, place]}
                >
                  <Text numberOfLines={1} style={styles.moreWords}>
                    {tools.words.more(count)}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        )
      })}
    </View>
  )
}

function pickCarry(carry: Carry | null, id: string) {
  if (carry?.id == id) {
    return carry
  }

  return null
}

function LandingPlace({
  event,
  days,
}: {
  event: CalendarEvent
  days: readonly Date[]
}) {
  const styles = useStyles(createStyles)
  const firstDay = days[0]

  if (firstDay == null) {
    return null
  }

  const start = countDaysBetween(firstDay, event.from)
  let end = start

  if (isDayLong(event)) {
    end = countDaysBetween(firstDay, readLastDay(event))
  }

  const firstColumn = Math.max(start, 0)
  const lastColumn = Math.min(end, days.length - 1)

  if (firstColumn > lastColumn) {
    return null
  }

  const place = {
    start: toPercent(firstColumn / days.length),
    width: toPercent((lastColumn - firstColumn + 1) / days.length),
  }

  return <View pointerEvents="none" style={[styles.landing, place]} />
}

function Bar({
  bar,
  top,
  columnCount,
  hasTime,
  weekDays,
  carry,
  tools,
  describeTouches,
  onWebClick,
  onCancel,
}: BarProps) {
  const styles = useStyles(createStyles)
  const { event, firstColumn, lastColumn } = bar
  const { writer, now, isChangeable } = tools
  const isWhole = isDayLong(event)
  const isHeld = carry?.grip == 'all'

  const { handleRef, handleParts } = useEventHandle({
    event,
    tools,
    touches: describeTouches({ id: event.id, grip: 'all' }),
    downMove: { dayCount: weekDays, minutes: 0 },
    onWebClick,
    onCancel,
  })

  const isPast = now != null && event.to < now && isWhole == false
  const isPrimary = isWhole && event.variant == 'primary'
  const calendarColor = event.calendar?.color
  const lineColor = calendarColor != null && { backgroundColor: calendarColor }
  const isTinted = isWhole && event.variant == null && calendarColor != null
  const place = {
    top,
    start: toPercent(firstColumn / columnCount),
    width: toPercent((lastColumn - firstColumn + 1) / columnCount),
  }

  return (
    <View style={[styles.place, place, isHeld && readHeldPlace(carry)]}>
      <View
        ref={handleRef}
        style={[
          styles.bar,
          isWhole && styles.wholeBar,
          isTinted && styles.tintedBar,
          isPrimary && styles.primaryBar,
          isWhole && event.variant == 'outline' && styles.outlineBar,
          bar.startsBefore && styles.openStart,
          bar.endsAfter && styles.openEnd,
          (isChangeable || tools.isPressable) && styles.touchable,
          isHeld && styles.heldBar,
        ]}
        {...handleParts}
      >
        {isTinted && <View style={[styles.tint, lineColor]} />}
        {isPrimary == false && bar.startsBefore == false && (
          <View
            style={[styles.line, isWhole == false && styles.mark, lineColor]}
          />
        )}
        <Text
          aria-hidden
          maxFontSizeMultiplier={1.1}
          numberOfLines={1}
          style={[
            styles.title,
            isPrimary && styles.primaryTitle,
            isPast && styles.pastTitle,
          ]}
        >
          {event.title}
        </Text>
        {hasTime && isWhole == false && (
          <Text aria-hidden numberOfLines={1} style={styles.time}>
            {writer.time(event.from)}
          </Text>
        )}
      </View>

      {isChangeable && isWhole && (bar.endsAfter == false || carry != null) && (
        <View
          aria-hidden
          style={[styles.grip, RESIZE_CURSOR]}
          {...describeTouches({ id: event.id, grip: 'end' })}
        />
      )}
    </View>
  )
}

function readHeldPlace({ moveX, moveY }: Carry) {
  return {
    zIndex: 4,
    transform: [{ translateX: moveX }, { translateY: moveY }],
  }
}

function toPercent(share: number): DimensionValue {
  return `${share * 100}%`
}

function createStyles(design: Design) {
  const radius = Math.min(design.radiusMedium, 6)

  const styles = StyleSheet.create({
    area: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
    },
    row: {
      position: 'absolute',
      start: 0,
      end: 0,
    },
    // Above the weeks that come after it.
    carriedRow: {
      zIndex: 2,
    },
    place: {
      position: 'absolute',
      height: LANE_HEIGHT,
      paddingBottom: 3,
      paddingHorizontal: 2,
    },
    bar: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      overflow: 'hidden',
      paddingHorizontal: 4,
      borderRadius: radius,
      borderCurve: 'continuous',
    },
    wholeBar: {
      backgroundColor: design.secondary,
    },
    tintedBar: {
      backgroundColor: design.background,
    },
    primaryBar: {
      paddingHorizontal: 7,
      backgroundColor: design.primary,
    },
    outlineBar: {
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: design.ring,
      backgroundColor: design.background,
    },
    openStart: {
      marginStart: -2,
      borderTopStartRadius: 0,
      borderBottomStartRadius: 0,
    },
    openEnd: {
      marginEnd: -2,
      borderTopEndRadius: 0,
      borderBottomEndRadius: 0,
    },
    touchable: {
      cursor: 'pointer',
      userSelect: 'none',
    },
    heldBar: {
      backgroundColor: design.background,
      boxShadow: `0 0 0 1px ${design.border}, ${design.panelShadow}`,
    },
    tint: {
      ...StyleSheet.absoluteFill,
      opacity: 0.18,
    },
    line: {
      width: 3,
      height: 13,
      borderRadius: 1.5,
      backgroundColor: design.primary,
    },
    mark: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    title: {
      flex: 1,
      minWidth: 0,
      color: design.foreground,
      fontSize: 12,
      fontWeight: '500',
      letterSpacing: -0.1,
      lineHeight: 16,
    },
    primaryTitle: {
      color: design.primaryForeground,
    },
    pastTitle: {
      color: design.mutedForeground,
    },
    time: {
      color: design.mutedForeground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    grip: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      end: 0,
      width: 14,
      userSelect: 'none',
    },
    more: {
      position: 'absolute',
      height: LANE_HEIGHT - 3,
      justifyContent: 'center',
      paddingHorizontal: 6,
    },
    moreWords: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
      lineHeight: 16,
    },
    landing: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      opacity: 0.06,
      backgroundColor: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)
