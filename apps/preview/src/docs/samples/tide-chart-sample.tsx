import { StyleSheet, View } from 'react-native'
import { TideChart } from 'touchmade/tide-chart'

import copy from '@/copy/tide-chart.json'
import { saintMaloTides } from '@/pages/tide-chart-showcase'

export function TideChartSample() {
  return (
    <View style={looks.window}>
      <TideChart
        defaultValue={440}
        label={copy.showcaseLabel}
        readings={saintMaloTides}
        size="sm"
        sunrise={387}
        sunset={1302}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  // The card of the list has room for the sea alone.
  window: {
    width: 212,
    height: 160,
    alignSelf: 'center',
    overflow: 'hidden',
  },
})
