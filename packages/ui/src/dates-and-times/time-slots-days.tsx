import { useEffect, useEffectEvent, useId, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { Direction } from '../design/direction'
import { drawInsideRing } from '../design/inside-ring'
import { useLocale } from '../design/locale'
import { FirstFrameRules } from '../device/first-frame-rules'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { ChevronLeftIcon } from '../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { MovingMarker } from '../motion/moving-marker'
import { readRestingGoal } from '../motion/moving-marker-shape'
import { Text } from '../words-and-labels/text'
import { CalendarCell } from './calendar-cell'
import {
  DAY_GAP,
  type DayRoom,
  listSlotsOfDay,
  type PlacedSlot,
  readDayRooms,
  readDayStep,
  writeDayStepRules,
} from './time-slots-rules'
import type { TimeSlotsWords } from './time-slots-words'
import { readDayKey } from './week-strip-days'

interface TimeSlotsDaysProps {
  days: readonly Date[]
  placedSlots: readonly PlacedSlot[]
  shownKey: string
  // The day of the chosen time, also while another day is open.
  chosenKey: string
  // While the times load, no day is called full yet.
  isRoomKnown: boolean
  words: TimeSlotsWords
  onDayPress: (dayKey: string) => void
}

const MARK_ROOM = 2

// The days in a row that scrolls sideways. Three marks under a day say where
// it still has room: in the morning, the afternoon and the evening.
export function TimeSlotsDays({
  days,
  placedSlots,
  shownKey,
  chosenKey,
  isRoomKnown,
  words,
  onDayPress,
}: TimeSlotsDaysProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const locale = useLocale()
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const scroller = useRef<ScrollViewInstance>(null)
  const hasScrolled = useRef(false)
  const [rowWidth, setRowWidth] = useState(0)
  const [offset, setOffset] = useState(0)
  const [focusedKey, setFocusedKey] = useState('')
  const [dayHeight, setDayHeight] = useState(0)

  const rowName = `days-${useId().replaceAll(':', '')}`
  const ids = {
    frameId: `${rowName}-frame`,
    rowId: rowName,
    arrowsId: `${rowName}-arrows`,
  }
  // A page that was built ahead of time doesn't know its width yet.
  const needsRules = rowWidth == 0 && Platform.OS == 'web'

  const dayStep = readDayStep(rowWidth, days.length)
  const dayWidth = dayStep - DAY_GAP
  const contentWidth = days.length * dayStep - DAY_GAP
  let lastOffset = 0

  if (rowWidth > 0) {
    lastOffset = Math.max(contentWidth - rowWidth, 0)
  }

  const shownPlace = days.findIndex(function isShown(day) {
    return readDayKey(day) == shownKey
  })

  // The marker counts from the left, also where the first day is at the right.
  const isMarkerShown = rowWidth > 0 && dayHeight > 0 && shownPlace >= 0
  let markerLeft = shownPlace * dayStep

  if (isRightToLeft) {
    markerLeft = contentWidth - dayWidth - markerLeft
  }

  // Counted from the first day. A row from the right starts at its other end.
  function scrollToOffset(nextOffset: number, isAnimated: boolean) {
    const keptOffset = Math.min(Math.max(nextOffset, 0), lastOffset)
    let place = keptOffset

    if (isRightToLeft) {
      place = lastOffset - keptOffset
    }

    scroller.current?.scrollTo({
      x: place,
      animated: isAnimated && isMotionReduced == false,
    })
  }

  const showInMiddle = useEffectEvent(function showInMiddle(place: number) {
    const middleOffset = place * dayStep - (rowWidth - dayWidth) / 2

    scrollToOffset(middleOffset, hasScrolled.current)
    hasScrolled.current = true
  })

  // Another day moves the row, and so does another width. Then the end of the
  // row is somewhere else.
  useEffect(
    function bringShownDayIntoView() {
      if (lastOffset > 0 && shownPlace >= 0) {
        showInMiddle(shownPlace)
      }
    },
    [shownPlace, lastOffset],
  )

  function measureRow(event: LayoutChangeEvent) {
    setRowWidth(event.nativeEvent.layout.width)
  }

  function measureDays(event: LayoutChangeEvent) {
    setDayHeight(event.nativeEvent.layout.height)
  }

  function followScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const place = event.nativeEvent.contentOffset.x

    if (isRightToLeft) {
      setOffset(lastOffset - place)
      return
    }

    setOffset(place)
  }

  function showDays(step: 1 | -1) {
    const dayCount = Math.max(Math.floor(rowWidth / dayStep), 1)
    const nextPlace = Math.round(offset / dayStep) + step * dayCount

    scrollToOffset(nextPlace * dayStep, true)
  }

  function moveWithKeys(event: KeyDownEvent, place: number) {
    let stepToTheRight = 1

    if (isRightToLeft) {
      stepToTheRight = -1
    }

    const placesByKey = new Map([
      ['ArrowRight', place + stepToTheRight],
      ['ArrowLeft', place - stepToTheRight],
      ['Home', 0],
      ['End', days.length - 1],
    ])
    const nextPlace = placesByKey.get(event.nativeEvent.key)

    if (nextPlace == null) {
      return
    }

    event.preventDefault()

    const nextDay = days[nextPlace]

    if (nextDay != null) {
      setFocusedKey(readDayKey(nextDay))
      onDayPress(readDayKey(nextDay))
    }
  }

  // The month of the first day that is more than half in view.
  const firstPlace = Math.round(offset / dayStep)
  const captionDay = days[Math.min(firstPlace, days.length - 1)]
  const monthName = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  })
  const weekdayName = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const dayNumber = new Intl.DateTimeFormat(locale, { day: 'numeric' })
  const spokenName = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  function showDay(day: Date, place: number) {
    const dayKey = readDayKey(day)
    const isShown = dayKey == shownKey
    const rooms = readDayRooms(listSlotsOfDay(placedSlots, dayKey))
    const hasRoom = rooms.some(isRoomFree)
    const isQuiet = isRoomKnown && hasRoom == false

    return (
      <View key={dayKey} style={{ width: dayWidth }}>
        <CalendarCell
          isChosen={isShown}
          isDisabled={false}
          keyboard={{
            isTabStop: isShown || (shownPlace < 0 && place == 0),
            shouldFocus: focusedKey == dayKey,
            onArrowKey: function moveFromHere(event) {
              moveWithKeys(event, place)
            },
            onFocusTaken: function forgetFocus() {
              setFocusedKey('')
            },
          }}
          label={writeSpokenDay({
            day: spokenName.format(day),
            rooms,
            isRoomKnown,
            words,
          })}
          onPress={function openThisDay() {
            onDayPress(dayKey)
          }}
          style={[
            styles.cell,
            isShown && isMarkerShown == false && styles.shownCell,
            dayKey == chosenKey && isShown == false && styles.chosenCell,
          ]}
        >
          <Text numberOfLines={1} style={styles.weekday}>
            {weekdayName.format(day)}
          </Text>
          <Text style={[styles.number, isQuiet && styles.quietNumber]}>
            {dayNumber.format(day)}
          </Text>
          <DayRoomMarks rooms={rooms} />
        </CalendarCell>
      </View>
    )
  }

  let backColor = design.foreground
  let onColor = design.foreground
  const canGoBack = offset > MARK_ROOM
  const canGoOn = needsRules || offset < lastOffset - MARK_ROOM

  if (canGoBack == false) {
    backColor = design.mutedForeground
  }

  if (canGoOn == false) {
    onColor = design.mutedForeground
  }

  return (
    <View id={ids.frameId} style={styles.frame}>
      {needsRules && (
        <FirstFrameRules rules={writeDayStepRules(ids, days.length)} />
      )}

      <View style={styles.header}>
        <Text accessibilityRole="header" numberOfLines={1} style={styles.month}>
          {captionDay != null && monthName.format(captionDay)}
        </Text>

        {(needsRules || lastOffset > 0) && (
          <View id={ids.arrowsId} style={styles.arrows}>
            <Pressable
              accessibilityLabel={words.previousDays}
              accessibilityRole="button"
              aria-disabled={canGoBack == false}
              disabled={canGoBack == false}
              onPress={function goBack() {
                showDays(-1)
              }}
              style={[styles.arrow, canGoBack == false && styles.restingArrow]}
            >
              <SideMark color={backColor} isLeft={isRightToLeft == false} />
            </Pressable>
            <Pressable
              accessibilityLabel={words.nextDays}
              accessibilityRole="button"
              aria-disabled={canGoOn == false}
              disabled={canGoOn == false}
              onPress={function goOn() {
                showDays(1)
              }}
              style={[styles.arrow, canGoOn == false && styles.restingArrow]}
            >
              <SideMark color={onColor} isLeft={isRightToLeft} />
            </Pressable>
          </View>
        )}
      </View>

      {/* Scrolls from the left everywhere, so a place means the same on every
          phone. Only the days in it run from the right. */}
      <ScrollView
        dir="ltr"
        horizontal
        keyboardShouldPersistTaps="handled"
        onLayout={measureRow}
        onScroll={followScroll}
        ref={scroller}
        scrollEventThrottle={32}
        showsHorizontalScrollIndicator={false}
        style={[styles.scroller, pickPhoneDirection('ltr')]}
      >
        <View
          accessibilityLabel={words.days}
          dir={pickDirection(isRightToLeft)}
          id={ids.rowId}
          key={pickDirection(isRightToLeft)}
          onLayout={measureDays}
          role="group"
          style={[
            styles.row,
            { width: contentWidth },
            pickPhoneDirection(pickDirection(isRightToLeft)),
          ]}
        >
          {isMarkerShown && (
            <MovingMarker
              goal={readRestingGoal(
                { left: markerLeft, width: dayWidth },
                false,
              )}
              radius={design.radiusLarge}
              raised={false}
              style={styles.marker}
              thickness={dayHeight}
            />
          )}
          {days.map(showDay)}
        </View>
      </ScrollView>
    </View>
  )
}

