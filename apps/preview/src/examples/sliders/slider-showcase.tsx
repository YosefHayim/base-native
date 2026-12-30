import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Slider } from 'touchmade/slider'

import copy from '@/copy/slider.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const GOAL_EUROS = 900
const SMALLEST_SAVING = 50
const LARGEST_SAVING = 300

export function SliderShowcase() {
  const [savings, setSavings] = useState<readonly number[]>([100])

  const [monthlyEuros = SMALLEST_SAVING] = savings
  const monthCount = Math.ceil(GOAL_EUROS / monthlyEuros)
  // The first saving lands in January 2027, which is month number 0.
  const readyMonth = copy.showcaseMonths[monthCount - 1]

  return (
    <ShowcaseSheet>
      <View>
        <Text style={styles.line}>{copy.showcaseGoal}</Text>
        <Text style={styles.amount}>
          €{monthlyEuros} {copy.showcaseEachMonth}
        </Text>
      </View>

      <View style={styles.track}>
        <Slider
          describeValue={function sayEuros(euros) {
            return `€ ${euros}`
          }}
          entrance="none"
          label={copy.showcaseSaving}
          max={LARGEST_SAVING}
          min={SMALLEST_SAVING}
          step={10}
          value={savings}
          onValueChange={setSavings}
        />

        <View style={styles.ends}>
          <Text style={styles.line}>€{SMALLEST_SAVING}</Text>
          <Text style={styles.line}>€{LARGEST_SAVING}</Text>
        </View>
      </View>

      <Text accessibilityLiveRegion="polite" style={styles.ready}>
        {copy.showcaseReady} {readyMonth} 2027
      </Text>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  amount: {
    color: design.foreground,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
  },
  track: {
    gap: 10,
  },
  ends: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ready: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
})
