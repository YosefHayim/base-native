import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ScatterChart } from 'touchmade/scatter-chart'

import copy from '@/copy/scatter-chart.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function ScatterChartShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.subtitle}>{copy.showcaseSubtitle}</Text>
      </View>

      <ScatterChart
        acrossLabel={copy.acrossLabel}
        entrance="none"
        formatUp={writeEuros}
        groups={copy.flats}
        label={copy.sampleLabel}
        trend
        upLabel={copy.upLabel}
      />
    </ShowcaseSheet>
  )
}

export function writeEuros(amount: number) {
  return copy.money.replace('{amount}', amount.toLocaleString('en-GB'))
}

const styles = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
  subtitle: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
