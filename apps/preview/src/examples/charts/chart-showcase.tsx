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
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.subtitle}>{copy.showcaseSubtitle}</Text>
      </View>

      <Tabs
        entrance="none"
        onValueChange={setMonthId}
        style={looks.centered}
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
        <TabsList style={looks.types}>
          {SHOWN_TYPES.map(function showType({ name }) {
            return (
              <TabsTrigger key={name} style={looks.type} value={name}>
                {name}
              </TabsTrigger>
            )
          })}
        </TabsList>
      </Tabs>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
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
  // Two rows of three, so every type fits on a small phone.
  types: {
    width: '100%',
    height: 'auto',
    flexWrap: 'wrap',
  },
  type: {
    width: '33.33%',
  },
})
