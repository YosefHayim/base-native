import { Button } from 'base-native/button'
import { Stepper } from 'base-native/stepper'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/stepper.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const BREAD_PRICE = 7.5
const BUN_PRICE = 4
const USUAL_LOAVES = 1
const USUAL_BUNS = 4
const MOST_LOAVES = 6
const MOST_BUNS = 12

export function StepperShowcase() {
  const [loafCount, setLoafCount] = useState(USUAL_LOAVES)
  const [bunCount, setBunCount] = useState(USUAL_BUNS)

  function restoreUsualOrder() {
    setLoafCount(USUAL_LOAVES)
    setBunCount(USUAL_BUNS)
  }

  const total = loafCount * BREAD_PRICE + bunCount * BUN_PRICE
  const totalLabel = `$${total.toFixed(2)}`

  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.shop}>{copy.showcaseShop}</Text>
        <Text style={looks.line}>{copy.showcasePickup}</Text>
      </View>

      <View style={looks.order}>
        <View style={looks.words}>
          <Text style={looks.name}>{copy.showcaseBread}</Text>
          <Text style={looks.line}>{copy.showcaseBreadPrice}</Text>
        </View>
        <Stepper
          amount={loafCount}
          entrance="none"
          mostAmount={MOST_LOAVES}
          onChangeAmount={setLoafCount}
        />
      </View>

      <View style={looks.order}>
        <View style={looks.words}>
          <Text style={looks.name}>{copy.showcaseBun}</Text>
          <Text style={looks.line}>{copy.showcaseBunPrice}</Text>
        </View>
        <Stepper
          amount={bunCount}
          entrance="none"
          mostAmount={MOST_BUNS}
          onChangeAmount={setBunCount}
        />
      </View>

      <View style={looks.total}>
        <Text style={looks.shop}>{copy.showcaseTotal}</Text>
        <Text style={looks.shop}>{totalLabel}</Text>
      </View>

      <Button
        entrance="none"
        label={copy.showcaseReset}
        variant="secondary"
        onPress={restoreUsualOrder}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  words: {
    flexShrink: 1,
    gap: 4,
  },
  shop: {
    color: theme.foreground,
    fontSize: 18,
    fontWeight: '600',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 14,
  },
  order: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  name: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  total: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
})
