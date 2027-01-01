import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { NumberField } from 'touchmade/number-field'
import { MovingNumber } from 'touchmade/parts/moving-number'

import copy from '@/copy/number-field.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.note}>{copy.showcaseNote}</Text>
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

      <View style={styles.total}>
        <Text style={styles.note}>{copy.showcaseTotal}</Text>
        <MovingNumber effect="roll" style={styles.amount}>
          {totalText}
        </MovingNumber>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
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
