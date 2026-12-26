import { Button } from 'base-native/button'
import { DepartureBoard } from 'base-native/departure-board'
import { DirectionProvider } from 'base-native/direction'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/departure-board.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const priceColumns = [
  { title: copy.coffeeTitle, cells: 10 },
  { title: copy.priceTitle, cells: 4, align: 'end', accent: true },
] as const

const hebrewColumns = [
  { title: copy.hebrewTimeTitle, cells: 5 },
  { title: copy.hebrewToTitle, cells: 8 },
  { title: copy.hebrewPlatformTitle, cells: 2, align: 'end' },
] as const

export function DepartureBoardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.useNote} title={copy.useTitle}>
        <SampleCase api={copy.messageApi} name={copy.messageName} span="half">
          <DoorSign />
        </SampleCase>

        <SampleCase api={copy.pricesApi} name={copy.pricesName} span="half">
          <DepartureBoard
            columns={priceColumns}
            label={copy.pricesLabel}
            rows={copy.prices}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <DepartureBoard
            columns={[{ cells: 13 }]}
            rows={[[copy.smallText]]}
            size="sm"
          />
        </SampleCase>

        <SampleCase api={copy.mediumApi} name={copy.mediumName} span="third">
          <DepartureBoard
            columns={[{ cells: 8 }]}
            rows={[[copy.mediumText]]}
            size="md"
          />
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="third">
          <DepartureBoard
            columns={[{ cells: 5 }]}
            rows={[[copy.largeText]]}
            size="lg"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.languageNote} title={copy.languageTitle}>
        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="full">
          <DirectionProvider
            direction="rtl"
            entrance="none"
            style={looks.hebrew}
          >
            <DepartureBoard
              columns={hebrewColumns}
              label={copy.hebrewLabel}
              rows={copy.hebrewRows}
            />
          </DirectionProvider>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function DoorSign() {
  const [lineIndex, setLineIndex] = useState(0)

  const lines = copy.messageLines
  const shownLine = lines[lineIndex] ?? ''

  function showNextLine() {
    setLineIndex((lineIndex + 1) % lines.length)
  }

  return (
    <View style={looks.sign}>
      <DepartureBoard
        columns={[{ cells: 13 }]}
        label={copy.messageLabel}
        rows={[[shownLine]]}
      />
      <Button
        entrance="none"
        label={copy.messageNext}
        onPress={showNextLine}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const looks = StyleSheet.create({
  sign: {
    width: '100%',
    alignItems: 'center',
    gap: 20,
  },
  hebrew: {
    width: '100%',
    maxWidth: 369,
  },
})
