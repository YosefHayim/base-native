import { Countdown } from 'base-native/countdown'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/countdown.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function CountdownPreview() {
  const [weekendAway] = useState(function readWeekendAway() {
    return Date.now() + 2 * DAY + 7 * HOUR + 36 * MINUTE
  })
  const [codeReadyAt] = useState(function readCodeReadyAt() {
    return Date.now() + 10 * MINUTE
  })

  return (
    <SampleBoard>
      <SampleGroup note={copy.looksNote} title={copy.looksTitle}>
        <SampleCase api={copy.boxesApi} name={copy.boxesName} span="half">
          <Countdown endsAt={weekendAway} entrance="none" />
        </SampleCase>

        <SampleCase api={copy.lineApi} name={copy.lineName} span="half">
          <Countdown endsAt={weekendAway} entrance="none" variant="line" />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <Countdown endsAt={weekendAway} entrance="none" size="sm" />
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <Countdown
            endsAt={weekendAway}
            entrance="none"
            size="lg"
            units={['hours', 'minutes', 'seconds']}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.unitsNote} title={copy.unitsTitle}>
        <SampleCase api={copy.hoursApi} name={copy.hoursName} span="half">
          <Countdown
            endsAt={weekendAway}
            entrance="none"
            units={['hours', 'minutes']}
          />
        </SampleCase>

        <SampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <Countdown
            endsAt={weekendAway}
            entrance="none"
            labels={copy.germanLabels}
            units={['days', 'hours']}
          />
        </SampleCase>

        <SampleCase api={copy.codeApi} name={copy.codeName} span="half">
          <View style={looks.sentence}>
            <Text style={looks.words}>{copy.codeCaption}</Text>
            <Countdown
              endsAt={codeReadyAt}
              entrance="none"
              size="sm"
              units={['minutes', 'seconds']}
              variant="line"
            />
          </View>
        </SampleCase>

        <SampleCase api={copy.overApi} name={copy.overName} span="half">
          <Countdown endsAt={LONG_AGO} entrance="none" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const LONG_AGO = new Date('2024-01-01')

const looks = StyleSheet.create({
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
