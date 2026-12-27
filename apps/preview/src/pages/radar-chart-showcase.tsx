import { design } from 'base-native/design'
import { RadarChart } from 'base-native/radar-chart'
import { Tabs, TabsList, TabsTrigger } from 'base-native/tabs'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/radar-chart.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const ETHIOPIA_SCORES = [
  { label: copy.showcaseSweet, portion: 0.7 },
  { label: copy.showcaseAcid, portion: 0.9 },
  { label: copy.showcaseBody, portion: 0.4 },
  { label: copy.showcaseAroma, portion: 0.95 },
  { label: copy.showcaseFinish, portion: 0.65 },
]

const BRAZIL_SCORES = [
  { label: copy.showcaseSweet, portion: 0.85 },
  { label: copy.showcaseAcid, portion: 0.35 },
  { label: copy.showcaseBody, portion: 0.9 },
  { label: copy.showcaseAroma, portion: 0.6 },
  { label: copy.showcaseFinish, portion: 0.8 },
]

export function RadarChartShowcase() {
  const [bean, setBean] = useState('ethiopia')

  const scores = readScores(bean)

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <View style={looks.centered}>
        <RadarChart entrance="none" scores={scores} />
      </View>

      <View style={looks.centered}>
        <Tabs entrance="none" onValueChange={setBean} value={bean}>
          <TabsList>
            <TabsTrigger value="ethiopia">{copy.showcaseEthiopia}</TabsTrigger>
            <TabsTrigger value="brazil">{copy.showcaseBrazil}</TabsTrigger>
          </TabsList>
        </Tabs>
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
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

function readScores(bean: string) {
  if (bean == 'brazil') {
    return BRAZIL_SCORES
  }

  return ETHIOPIA_SCORES
}
