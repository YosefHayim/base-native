import { Metric, type MetricChartType } from 'base-native/metric'
import { Tabs, TabsList, TabsTrigger } from 'base-native/tabs'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/metric.json'

interface ShownKind {
  chartType: MetricChartType
  name: string
}

const WEEK_READERS = [4232, 4240, 4251, 4249, 4278, 4301, 4318]
const MONTH_READERS = [3806, 3890, 3975, 4102, 4232, 4318]
const YEAR_READERS = [
  2414, 2530, 2688, 2702, 2690, 2841, 3015, 3190, 3342, 3570, 3806, 4318,
]

const SHOWN_KINDS: readonly ShownKind[] = [
  { chartType: 'line', name: copy.showcaseLine },
  { chartType: 'area', name: copy.showcaseArea },
  { chartType: 'bars', name: copy.showcaseBars },
  { chartType: 'steps', name: copy.showcaseSteps },
  { chartType: 'dots', name: copy.showcaseDots },
]

export function MetricShowcase() {
  const [span, setSpan] = useState('week')
  const [kindName, setKindName] = useState(copy.showcaseLine)

  const range = readRange(span)
  const shownKind = SHOWN_KINDS.find(function isChosen({ name }) {
    return name == kindName
  })

  return (
    <View style={looks.stage}>
      <Tabs
        entrance="none"
        onValueChange={setSpan}
        style={looks.centered}
        value={span}
      >
        <TabsList>
          <TabsTrigger value="week">{copy.showcaseWeek}</TabsTrigger>
          <TabsTrigger value="month">{copy.showcaseMonth}</TabsTrigger>
          <TabsTrigger value="year">{copy.showcaseYear}</TabsTrigger>
        </TabsList>
      </Tabs>

      <Metric
        change={{
          amount: range.change,
          comparison: range.comparison,
          trend: 'positive',
        }}
        chartType={shownKind?.chartType ?? 'line'}
        entrance="none"
        figure={range.figure}
        label={copy.showcaseLabel}
        line={{ amounts: range.readers, label: copy.showcaseLineLabel }}
        mark={null}
        menu={null}
      />

      <Tabs
        entrance="none"
        onValueChange={setKindName}
        style={looks.centered}
        value={kindName}
      >
        <TabsList>
          {SHOWN_KINDS.map(function showKind({ name }) {
            return (
              <TabsTrigger key={name} value={name}>
                {name}
              </TabsTrigger>
            )
          })}
        </TabsList>
      </Tabs>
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
    alignSelf: 'center',
  },
})

function readRange(span: string) {
  if (span == 'year') {
    return {
      figure: copy.showcaseYearFigure,
      change: copy.showcaseYearChange,
      comparison: copy.showcaseYearComparison,
      readers: YEAR_READERS,
    }
  }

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
