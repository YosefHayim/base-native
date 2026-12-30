import { StyleSheet, View } from 'react-native'
import { Metric } from 'touchmade/metric'

import copy from '@/copy/metric.json'

export function MetricCardPicture() {
  return (
    <View style={styles.plate}>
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

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})

const ordersChange = {
  amount: copy.ordersChange,
  comparison: copy.ordersComparison,
  trend: 'positive' as const,
}
