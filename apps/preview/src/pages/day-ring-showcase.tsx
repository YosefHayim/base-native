import { type DayRange, DayRing } from 'base-native/day-ring'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/day-ring.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const GOAL_MINUTES = 480
const DAY_MINUTES = 1440

function describeGoal(sleep: DayRange): string {
  const slept = (sleep.end - sleep.start + DAY_MINUTES) % DAY_MINUTES
  const difference = slept - GOAL_MINUTES

  if (difference == 0) {
    return copy.goalMet
  }

  if (difference < 0) {
    return `${writeDifference(-difference)} ${copy.goalLess}`
  }

  return `${writeDifference(difference)} ${copy.goalMore}`
}

function writeDifference(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  if (hours == 0) {
    return `${rest} ${copy.minutesWord}`
  }

  if (rest == 0) {
    return `${hours} ${copy.hoursWord}`
  }

  return `${hours} ${copy.hoursWord} ${String(rest).padStart(2, '0')}`
}

export function DayRingShowcase() {
  const [sleep, setSleep] = useState({ start: 1395, end: 420 })

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseDays}</Text>
      </View>

      <DayRing
        endLabel={copy.wakeLabel}
        numberEffect="flip"
        onValueChange={setSleep}
        startLabel={copy.bedtimeLabel}
        step={15}
        value={sleep}
      />

      <Text accessibilityLiveRegion="polite" style={looks.goal}>
        {describeGoal(sleep)}
      </Text>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    columnGap: 12,
    rowGap: 2,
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
  },
  goal: {
    color: design.mutedForeground,
    fontSize: 14,
    textAlign: 'center',
  },
})
