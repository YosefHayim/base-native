import {
  PieChart,
  type PieChartLayout,
  type PieSlice,
} from 'base-native/pie-chart'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/pie-chart.json'

const designHours = 42
const researchHours = 28
const buildHours = 18
const launchHours = 12

const sampleSlices: readonly PieSlice[] = [
  { amount: designHours, name: copy.designName },
  { amount: researchHours, name: copy.researchName },
  { amount: buildHours, name: copy.buildName },
  { amount: launchHours, name: copy.launchName },
]

const looks = StyleSheet.create({
  stack: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  sample: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

interface PieChartSample {
  caption: string
  layout: PieChartLayout
}

const pieChartSamples: readonly PieChartSample[] = [
  { caption: copy.pie, layout: 'pie' },
  { caption: copy.donut, layout: 'donut' },
]

function showPieChartSample(sample: PieChartSample) {
  return (
    <View key={sample.layout} style={looks.sample}>
      <Text style={looks.caption}>{sample.caption}</Text>
      <PieChart layout={sample.layout} slices={sampleSlices} />
    </View>
  )
}

export function PieChartPreview() {
  return (
    <View style={looks.stack}>{pieChartSamples.map(showPieChartSample)}</View>
  )
}
