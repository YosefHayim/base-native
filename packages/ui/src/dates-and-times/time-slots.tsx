import { useMemo, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useLooks, useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useIsInBuiltPage } from '../hooks/use-is-in-built-page'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { type Clock, useTimeFormat } from './time-picker-words'
import { TimeSlotsDays } from './time-slots-days'
import {
  findNearestFree,
  isInComingWeek,
  isPlacedFree,
  keepOfferedSlots,
  listSlotDays,
  listSlotsOfDay,
  type PlacedSlot,
  placeSlots,
  readDayFromKey,
  type TimeSlot,
} from './time-slots-rules'
import { TimeSlotsTimes, TimeSlotsWaiting } from './time-slots-times'
import { englishTimeSlotsWords, type TimeSlotsWords } from './time-slots-words'
import { type SlotTimeZone, TimeSlotsZone } from './time-slots-zone'
import { readDayKey } from './week-strip-days'

export type { TimeSlot } from './time-slots-rules'
export type { SlotTimeZone } from './time-slots-zone'

interface TimeSlotsProps {
  slots: readonly TimeSlot[]
  // The start of the chosen time.
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (start: Date) => void
  defaultDay?: Date
  onDayChange?: (day: Date) => void
  minDate?: Date
  maxDate?: Date
  timeZones?: readonly SlotTimeZone[]
  timeZone?: string
  onTimeZoneChange?: (id: string) => void
  clock?: Clock
  busy?: boolean
  failed?: boolean
  onTryAgain?: () => void
  words?: SomeWords<TimeSlotsWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const noZones: readonly SlotTimeZone[] = []

export function TimeSlots({
  slots,
  value,
  defaultValue = null,
  onValueChange,
  defaultDay,
  onDayChange,
  minDate,
  maxDate,
  timeZones = noZones,
  timeZone,
  onTimeZoneChange,
  clock,
  busy = false,
  failed = false,
  onTryAgain,
  words: ownWords,
  style,
  entrance,
}: TimeSlotsProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('timeSlots', englishTimeSlotsWords, ownWords)
  const format = useTimeFormat(clock)
  const vibrate = useVibration()
  const isInBuiltPage = useIsInBuiltPage()

  const [storedStart, setStoredStart] = useState(defaultValue)
  const [storedZone, setStoredZone] = useState(timeZones[0]?.id)
  const [openedKey, setOpenedKey] = useState(function openFirstDay() {
    if (defaultDay == null) {
      return ''
    }

    return readDayKey(defaultDay)
  })

  const zoneId = timeZone ?? storedZone
  const shownZone = timeZones.find(function isShown(zone) {
    return zone.id == zoneId
  })

  let chosenStart = storedStart

  if (value !== undefined) {
    chosenStart = value
  }

  const allSlots = useMemo(
    function placeAllSlots() {
      return placeSlots(slots, zoneId)
    },
    [slots, zoneId],
  )
  const placedSlots = keepOfferedSlots({
    placedSlots: allSlots,
    minDate,
    maxDate,
  })

  const days = listSlotDays({ placedSlots, minDate, maxDate })
  const chosenTime = chosenStart?.getTime() ?? null
  const chosenSlot = placedSlots.find(function isChosen({ slot }) {
    return slot.start.getTime() == chosenTime
  })
  const shownKey = pickShownKey()
  const slotsOfDay = listSlotsOfDay(placedSlots, shownKey)
  const hasRoom = slotsOfDay.some(isPlacedFree)
  const exampleSlot = chosenSlot ?? slotsOfDay.find(isPlacedFree)

  // The website is built in another time zone than the one it is read in. So
  // without a zone, a built page can't know the times yet.
  const isWaiting = busy || (isInBuiltPage && zoneId == null)

  function pickShownKey() {
    if (openedKey != '') {
      return openedKey
    }

    if (chosenSlot != null) {
      return chosenSlot.dayKey
    }

    const firstFree = placedSlots.find(isPlacedFree)

    if (firstFree != null) {
      return firstFree.dayKey
    }

    if (days[0] != null) {
      return readDayKey(days[0])
    }

    return ''
  }

  function openDay(dayKey: string) {
    if (dayKey == shownKey) {
      return
    }

    vibrate('tick')
    setOpenedKey(dayKey)
    onDayChange?.(readDayFromKey(dayKey))
  }

  function chooseTime({ slot, dayKey }: PlacedSlot) {
    setStoredStart(slot.start)
    setOpenedKey(dayKey)

    if (slot.start.getTime() != chosenTime) {
      vibrate('tick')
      onValueChange?.(slot.start)
    }
  }

  // The day stays with the times on it, although another place may call it
  // Wednesday already.
  function chooseZone(id: string) {
    const [firstSlot] = slotsOfDay
    let keptSlot = firstSlot?.slot

    if (chosenSlot != null && chosenSlot.dayKey == shownKey) {
      keptSlot = chosenSlot.slot
    }

    if (keptSlot != null) {
      const [placedThere] = placeSlots([keptSlot], id)

      setOpenedKey(placedThere?.dayKey ?? '')
    }

    setStoredZone(id)
    onTimeZoneChange?.(id)
  }

  function showTimes() {
    if (failed) {
      return (
        <View accessibilityRole="alert" style={looks.message}>
          <Text style={looks.messageTitle}>{words.failed}</Text>
          {onTryAgain != null && (
            <Button
              entrance="none"
              label={words.tryAgain}
              onPress={onTryAgain}
              variant="outline"
            />
          )}
        </View>
      )
    }

    if (isWaiting) {
      return <TimeSlotsWaiting words={words} />
    }

    if (hasRoom == false) {
      return (
        <DayWithoutRoom
          hasTimes={slotsOfDay.length > 0}
          nearestFree={findNearestFree(placedSlots, shownKey)}
          shownKey={shownKey}
          words={words}
          onOpenDay={openDay}
        />
      )
    }

    return (
      <TimeSlotsTimes
        chosenTime={chosenTime}
        format={format}
        slotsOfDay={slotsOfDay}
        words={words}
        onTimePress={chooseTime}
      />
    )
  }

  function nameView() {
    if (failed) {
      return 'failed'
    }

    if (isWaiting) {
      return 'waiting'
    }

    return `${shownKey} ${zoneId}`
  }

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      {days.length > 0 && isInBuiltPage && zoneId == null && (
        <View style={looks.daysRoom} />
      )}

      {days.length > 0 && (isInBuiltPage == false || zoneId != null) && (
        <TimeSlotsDays
          chosenKey={chosenSlot?.dayKey ?? ''}
          days={days}
          isRoomKnown={isWaiting == false && failed == false}
          placedSlots={placedSlots}
          shownKey={shownKey}
          words={words}
          onDayPress={openDay}
        />
      )}

      <CrossFade name={nameView()}>{showTimes()}</CrossFade>

      {shownZone != null && (
        <TimeSlotsZone
          exampleSlot={exampleSlot?.slot ?? null}
          format={format}
          shownZone={shownZone}
          timeZones={timeZones}
          words={words}
          onChoose={chooseZone}
        />
      )}
    </Entrance>
  )
}

