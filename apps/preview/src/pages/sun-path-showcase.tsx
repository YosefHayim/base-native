import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { SunPath, type SunPathMark } from 'touchmade/sun-path'
import { Text } from 'touchmade/text'

import copy from '@/copy/sun-path.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'
import { useMyPlace } from '@/place/my-place'
import type { RememberedPlace } from '@/place/remembered-place'
import { readSunDay, type SunDay, writeClock } from '@/place/sun-times'
import { UseMyLocation } from '@/place/use-my-location'

interface ShownDay extends SunDay {
  title: string
  date: string
  label: string
  plan: string
  marks: readonly SunPathMark[]
}

export function SunPathShowcase() {
  const { place } = useMyPlace()

  // Another place starts at its own hour again.
  return <DayAtPlace key={place?.savedAt} place={place} />
}

interface DayAtPlaceProps {
  place: RememberedPlace | null
}

function DayAtPlace({ place }: DayAtPlaceProps) {
  const [day] = useState(function readDay() {
    return describeDay(place)
  })
  const [minute, setMinute] = useState(day.now)

  const light = describeLight(minute, day)

  function goBackToNow() {
    setMinute(day.now)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{day.title}</Text>
        <Text style={looks.line}>{day.date}</Text>
      </View>

      <UseMyLocation reason={copy.placeReason} />

      <SunPath
        label={day.label}
        marks={day.marks}
        onValueChange={setMinute}
        sunrise={day.sunrise}
        sunset={day.sunset}
        value={minute}
      />

      <View style={looks.light}>
        <Text style={looks.lightLeft}>
          {light.duration}
          <Text style={looks.lightWords}>{` ${light.words}`}</Text>
        </Text>
        <Text style={looks.line}>{day.plan}</Text>
      </View>

      <Button
        disabled={minute == day.now}
        entrance="none"
        label={`${copy.showcaseNow} ${writeClock(day.now)}`}
        onPress={goBackToNow}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

const MINUTES_IN_DAY = 1440

const dayInLisbon: ShownDay = {
  title: copy.showcaseTitle,
  date: copy.showcaseDate,
  label: copy.showcaseLabel,
  plan: copy.showcasePlan,
  marks: [{ minute: 1180, label: copy.showcaseMark }],
  now: 1105,
  sunrise: 371,
  sunset: 1265,
}

function describeDay(place: RememberedPlace | null): ShownDay {
  if (place == null) {
    return dayInLisbon
  }

  const today = new Date()

  return {
    ...readSunDay(place, today),
    title: copy.myPlaceTitle,
    date: today.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    label: copy.myPlaceLabel,
    plan: copy.myPlacePlan,
    marks: [],
  }
}

function describeLight(minute: number, { sunrise, sunset }: SunDay) {
  const minutesToSunset = countMinutesUntil(sunset, minute)
  const minutesToSunrise = countMinutesUntil(sunrise, minute)

  if (minutesToSunset < minutesToSunrise) {
    return {
      duration: writeDuration(minutesToSunset),
      words: copy.showcaseLeft,
    }
  }

  return {
    duration: writeDuration(minutesToSunrise),
    words: copy.showcaseUntil,
  }
}

// The next one can be tomorrow. At the very minute itself it is a day away.
function countMinutesUntil(moment: number, minute: number): number {
  if (moment > minute) {
    return moment - minute
  }

  return moment + MINUTES_IN_DAY - minute
}

function writeDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const restMinutes = String(minutes % 60).padStart(2, '0')

  if (hours == 0) {
    return `${minutes} min`
  }

  return `${hours} h ${restMinutes}`
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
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
    lineHeight: 19,
  },
  light: {
    gap: 4,
  },
  lightLeft: {
    color: design.foreground,
    fontSize: 26,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.6,
    lineHeight: 32,
  },
  lightWords: {
    color: design.mutedForeground,
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: -0.1,
  },
})
