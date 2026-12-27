import { design } from 'base-native/design'
import { MovingNumber } from 'base-native/moving-number'
import { NumberField } from 'base-native/number-field'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/number-field.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const NIGHT_PRICE = 180
const GUEST_PRICE = 15

export function NumberFieldShowcase() {
  const [guests, setGuests] = useState<number | null>(4)
  const [nights, setNights] = useState<number | null>(5)

  const nightPrice = NIGHT_PRICE + (guests ?? 0) * GUEST_PRICE
  const total = nightPrice * (nights ?? 0)
  const totalText = copy.showcaseCurrency + total.toLocaleString(copy.locale)

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.note}>{copy.showcaseNote}</Text>
      </View>

      <NumberField
        description={copy.showcaseGuestsNote}
        entrance="none"
        label={copy.showcaseGuests}
        locale={copy.locale}
        max={8}
        min={1}
        value={guests}
        onValueChange={setGuests}
      />
      <NumberField
        description={copy.showcaseNightsNote}
        entrance="none"
        label={copy.showcaseNights}
        locale={copy.locale}
        max={28}
        min={3}
        value={nights}
        onValueChange={setNights}
      />

      <View style={looks.total}>
        <Text style={looks.note}>{copy.showcaseTotal}</Text>
        <MovingNumber effect="roll" style={looks.amount}>
          {totalText}
        </MovingNumber>
      </View>
    </ShowcaseSheet>
  )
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
