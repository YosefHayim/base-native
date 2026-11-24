import { Metric } from 'base-native/metric'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/metric.json'

const weekCounts = [32, 36, 28, 30, 22, 18, 14]

const ordersChange = {
  amount: copy.ordersChange,
  comparison: copy.ordersComparison,
  trend: 'positive' as const,
}

const walkInsChange = {
  amount: copy.walkInsChange,
  comparison: copy.walkInsComparison,
  trend: 'negative' as const,
}

const walkInLine = {
  amounts: weekCounts,
  label: copy.walkInsLineLabel,
}

interface MetricSample {
  id: string
  change: typeof ordersChange | typeof walkInsChange
  figure: string
  label: string
  line: typeof walkInLine | null
}

const metricSamples: readonly MetricSample[] = [
  {
    id: 'orders',
    change: ordersChange,
    figure: copy.ordersFigure,
    label: copy.ordersLabel,
    line: null,
  },
  {
    id: 'walk-ins',
    change: walkInsChange,
    figure: copy.walkInsFigure,
    label: copy.walkInsLabel,
    line: walkInLine,
  },
]

function showMetricSample(sample: MetricSample) {
  return (
    <Metric
      key={sample.id}
      change={sample.change}
      figure={sample.figure}
      label={sample.label}
      line={sample.line}
      mark={null}
      menu={null}
    />
  )
}

export function MetricPreview() {
  return <View style={looks.stack}>{metricSamples.map(showMetricSample)}</View>
}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    gap: theme.dialogGap,
  },
})