// Three short lines for the morning, the afternoon and the evening. Ink means
// there is room, a pale line means it is taken, and no line means no times.
export function DayRoomMarks({ rooms }: { rooms: readonly DayRoom[] }) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.marks}>
      {rooms.map(function showMark({ part, room }) {
        return (
          <View
            key={part}
            style={[
              styles.mark,
              room == 'free' && styles.freeMark,
              room == 'full' && styles.fullMark,
            ]}
          />
        )
      })}
    </View>
  )
}

function SideMark({ color, isLeft }: { color: string; isLeft: boolean }) {
  if (isLeft) {
    return <ChevronLeftIcon color={color} width={16} />
  }

  return <ChevronRightIcon color={color} width={16} />
}

function isRoomFree({ room }: DayRoom): boolean {
  return room == 'free'
}

interface SpokenDay {
  day: string
  rooms: readonly DayRoom[]
  isRoomKnown: boolean
  words: TimeSlotsWords
}

function writeSpokenDay({ day, rooms, isRoomKnown, words }: SpokenDay): string {
  if (isRoomKnown == false) {
    return day
  }

  const freeParts = rooms.filter(isRoomFree).map(function namePart({ part }) {
    return words[part]
  })

  if (freeParts.length == 0) {
    return words.nothingFreeThen.replace('{day}', day)
  }

  return words.freeIn
    .replace('{day}', day)
    .replace('{parts}', freeParts.join(', '))
}

