import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { type PillDose, PillPack } from 'base-native/pill-pack'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/pill-pack.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const PACK_DAYS = 14
const FIRST_DATE = 4
const THURSDAY = 10
const AMBER_OIL = '#e8961e'

const daysBeforeThursday = ['4', '5', '6', '7', '8', '10', '11', '12', '13']

export function PillPackShowcase() {
  const [today, setToday] = useState(THURSDAY)
  const [takenIds, setTakenIds] = useState(daysBeforeThursday)

  const doses = listDoses(today)
  const pillsLeft = PACK_DAYS - takenIds.length
  const isTodayTaken = takenIds.includes(String(FIRST_DATE + today))
  let firstDayWithout = today + pillsLeft

  if (isTodayTaken) {
    firstDayWithout = today + 1 + pillsLeft
  }

  function showNextDay() {
    setToday(today + 1)
  }

  function startAgain() {
    setToday(THURSDAY)
    setTakenIds(daysBeforeThursday)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseSchedule}</Text>
      </View>

      <PillPack
        doses={doses}
        label={copy.showcasePack}
        onValueChange={setTakenIds}
        style={looks.pack}
        value={takenIds}
      />

      <View style={looks.summary}>
        <View style={looks.heading}>
          <Text style={looks.count}>
            {`${takenIds.length} ${copy.showcaseOf} ${PACK_DAYS} ${copy.showcaseTaken}`}
          </Text>
          <Text style={looks.line}>
            {`${copy.showcaseRefill} ${FIRST_DATE + firstDayWithout} ${copy.showcaseMonth}`}
          </Text>
        </View>

        {today < PACK_DAYS - 1 && (
          <Button
            entrance="none"
            label={copy.showcaseNextDay}
            onPress={showNextDay}
            size="sm"
            variant="outline"
          />
        )}

        {today == PACK_DAYS - 1 && (
          <Button
            entrance="none"
            label={copy.showcaseAgain}
            onPress={startAgain}
            size="sm"
            variant="outline"
          />
        )}
      </View>
    </ShowcaseSheet>
  )
}

function listDoses(today: number): PillDose[] {
  const weeks = [...copy.weekdays, ...copy.weekdays]

  return weeks.map(function describeDay(weekday, dayIndex) {
    return {
      id: String(FIRST_DATE + dayIndex),
      label: weekday.label,
      spokenLabel: nameDay(dayIndex),
      state: readState(dayIndex, today),
      shape: 'softgel',
      color: AMBER_OIL,
    }
  })
}

function readState(dayIndex: number, today: number) {
  if (dayIndex < today) {
    return 'missed'
  }

  if (dayIndex == today) {
    return 'due'
  }

  return 'waiting'
}

function nameDay(dayIndex: number): string {
  const weekday = copy.weekdays[dayIndex % copy.weekdays.length]

  return `${weekday?.name} ${FIRST_DATE + dayIndex} ${copy.showcaseMonth}`
}

const looks = StyleSheet.create({
  heading: {
    flexShrink: 1,
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  pack: {
    width: 'auto',
    marginStart: -16,
    marginEnd: -16,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  count: {
    color: design.foreground,
    fontSize: 16,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -0.2,
  },
})
