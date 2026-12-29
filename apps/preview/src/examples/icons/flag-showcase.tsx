import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Flag } from 'touchmade/flag'

import copy from '@/copy/flag.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface Currency {
  code: string
  title: string
  received: string
}

interface CurrencyRowProps {
  currency: Currency
  isChosen: boolean
  onChoose: (currency: Currency) => void
}

export function FlagShowcase() {
  const [chosenCurrency, setChosenCurrency] = useState(
    copy.showcaseStartCurrency,
  )

  return (
    <ShowcaseSheet>
      <View style={looks.amount}>
        <Text style={looks.caption}>{copy.showcaseSending}</Text>
        <Text style={looks.total}>{chosenCurrency.received}</Text>
      </View>

      <View style={looks.list}>
        {copy.showcaseCurrencies.map(function showCurrency(currency) {
          return (
            <CurrencyRow
              currency={currency}
              isChosen={currency.code == chosenCurrency.code}
              key={currency.code}
              onChoose={setChosenCurrency}
            />
          )
        })}
      </View>
    </ShowcaseSheet>
  )
}

function CurrencyRow({ currency, isChosen, onChoose }: CurrencyRowProps) {
  function handlePress() {
    onChoose(currency)
  }

  function pickRowLook() {
    if (isChosen) {
      return [looks.row, looks.chosen]
    }

    return looks.row
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen }}
      style={pickRowLook()}
      onPress={handlePress}
    >
      <Flag code={currency.code} entrance="none" shape="circle" size="lg" />
      <Text style={looks.name}>{currency.title}</Text>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  amount: {
    gap: 4,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  total: {
    color: design.foreground,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.6,
  },
  list: {
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 8,
    borderRadius: 12,
  },
  chosen: {
    backgroundColor: design.secondary,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
})
