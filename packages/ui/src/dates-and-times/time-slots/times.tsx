import { useState } from 'react'
import { type KeyDownEvent, type LayoutChangeEvent, View } from 'react-native'
import { Skeleton } from '../feedback/skeleton'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Text } from '../words-and-labels/text'
import { CalendarCell } from './calendar-cell'
import { type TimeFormat, writeTime } from './time-picker-words'
import { useTimeSlotsLooks } from './time-slots-looks'
import {
  DAY_PARTS,
  type DayPart,
  findSlotByKey,
  hasFewLeft,
  isPlacedFree,
  type PlacedSlot,
  splitIntoRows,
} from './time-slots-rules'
import type { TimeSlotsWords } from './time-slots-words'

interface TimeSlotsTimesProps {
  slotsOfDay: readonly PlacedSlot[]
  chosenTime: number | null
  format: TimeFormat
  words: TimeSlotsWords
  onTimePress: (placed: PlacedSlot) => void
}

const NARROWEST_TIME = 78
const MOST_COLUMNS = 6
const FIRST_COLUMN_COUNT = 3
const WAITING_TIMES = ['1', '2', '3', '4', '5', '6']

// The times of one day under Morning, Afternoon and Evening.
export function TimeSlotsTimes({
  slotsOfDay,
  chosenTime,
  format,
  words,
  onTimePress,
}: TimeSlotsTimesProps) {
  const styles = useTimeSlotsLooks()
  const isRightToLeft = useRightToLeft()
  const [columnCount, setColumnCount] = useState(FIRST_COLUMN_COUNT)
  const [focusedSlot, setFocusedSlot] = useState<PlacedSlot | null>(null)
  const [isFocusWanted, setIsFocusWanted] = useState(false)

  const parts = DAY_PARTS.map(function readPart(part) {
    const slotsOfPart = slotsOfDay.filter(function isInPart(placed) {
      return placed.part == part
    })

    return { part, rows: splitIntoRows(slotsOfPart, columnCount) }
  }).filter(function hasTimes({ rows }) {
    return rows.length > 0
  })

  const rows = parts.flatMap(function readRows(part) {
    return part.rows
  })
  const freeSlots = slotsOfDay.filter(isPlacedFree)

  // The Tab key stops once: at the focus, the chosen time or the first one.
  const tabStop =
    freeSlots.find(function hasFocus(placed) {
      return placed == focusedSlot
    }) ??
    freeSlots.find(isPlacedChosen) ??
    freeSlots[0]

  function isPlacedChosen(placed: PlacedSlot) {
    return placed.slot.start.getTime() == chosenTime
  }

  function measureRoom(event: LayoutChangeEvent) {
    const { width } = event.nativeEvent.layout
    const nextCount = Math.floor(width / NARROWEST_TIME)

    setColumnCount(Math.min(Math.max(nextCount, 1), MOST_COLUMNS))
  }

  function moveWithKeys(event: KeyDownEvent, from: PlacedSlot) {
    const { key } = event.nativeEvent
    const nextSlot = findSlotByKey({ rows, from, key, isRightToLeft })

    if (key.startsWith('Arrow')) {
      event.preventDefault()
    }

    if (nextSlot != null) {
      setFocusedSlot(nextSlot)
      setIsFocusWanted(true)
    }
  }

  function showTime(placed: PlacedSlot) {
    const { slot, isFree } = placed
    const isChosen = isPlacedChosen(placed) && isFree
    const time = writeTime(placed.minutes, format)
    let left = ''
    let label = time

    if (isFree && hasFewLeft(slot)) {
      left = words.left.replace('{count}', String(slot.left))
      label = `${time}, ${left}`
    }

    if (isFree == false) {
      label = words.taken.replace('{time}', time)
    }

    return (
      <View
        key={slot.start.getTime()}
        style={[styles.timePlace, { width: `${100 / columnCount}%` }]}
      >
        <CalendarCell
          isChosen={isChosen}
          isDisabled={isFree == false}
          keyboard={{
            isTabStop: placed == tabStop,
            shouldFocus: isFocusWanted && placed == focusedSlot,
            onArrowKey: function moveFromHere(event) {
              moveWithKeys(event, placed)
            },
            onFocusTaken: function forgetWish() {
              setIsFocusWanted(false)
            },
          }}
          label={label}
          onPress={function choose() {
            onTimePress(placed)
          }}
          style={[
            styles.time,
            isFree == false && styles.takenTime,
            isChosen && styles.chosenTime,
          ]}
        >
          <Text
            numberOfLines={1}
            style={[
              styles.clock,
              isFree == false && styles.takenClock,
              isChosen && styles.chosenClock,
            ]}
          >
            {time}
          </Text>
          {left != '' && (
            <Text
              numberOfLines={1}
              style={[styles.left, isChosen && styles.chosenLeft]}
            >
              {left}
            </Text>
          )}
        </CalendarCell>
      </View>
    )
  }

  return (
    <View onLayout={measureRoom} style={styles.parts}>
      {parts.map(function showPart({ part, rows: rowsOfPart }) {
        return (
          <View key={part} style={styles.part}>
            <PartHeading part={part} words={words} />
            <View style={styles.times}>{rowsOfPart.flat().map(showTime)}</View>
          </View>
        )
      })}
    </View>
  )
}

export function TimeSlotsWaiting({ words }: { words: TimeSlotsWords }) {
  const styles = useTimeSlotsLooks()

  return (
    <View
      accessibilityLabel={words.loading}
      aria-busy={true}
      accessible
      role="status"
      style={styles.parts}
    >
      <View style={styles.part}>
        <Skeleton entrance="none" style={styles.waitingHeading} />
        <View style={styles.times}>
          {WAITING_TIMES.map(function showWaitingTime(name) {
            return (
              <View key={name} style={[styles.timePlace, styles.waitingPlace]}>
                <Skeleton entrance="none" style={styles.waitingTime} />
              </View>
            )
          })}
        </View>
      </View>
    </View>
  )
}

// The same three marks as under a day, with the one of this part in ink. So
// nobody has to learn what the marks up there mean.
function PartHeading({
  part,
  words,
}: {
  part: DayPart
  words: TimeSlotsWords
}) {
  const styles = useTimeSlotsLooks()

  return (
    <View style={styles.heading}>
      <View style={styles.sign}>
        {DAY_PARTS.map(function showMark(otherPart) {
          return (
            <View
              key={otherPart}
              style={[
                styles.headingMark,
                otherPart == part && styles.ownHeadingMark,
              ]}
            />
          )
        })}
      </View>
      <Text accessibilityRole="header" style={styles.headingWords}>
        {words[part]}
      </Text>
    </View>
  )
}
