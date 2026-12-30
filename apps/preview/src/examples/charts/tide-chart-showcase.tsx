import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Text } from 'touchmade/text'
import { TideChart, type TideReading } from 'touchmade/tide-chart'

import copy from '@/copy/tide-chart.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const NOW = 440

// The last tide of the day before and the first one of the day after carry the
// line over midnight.
export const saintMaloTides: TideReading[] = [
  { minute: -190, height: 11.2 },
  { minute: 205, height: 1.9 },
  { minute: 560, height: 11.6 },
  { minute: 945, height: 2.2 },
  { minute: 1290, height: 11.9 },
  { minute: 1680, height: 1.7 },
]

export function TideChartShowcase() {
  const [minute, setMinute] = useState(NOW)

  function goBackToNow() {
    setMinute(NOW)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>{copy.showcaseDate}</Text>
      </View>

      <TideChart
        label={copy.showcaseLabel}
        onValueChange={setMinute}
        readings={saintMaloTides}
        sunrise={387}
        sunset={1302}
        value={minute}
      />

      <Text style={styles.line}>{copy.showcasePlan}</Text>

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
