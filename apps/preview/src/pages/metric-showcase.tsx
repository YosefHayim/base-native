import { Metric } from 'base-native/metric'
import { Tabs, TabsList, TabsTrigger } from 'base-native/tabs'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/metric.json'

const WEEK_READERS = [4232, 4240, 4251, 4249, 4278, 4301, 4318]
const MONTH_READERS = [3806, 3890, 3975, 4102, 4150, 4232, 4318]

export function MetricShowcase() {
  const [span, setSpan] = useState('week')

  const range = readRange(span)

  return (
    <View style={looks.stage}>
      <View style={looks.centered}>
        <Metric
          change={{
            amount: range.change,
            comparison: range.comparison,
            trend: 'positive',
          }}
          entrance="none"
          figure={range.figure}
          label={copy.showcaseLabel}
          line={{ amounts: range.readers, label: copy.showcaseLineLabel }}
          mark={null}
          menu={null}
        />
      </View>

      <View style={looks.centered}>
        <Tabs entrance="none" onValueChange={setSpan} value={span}>
          <TabsList>
            <TabsTrigger value="week">{copy.showcaseWeek}</TabsTrigger>
            <TabsTrigger value="month">{copy.showcaseMonth}</TabsTrigger>
          </TabsList>
        </Tabs>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  stage: {
    width: '100%',
    maxWidth: 320,
    gap: 16,
  },
  centered: {
    alignItems: 'center',
  },
})

function readRange(span: string) {
  if (span == 'month') {
    return {
      figure: copy.showcaseMonthFigure,
      change: copy.showcaseMonthChange,
      comparison: copy.showcaseMonthComparison,
      readers: MONTH_READERS,
    }
  }

  return {
    figure: copy.showcaseWeekFigure,
    change: copy.showcaseWeekChange,
    comparison: copy.showcaseWeekComparison,
    readers: WEEK_READERS,
  }
}