function pickDirection(isRightToLeft: boolean): Direction {
  if (isRightToLeft) {
    return 'rtl'
  }

  return 'ltr'
}

// The web reads the direction from the element, a phone from the style.
function pickPhoneDirection(direction: Direction) {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      gap: design.captionGap,
    },
    header: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    month: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    arrows: {
      flexDirection: 'row',
      // The marks stand at the edge, and their touch room goes past it.
      marginEnd: -12,
    },
    arrow: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    restingArrow: {
      opacity: design.disabledOpacity,
    },
    scroller: {
      flexGrow: 0,
    },
    row: {
      flexDirection: 'row',
      gap: DAY_GAP,
    },
    marker: {
      backgroundColor: design.secondary,
    },
    cell: {
      alignItems: 'center',
      gap: 3,
      paddingTop: 9,
      paddingBottom: 10,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      ...drawInsideRing(design.radiusLarge, 3),
    },
    shownCell: {
      backgroundColor: design.secondary,
    },
    chosenCell: {
      borderColor: design.ring,
    },
    weekday: {
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 16,
    },
    number: {
      color: design.foreground,
      fontSize: 17,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 22,
    },
    quietNumber: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    marks: {
      flexDirection: 'row',
      gap: 2,
      paddingTop: 3,
    },
    mark: {
      width: 7,
      height: 3,
      borderRadius: 1.5,
    },
    freeMark: {
      backgroundColor: design.primaryInk,
    },
    fullMark: {
      backgroundColor: design.switchTrack,
      opacity: 0.6,
    },
  })

  return styles
}

prepareStyles(createStyles)
