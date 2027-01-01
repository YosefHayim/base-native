import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Countdown } from 'touchmade/countdown'
import { design } from 'touchmade/design'

import copy from '@/copy/countdown.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function CountdownExamples() {
  const [weekendAway] = useState(function readWeekendAway() {
    return Date.now() + 2 * DAY + 7 * HOUR + 36 * MINUTE
  })
  const [codeReadyAt] = useState(function readCodeReadyAt() {
    return Date.now() + 10 * MINUTE
  })

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.looksNote} title={copy.looksTitle}>
        <ExampleCase api={copy.boxesApi} name={copy.boxesName} span="half">
          <Countdown endsAt={weekendAway} entrance="none" />
        </ExampleCase>

        <ExampleCase api={copy.lineApi} name={copy.lineName} span="half">
          <Countdown endsAt={weekendAway} entrance="none" variant="line" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <Countdown endsAt={weekendAway} entrance="none" size="sm" />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <Countdown
            endsAt={weekendAway}
            entrance="none"
            size="lg"
            units={['hours', 'minutes', 'seconds']}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.unitsNote} title={copy.unitsTitle}>
        <ExampleCase api={copy.hoursApi} name={copy.hoursName} span="half">
          <Countdown
            endsAt={weekendAway}
            entrance="none"
            units={['hours', 'minutes']}
          />
        </ExampleCase>

        <ExampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <Countdown
            endsAt={weekendAway}
            entrance="none"
            words={copy.germanLabels}
            units={['days', 'hours']}
          />
        </ExampleCase>

        <ExampleCase api={copy.codeApi} name={copy.codeName} span="half">
          <View style={styles.sentence}>
            <Text style={styles.words}>{copy.codeCaption}</Text>
            <Countdown
              endsAt={codeReadyAt}
              entrance="none"
              size="sm"
              units={['minutes', 'seconds']}
              variant="line"
            />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.overApi} name={copy.overName} span="half">
          <Countdown endsAt={LONG_AGO} entrance="none" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const LONG_AGO = new Date('2024-01-01')

const styles = StyleSheet.create({
  sentence: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  words: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
