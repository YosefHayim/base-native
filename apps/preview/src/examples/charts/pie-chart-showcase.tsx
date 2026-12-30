import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { PieChart } from 'touchmade/pie-chart'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/pie-chart.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const JANUARY_USE = [
  { name: copy.showcaseHeating, amount: 410 },
  { name: copy.showcaseKitchen, amount: 130 },
  { name: copy.showcaseLights, amount: 85 },
  { name: copy.showcaseCooling, amount: 0 },
]

const JULY_USE = [
  { name: copy.showcaseHeating, amount: 0 },
  { name: copy.showcaseKitchen, amount: 120 },
  { name: copy.showcaseLights, amount: 40 },
  { name: copy.showcaseCooling, amount: 230 },
]

export function PieChartShowcase() {
  const [month, setMonth] = useState('january')

  const slices = readSlices(month)

  return (
    <ShowcaseSheet>
      <Text style={styles.title}>{copy.showcaseTitle}</Text>

      <View style={styles.centered}>
        <PieChart entrance="none" layout="legend" slices={slices} />
      </View>

      <View style={styles.centered}>
        <Tabs entrance="none" onValueChange={setMonth} value={month}>
          <TabsList>
            <TabsTrigger value="january">{copy.showcaseJanuary}</TabsTrigger>
            <TabsTrigger value="july">{copy.showcaseJuly}</TabsTrigger>
          </TabsList>
        </Tabs>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
})

function readSlices(month: string) {
  if (month == 'july') {
    return JULY_USE
  }

  return JANUARY_USE
}
