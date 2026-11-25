import { Metric } from 'base-native/metric'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/metric.json'

export function MetricSample() {
  return (
    <View style={looks.plate}>
      <Metric
        change={ordersChange}
        entrance="none"
        figure={copy.ordersFigure}
        label={copy.ordersLabel}
        line={null}
        mark={null}
        menu={null}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})

const ordersChange = {
  amount: copy.ordersChange,
  comparison: copy.ordersComparison,
  trend: 'positive' as const,
}
