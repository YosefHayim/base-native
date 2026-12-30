import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Chart, type ChartType } from 'touchmade/chart'
import { design } from 'touchmade/design'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import words from './words.json'

const { year } = words.scene

const chartTypes: readonly { type: ChartType; name: string }[] = [
  { type: 'area', name: year.area },
  { type: 'bars', name: year.bars },
  { type: 'line', name: year.line },
]

// A whole year, so the chart needs the room that the row gives it.
export function WideChart() {
  const [typeName, setTypeName] = useState(year.area)

  const shownType = chartTypes.find(function isChosen({ name }) {
    return name == typeName
  })

  return (
    <ShowcaseSheet>
      <View style={styles.head}>
        <View>
          <Text style={styles.label}>{year.title}</Text>
          <Text style={styles.total}>{year.total}</Text>
        </View>

        <Tabs entrance="none" value={typeName} onValueChange={setTypeName}>
          <TabsList>
            {chartTypes.map(function showType({ name }) {
              return (
                <TabsTrigger key={name} value={name}>
                  {name}
                </TabsTrigger>
              )
            })}
          </TabsList>
        </Tabs>
      </View>

      <Chart
        entrance="none"
        series={year.series}
        style={styles.chart}
        type={shownType?.type ?? 'area'}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
  },
  label: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  total: {
    color: design.foreground,
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: -1.2,
    lineHeight: 40,
  },
  chart: {
    width: '100%',
  },
})
