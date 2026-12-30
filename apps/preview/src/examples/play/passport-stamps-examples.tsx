import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import { type PassportStamp, PassportStamps } from 'touchmade/passport-stamps'

import copy from '@/copy/passport-stamps.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function PassportStampsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.howNote} title={copy.howTitle}>
        <ExampleCase api={copy.turnApi} name={copy.turnName} span="half">
          <CafeBook />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <PassportStamps stamps={noStamps} title={copy.emptyBook} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.shapeNote} title={copy.shapeTitle}>
        <ExampleCase api={copy.shapesApi} name={copy.shapesName} span="half">
          <PassportStamps stamps={swimmingBadges} title={copy.shapesBook} />
        </ExampleCase>

        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <PassportStamps stamps={longNames} title={copy.longBook} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.bookWidth}>
            <DirectionProvider direction="rtl" entrance="none">
              <PassportStamps
                words={hebrewWords}
                stamps={hebrewStamps}
                title={copy.hebrewBook}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.pausedApi} name={copy.pausedName} span="half">
          <PassportStamps
            disabled={true}
            stamps={museumStamps}
            title={copy.pausedBook}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function CafeBook() {
  const [visitCount, setVisitCount] = useState(6)

  function visitOneMore() {
    setVisitCount(visitCount + 1)
  }

  function goBackToSix() {
    setVisitCount(6)
  }

  return (
    <View style={styles.cafe}>
      <PassportStamps
        stamps={cafeVisits.slice(0, visitCount)}
        title={copy.turnBook}
      />

      <View style={styles.buttons}>
        <Button
          disabled={visitCount == cafeVisits.length}
          label={copy.turnAdd}
          onPress={visitOneMore}
          size="sm"
          variant="outline"
        />
        <Button
          label={copy.turnAgain}
          onPress={goBackToSix}
          size="sm"
          variant="ghost"
        />
      </View>
    </View>
  )
}

const noStamps: readonly PassportStamp[] = []

// Only an id, a place and a date: shape, ink and angle come from the id.
const cafeVisits: readonly PassportStamp[] = [
  { id: 'cafe-1', place: 'Fábrica', date: '3 Mar' },
  { id: 'cafe-2', place: 'Copenhagen', date: '9 Mar' },
  { id: 'cafe-3', place: 'Hello Kristof', date: '14 Mar' },
  { id: 'cafe-4', place: 'Simpli', date: '2 Apr' },
  { id: 'cafe-5', place: 'Montana', date: '11 Apr' },
  { id: 'cafe-6', place: 'Buna', date: '20 Apr' },
  { id: 'cafe-7', place: 'Dramático', date: '1 May' },
  { id: 'cafe-8', place: 'Thank You Mama', date: '6 May' },
]

const swimmingBadges: readonly PassportStamp[] = [
  {
    id: 'seahorse',
    place: 'Seahorse',
    region: 'Level one',
    date: '25 metres',
    shape: 'circle',
    ink: 'brand',
  },
  {
    id: 'bronze',
    place: 'Bronze',
    region: 'Level two',
    date: '200 metres',
    shape: 'oval',
    ink: 'red',
  },
  {
    id: 'silver',
    place: 'Silver',
    region: 'Level three',
    date: '400 metres',
    shape: 'hexagon',
    ink: 'violet',
  },
  {
    id: 'gold',
    place: 'Gold',
    region: 'Level four',
    date: '800 metres',
    shape: 'triangle',
    ink: 'green',
  },
  {
    id: 'rescue',
    place: 'Rescue',
    region: 'Level five',
    date: 'Open water',
    shape: 'box',
    ink: 'blue',
  },
]

const longNames: readonly PassportStamp[] = [
  {
    id: 'san-cristobal',
    place: 'San Cristóbal de las Casas',
    region: 'Estados Unidos Mexicanos',
    date: 'Wednesday 23 September 1964',
    note: 'She stayed for a week with the family of the baker and learned to make bread',
    shape: 'circle',
    ink: 'green',
  },
  {
    id: 'wales',
    place: 'Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch',
    region: 'Cymru',
    date: '4 Aug 1971',
    shape: 'box',
    ink: 'red',
  },
  {
    id: 'tokyo',
    place: '東京都千代田区丸の内',
    region: '日本',
    date: '1978年4月2日',
    shape: 'hexagon',
    ink: 'blue',
  },
  {
    id: 'bangkok',
    place: 'Krung Thep Maha Nakhon',
    region: 'Kingdom of Thailand',
    date: '30 Dec 1999',
    shape: 'triangle',
    ink: 'violet',
  },
]

const hebrewStamps: readonly PassportStamp[] = [
  {
    id: 'tel-dan',
    place: 'תל דן',
    region: 'גליל עליון',
    date: '12.3.2026',
    note: 'יצאנו לדרך בגשם',
    shape: 'circle',
    ink: 'green',
  },
  {
    id: 'arbel',
    place: 'הארבל',
    region: 'גליל תחתון',
    date: '19.3.2026',
    shape: 'box',
    ink: 'blue',
  },
  {
    id: 'mitzpe-ramon',
    place: 'מצפה רמון',
    region: 'הנגב',
    date: '2.4.2026',
    shape: 'hexagon',
    ink: 'red',
  },
]

const museumStamps: readonly PassportStamp[] = [
  { id: 'gulbenkian', place: 'Gulbenkian', date: '16 May', ink: 'brand' },
  { id: 'maat', place: 'MAAT', date: '16 May', ink: 'red' },
]

const hebrewWords = {
  stampCount(count: number) {
    if (count == 1) {
      return 'חותמת אחת'
    }

    return `${count} חותמות`
  },
  pageOf(page: number, total: number) {
    return `עמוד ${page} מתוך ${total}`
  },
  noStamps: 'עוד אין חותמות',
  nextPage: 'לעמוד הבא',
  previousPage: 'לעמוד הקודם',
  newStamp(stamp: string) {
    return `חותמת חדשה: ${stamp}`
  },
}

const styles = StyleSheet.create({
  cafe: {
    width: '100%',
    maxWidth: 360,
    gap: 16,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bookWidth: {
    width: '100%',
    maxWidth: 360,
  },
})
