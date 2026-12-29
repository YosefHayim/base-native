import { StyleSheet, Text, View } from 'react-native'
import { BarsWithLine } from 'touchmade/bars-with-line'
import { design } from 'touchmade/design'

import copy from '@/copy/bars-with-line.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export const monthlySales = {
  name: copy.salesName,
  readings: copy.months.map(function readSales({ label, sales }) {
    return { label, amount: sales }
  }),
}

const averageOrders = {
  name: copy.averageName,
  readings: copy.months.map(function readAverage({ label, average }) {
    return { label, amount: average }
  }),
}

export function BarsWithLineShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.subtitle}>{copy.showcaseSubtitle}</Text>
      </View>

      <BarsWithLine
        bars={monthlySales}
        entrance="none"
        formatBars={writeEuros}
        formatLine={writeCents}
        label={copy.showcaseLabel}
        line={averageOrders}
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

export function writeCents(amount: number) {
  return copy.money.replace('{amount}', amount.toFixed(2))
}

const looks = StyleSheet.create({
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
