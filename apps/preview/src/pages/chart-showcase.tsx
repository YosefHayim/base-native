import { ChartBars, ChartLine } from 'base-native/chart'
import { Tabs, TabsList, TabsTrigger } from 'base-native/tabs'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/chart.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const SERIES = [
  {
    name: copy.showcaseLoaves,
    readings: [
      { label: copy.showcaseFirstWeek, amount: 320 },
      { label: copy.showcaseSecondWeek, amount: 355 },
      { label: copy.showcaseThirdWeek, amount: 340 },
      { label: copy.showcaseFourthWeek, amount: 400 },
    ],
  },
  {
    name: copy.showcasePastries,
    readings: [
      { label: copy.showcaseFirstWeek, amount: 180 },
      { label: copy.showcaseSecondWeek, amount: 210 },
      { label: copy.showcaseThirdWeek, amount: 265 },
      { label: copy.showcaseFourthWeek, amount: 290 },
    ],
  },
]

interface SalesPlotProps {
  shape: string
}

export function ChartShowcase() {
  const [shape, setShape] = useState('lines')

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <View style={looks.centered}>
        <SalesPlot shape={shape} />
      </View>

      <View style={looks.centered}>
        <Tabs entrance="none" onValueChange={setShape} value={shape}>
          <TabsList>
            <TabsTrigger value="lines">{copy.showcaseLines}</TabsTrigger>
            <TabsTrigger value="bars">{copy.showcaseBars}</TabsTrigger>
          </TabsList>
        </Tabs>
      </View>
    </ShowcaseSheet>
  )
}

function SalesPlot({ shape }: SalesPlotProps) {
  if (shape == 'bars') {
    return <ChartBars entrance="none" series={SERIES} />
  }

  return <ChartLine entrance="none" series={SERIES} />
}

const looks = StyleSheet.create({
  centered: {
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
})
