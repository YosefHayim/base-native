import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Chart, type ChartType } from 'touchmade/chart'
import { design } from 'touchmade/design'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/chart.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface ShownType {
  type: ChartType
  name: string
}

const SHOWN_TYPES: readonly ShownType[] = [
  { type: 'line', name: copy.showcaseLine },
  { type: 'area', name: copy.showcaseArea },
  { type: 'bars', name: copy.showcaseBars },
  { type: 'stacked', name: copy.showcaseStacked },
  { type: 'steps', name: copy.showcaseSteps },
  { type: 'dots', name: copy.showcaseDots },
]

export function ChartShowcase() {
  const [monthId, setMonthId] = useState('march')
  const [typeName, setTypeName] = useState(copy.showcaseLine)

  const month = copy.showcaseMonthsOfSales.find(function isChosen({ id }) {
    return id == monthId
  })
  const shownType = SHOWN_TYPES.find(function isChosen({ name }) {
    return name == typeName
  })

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.subtitle}>{copy.showcaseSubtitle}</Text>
      </View>

      <Tabs
        entrance="none"
        onValueChange={setMonthId}
        style={styles.centered}
        value={monthId}
      >
        <TabsList>
          <TabsTrigger value="march">{copy.showcaseMarch}</TabsTrigger>
          <TabsTrigger value="april">{copy.showcaseApril}</TabsTrigger>
          <TabsTrigger value="may">{copy.showcaseMay}</TabsTrigger>
        </TabsList>
      </Tabs>

      <Chart
        entrance="none"
        series={month?.series ?? []}
        type={shownType?.type ?? 'line'}
      />

      <Tabs entrance="none" onValueChange={setTypeName} value={typeName}>
        <TabsList style={styles.types}>
          {SHOWN_TYPES.map(function showType({ name }) {
            return (
              <TabsTrigger key={name} value={name}>
                {name}
              </TabsTrigger>
            )
          })}
        </TabsList>
      </Tabs>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  centered: {
    alignSelf: 'center',
  },
  words: {
    gap: 4,
  },
  title: {
    textAlign: 'center',
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
  subtitle: {
    textAlign: 'center',
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  // On a small phone the types that don't fit scroll sideways.
  types: {
    width: '100%',
  },
})
