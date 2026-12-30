import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DepartureBoard } from 'touchmade/departure-board'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/departure-board.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const priceColumns = [
  { title: copy.coffeeTitle, cells: 10 },
  { title: copy.priceTitle, cells: 4, align: 'end', accent: true },
] as const

const hebrewColumns = [
  { title: copy.hebrewTimeTitle, cells: 5 },
  { title: copy.hebrewToTitle, cells: 8 },
  { title: copy.hebrewPlatformTitle, cells: 2, align: 'end' },
] as const

export function DepartureBoardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.useNote} title={copy.useTitle}>
        <ExampleCase api={copy.messageApi} name={copy.messageName} span="half">
          <DoorSign />
        </ExampleCase>

        <ExampleCase api={copy.pricesApi} name={copy.pricesName} span="half">
          <DepartureBoard
            columns={priceColumns}
            label={copy.pricesLabel}
            rows={copy.prices}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <DepartureBoard
            columns={[{ cells: 13 }]}
            rows={[[copy.smallText]]}
            size="sm"
          />
        </ExampleCase>

        <ExampleCase api={copy.mediumApi} name={copy.mediumName} span="third">
          <DepartureBoard
            columns={[{ cells: 8 }]}
            rows={[[copy.mediumText]]}
            size="md"
          />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="third">
          <DepartureBoard
            columns={[{ cells: 5 }]}
            rows={[[copy.largeText]]}
            size="lg"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.languageNote} title={copy.languageTitle}>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="full">
          <DirectionProvider
            direction="rtl"
            entrance="none"
            style={styles.hebrew}
          >
            <DepartureBoard
              columns={hebrewColumns}
              label={copy.hebrewLabel}
              rows={copy.hebrewRows}
            />
          </DirectionProvider>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
    <View style={styles.sign}>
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

const styles = StyleSheet.create({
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
