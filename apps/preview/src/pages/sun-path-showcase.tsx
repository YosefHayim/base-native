import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { SunPath } from 'base-native/sun-path'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/sun-path.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function SunPathShowcase() {
  const [minute, setMinute] = useState(NOW)

  const light = describeLight(minute)

  function goBackToNow() {
    setMinute(NOW)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseDate}</Text>
      </View>

      <SunPath
        label={copy.showcaseLabel}
        marks={MARKS}
        onValueChange={setMinute}
        sunrise={SUNRISE}
        sunset={SUNSET}
        value={minute}
      />

      <View style={looks.light}>
        <Text style={looks.lightLeft}>
          {light.duration}
          <Text style={looks.lightWords}>{` ${light.words}`}</Text>
        </Text>
        <Text style={looks.line}>{copy.showcasePlan}</Text>
      </View>

      <Button
        disabled={minute == NOW}
        entrance="none"
        label={copy.showcaseNow}
        onPress={goBackToNow}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

const NOW = 1105
const SUNRISE = 371
const SUNSET = 1265
const MINUTES_IN_DAY = 1440
const MARKS = [{ minute: 1180, label: copy.showcaseMark }]

function describeLight(minute: number) {
  if (minute < SUNRISE) {
    return {
      duration: writeDuration(SUNRISE - minute),
      words: copy.showcaseUntil,
    }
  }

  if (minute < SUNSET) {
    return {
      duration: writeDuration(SUNSET - minute),
      words: copy.showcaseLeft,
    }
  }

  return {
    duration: writeDuration(SUNRISE + MINUTES_IN_DAY - minute),
    words: copy.showcaseUntil,
  }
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
