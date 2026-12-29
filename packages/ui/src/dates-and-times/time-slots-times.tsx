import { useState } from 'react'
import {
  type KeyDownEvent,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Skeleton } from '../feedback/skeleton'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Text } from '../words-and-labels/text'
import { CalendarCell } from './calendar-cell'
import { type TimeFormat, writeTime } from './time-picker-words'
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
  const looks = useLooks(describeLooks)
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
        style={[looks.place, { width: `${100 / columnCount}%` }]}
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
            looks.time,
            isFree == false && looks.takenTime,
            isChosen && looks.chosenTime,
          ]}
        >
          <Text
            numberOfLines={1}
            style={[
              looks.clock,
              isFree == false && looks.takenClock,
              isChosen && looks.chosenClock,
            ]}
          >
            {time}
          </Text>
          {left != '' && (
            <Text
              numberOfLines={1}
              style={[looks.left, isChosen && looks.chosenLeft]}
            >
              {left}
            </Text>
          )}
        </CalendarCell>
      </View>
    )
  }

  return (
    <View onLayout={measureRoom} style={looks.parts}>
      {parts.map(function showPart({ part, rows: rowsOfPart }) {
        return (
          <View key={part} style={looks.part}>
            <PartHeading part={part} words={words} />
            <View style={looks.times}>{rowsOfPart.flat().map(showTime)}</View>
          </View>
        )
      })}
    </View>
  )
}

export function TimeSlotsWaiting({ words }: { words: TimeSlotsWords }) {
  const looks = useLooks(describeLooks)

  return (
    <View
      accessibilityLabel={words.loading}
      accessibilityState={{ busy: true }}
      accessible
      role="status"
      style={looks.parts}
    >
      <View style={looks.part}>
        <Skeleton entrance="none" style={looks.waitingHeading} />
        <View style={looks.times}>
          {WAITING_TIMES.map(function showWaitingTime(name) {
            return (
              <View key={name} style={[looks.place, looks.waitingPlace]}>
                <Skeleton entrance="none" style={looks.waitingTime} />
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
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.heading}>
      <View style={looks.sign}>
        {DAY_PARTS.map(function showMark(otherPart) {
          return (
            <View
              key={otherPart}
              style={[looks.mark, otherPart == part && looks.ownMark]}
            />
          )
        })}
      </View>
      <Text accessibilityRole="header" style={looks.headingWords}>
        {words[part]}
      </Text>
    </View>
  )
}

const HALF_GAP = 4

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    parts: {
      gap: design.dialogGap,
    },
    part: {
      gap: design.actionGap,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    headingWords: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    sign: {
      flexDirection: 'row',
      gap: 2,
    },
    mark: {
      width: 7,
      height: 3,
      borderRadius: 1.5,
      backgroundColor: design.switchTrack,
      opacity: 0.6,
    },
    ownMark: {
      backgroundColor: design.primaryInk,
      opacity: 1,
    },
    times: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      margin: -HALF_GAP,
    },
    place: {
      padding: HALF_GAP,
    },
    time: {
      height: Math.max(design.controlHeight, 44),
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    takenTime: {
      borderColor: design.transparent,
      backgroundColor: design.accent,
      opacity: 0.6,
    },
    chosenTime: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    clock: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    takenClock: {
      color: design.mutedForeground,
      fontWeight: '400',
      textDecorationLine: 'line-through',
    },
    chosenClock: {
      color: design.primaryForeground,
    },
    left: {
      color: design.mutedForeground,
      fontSize: 11,
      lineHeight: 13,
    },
    chosenLeft: {
      color: design.primaryForeground,
      opacity: 0.8,
    },
    waitingHeading: {
      width: 72,
      height: 14,
      marginVertical: 2,
    },
    waitingPlace: {
      width: '33.333%',
    },
    waitingTime: {
      height: Math.max(design.controlHeight, 44),
    },
  })

  return looks
}

prepareLooks(describeLooks)
