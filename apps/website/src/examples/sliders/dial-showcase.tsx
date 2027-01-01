import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Dial } from 'touchmade/dial'

import copy from '@/copy/dial.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

interface PresetButtonProps {
  name: string
  degrees: number
  onPick: (degrees: number) => void
}

export function DialShowcase() {
  const [degrees, setDegrees] = useState(21.5)

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseNow}</Text>
      </View>

      <View style={styles.setting}>
        <Dial
          label={copy.showcaseLabel}
          max={30}
          min={5}
          numberEffect="slide"
          onValueChange={setDegrees}
          step={0.5}
          unit={copy.degreeUnit}
          value={degrees}
        />

        <Text style={styles.promise}>{describeHeating(degrees)}</Text>
      </View>

      <View style={styles.presets}>
        {copy.showcasePresets.map(function showPreset(preset) {
          return (
            <PresetButton
              degrees={preset.degrees}
              key={preset.name}
              name={preset.name}
              onPick={setDegrees}
            />
          )
        })}
      </View>
    </ShowcaseSheet>
  )
}

function PresetButton({ name, degrees, onPick }: PresetButtonProps) {
  function pickPreset() {
    onPick(degrees)
  }

  return (
    <View style={styles.preset}>
      <Button
        entrance="none"
        label={name}
        onPress={pickPreset}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const ROOM_DEGREES = 18
const MINUTES_PER_DEGREE = 20
const MINUTES_AT_START = 17 * 60 + 30

function describeHeating(degrees: number): string {
  if (degrees <= ROOM_DEGREES) {
    return copy.showcaseOff
  }

  const heatingMinutes = (degrees - ROOM_DEGREES) * MINUTES_PER_DEGREE
  const readyAt = writeClock(MINUTES_AT_START + heatingMinutes)
  const target = `${degrees.toFixed(1)}${copy.degreeUnit}`

  return `${copy.showcaseReaches} ${target} ${copy.showcaseAt} ${readyAt}`
}

function writeClock(minutesOfDay: number): string {
  const hours = Math.floor(minutesOfDay / 60)
  const minutes = String(minutesOfDay % 60)

  return `${hours}:${minutes.padStart(2, '0')}`
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  setting: {
    gap: 4,
  },
  promise: {
    color: design.foreground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
    textAlign: 'center',
  },
  presets: {
    flexDirection: 'row',
    gap: 8,
  },
  preset: {
    flex: 1,
  },
})