interface DayWithoutRoomProps {
  hasTimes: boolean
  nearestFree: PlacedSlot | null
  shownKey: string
  words: TimeSlotsWords
  onOpenDay: (dayKey: string) => void
}

// A full day never is a dead end: it leads to the next free time.
function DayWithoutRoom({
  hasTimes,
  nearestFree,
  shownKey,
  words,
  onOpenDay,
}: DayWithoutRoomProps) {
  const looks = useLooks(describeLooks)
  const locale = useLocale()
  let title = words.noTimes

  if (hasTimes) {
    title = words.fullDay
  }

  if (nearestFree == null) {
    return (
      <View style={looks.message}>
        <Text style={looks.messageTitle}>{title}</Text>
        <Text style={looks.messageLine}>{words.nothingFree}</Text>
        <Announcement words={title} />
      </View>
    )
  }

  let line = words.nextFree

  if (nearestFree.dayKey < shownKey) {
    line = words.earlierFree
  }

  let dayName = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

  if (isInComingWeek(nearestFree.dayKey, shownKey)) {
    dayName = new Intl.DateTimeFormat(locale, { weekday: 'long' })
  }

  const freeDay = dayName.format(readDayFromKey(nearestFree.dayKey))

  function openFreeDay() {
    if (nearestFree != null) {
      onOpenDay(nearestFree.dayKey)
    }
  }

  return (
    <View style={looks.message}>
      <Text style={looks.messageTitle}>{title}</Text>
      <Button
        entrance="none"
        label={line.replace('{day}', freeDay)}
        onPress={openFreeDay}
        style={looks.nextButton}
        variant="outline"
      />
      <Announcement words={title} />
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      gap: design.dialogGap,
    },
    daysRoom: {
      height: 128,
    },
    message: {
      minHeight: 132,
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.dialogGap,
    },
    messageTitle: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
      textAlign: 'center',
    },
    messageLine: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
      textAlign: 'center',
    },
    nextButton: {
      maxWidth: '100%',
      minHeight: 44,
    },
  })

  return looks
}

prepareLooks(describeLooks)
