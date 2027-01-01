import { StyleSheet, View } from 'react-native'
import { TideChart } from 'touchmade/tide-chart'
import { saintMaloTides } from './showcase'
import copy from './words.json'

export function TideChartCardPicture() {
  return (
    <View style={styles.window}>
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

const styles = StyleSheet.create({
  // The card of the list has room for the sea alone.
  window: {
    width: 212,
    height: 160,
    alignSelf: 'center',
    overflow: 'hidden',
  },
})
