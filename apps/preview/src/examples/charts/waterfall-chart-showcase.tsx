import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { WaterfallChart } from 'touchmade/waterfall-chart'

import copy from '@/copy/waterfall-chart.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const showcaseWords = { end: copy.showcaseEnd }

export function WaterfallChartShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.subtitle}>{copy.showcaseSubtitle}</Text>
      </View>

      <WaterfallChart
        entrance="none"
        formatValue={writeEuros}
        label={copy.showcaseLabel}
        start={copy.showcaseStart}
        steps={copy.showcaseSteps}
        words={showcaseWords}
      />
    </ShowcaseSheet>
  )
}

export function writeEuros(amount: number) {
  const writtenAmount = Math.abs(amount).toLocaleString('en-GB')
  const money = copy.money.replace('{amount}', writtenAmount)

  if (amount < 0) {
    return `-${money}`
  }

  return money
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
