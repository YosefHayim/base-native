import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { type PassportStamp, PassportStamps } from 'touchmade/passport-stamps'
import { Text } from 'touchmade/text'

import copy from '@/copy/passport-stamps.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const CITIES_SO_FAR = 4

export function PassportStampsShowcase() {
  const [cityCount, setCityCount] = useState(CITIES_SO_FAR)
  const isTripOver = cityCount == trainCities.length

  function checkIn() {
    setCityCount(cityCount + 1)
  }

  function startAgain() {
    setCityCount(CITIES_SO_FAR)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <PassportStamps
        stamps={trainCities.slice(0, cityCount)}
        title={copy.showcaseBook}
      />

      {isTripOver && (
        <Button
          entrance="none"
          label={copy.showcaseAgain}
          onPress={startAgain}
          variant="outline"
        />
      )}
      {isTripOver == false && (
        <Button
          entrance="none"
          label={copy.showcaseAdd}
          onPress={checkIn}
          variant="outline"
        />
      )}
    </ShowcaseSheet>
  )
}

const trainCities: readonly PassportStamp[] = [
  {
    id: 'lisbon',
    place: 'Lisbon',
    region: 'Portugal',
    date: '12 Jun 2026',
    note: 'Tram 28 to the last stop',
    shape: 'circle',
    ink: 'blue',
  },
  {
    id: 'madrid',
    place: 'Madrid',
    region: 'España',
    date: '15 Jun 2026',
    note: 'Dinner at eleven at night',
    shape: 'box',
    ink: 'red',
  },
  {
    id: 'lyon',
    place: 'Lyon',
    region: 'France',
    date: '19 Jun 2026',
    note: 'Two rivers and one long lunch',
    shape: 'hexagon',
    ink: 'violet',
  },
  {
    id: 'torino',
    place: 'Torino',
    region: 'Italia',
    date: '22 Jun 2026',
    note: 'The slow train over the Alps',
    shape: 'triangle',
    ink: 'green',
  },
  {
    id: 'zurich',
    place: 'Zürich',
    region: 'Schweiz',
    date: '26 Jun 2026',
    note: 'A swim in the Limmat',
    shape: 'oval',
    ink: 'red',
  },
  {
    id: 'vienna',
    place: 'Wien',
    region: 'Österreich',
    date: '29 Jun 2026',
    note: 'Standing places at the opera',
    shape: 'circle',
    ink: 'brand',
  },
  {
    id: 'prague',
    place: 'Praha',
    region: 'Česko',
    date: '3 Jul 2026',
    note: 'The bridge before sunrise',
    shape: 'box',
    ink: 'blue',
  },
  {
    id: 'berlin',
    place: 'Berlin',
    region: 'Deutschland',
    date: '6 Jul 2026',
    note: 'The last city of the trip',
    shape: 'circle',
    ink: 'green',
  },
]

const styles = StyleSheet.create({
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
})
