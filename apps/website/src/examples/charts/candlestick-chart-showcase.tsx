import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CandlestickChart } from 'touchmade/candlestick-chart'
import { design } from 'touchmade/design'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/candlestick-chart.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { harbourDays } from './candlestick-chart-days'

// Trading days in two weeks, one month and three months.
const SPANS = [
  { span: '10', name: copy.showcaseTwoWeeks },
  { span: '22', name: copy.showcaseMonth },
  { span: '64', name: copy.showcaseQuarter },
]

export function CandlestickChartShowcase() {
  const [span, setSpan] = useState('22')

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.subtitle}>{copy.showcaseSubtitle}</Text>
      </View>

      <CandlestickChart
        days={harbourDays}
        entrance="none"
        formatValue={writeEuros}
        label={copy.showcaseLabel}
        span={Number(span)}
      />

      <Tabs entrance="none" onValueChange={setSpan} value={span}>
        <TabsList style={styles.spans}>
          {SPANS.map(function showSpan({ span: spanName, name }) {
            return (
              <TabsTrigger key={spanName} style={styles.span} value={spanName}>
                {name}
              </TabsTrigger>
            )
          })}
        </TabsList>
      </Tabs>
    </ShowcaseSheet>
  )
}

export function writeEuros(amount: number) {
  return copy.money.replace('{amount}', amount.toFixed(2))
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
  spans: {
    width: '100%',
  },
  span: {
    flex: 1,
  },
})
