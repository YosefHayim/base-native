import { design } from 'base-native/design'
import { MoneyField } from 'base-native/money-field'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/money-field.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const PEOPLE_COUNT = 4

export function MoneyFieldShowcase() {
  const [billCents, setBillCents] = useState<number | null>(18640)
  const [tipCents, setTipCents] = useState<number | null>(2800)

  const totalCents = (billCents ?? 0) + (tipCents ?? 0)
  const eachCents = Math.ceil(totalCents / PEOPLE_COUNT)

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.note}>{copy.showcaseNote}</Text>
      </View>

      <MoneyField
        currency="USD"
        entrance="none"
        label={copy.showcaseBill}
        locale={copy.locale}
        value={billCents}
        onValueChange={setBillCents}
      />
      <MoneyField
        currency="USD"
        description={describeTip(billCents, tipCents)}
        entrance="none"
        label={copy.showcaseTip}
        locale={copy.locale}
        value={tipCents}
        onValueChange={setTipCents}
      />

      <View style={looks.total}>
        <Text style={looks.note}>{copy.showcaseEach}</Text>
        <Text style={looks.amount}>{writeDollars(eachCents)}</Text>
      </View>
    </ShowcaseSheet>
  )
}

function describeTip(billCents: number | null, tipCents: number | null) {
  if (billCents == null || billCents == 0) {
    return `0% ${copy.showcaseTipNote}`
  }

  const share = Math.round(((tipCents ?? 0) / billCents) * 100)

  return `${share}% ${copy.showcaseTipNote}`
}

function writeDollars(cents: number) {
  const dollars = cents / 100

  return dollars.toLocaleString(copy.locale, {
    style: 'currency',
    currency: 'USD',
  })
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  total: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 20,
    borderTopWidth: 1,
    borderColor: design.border,
  },
  amount: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
})
