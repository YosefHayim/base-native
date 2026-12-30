import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Stepper } from 'touchmade/stepper'

import copy from '@/copy/stepper.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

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
      <View style={styles.words}>
        <Text style={styles.shop}>{copy.showcaseShop}</Text>
        <Text style={styles.line}>{copy.showcasePickup}</Text>
      </View>

      <View style={styles.order}>
        <View style={styles.words}>
          <Text style={styles.name}>{copy.showcaseBread}</Text>
          <Text style={styles.line}>{copy.showcaseBreadPrice}</Text>
        </View>
        <Stepper
          value={loafCount}
          entrance="none"
          max={MOST_LOAVES}
          onValueChange={setLoafCount}
        />
      </View>

      <View style={styles.order}>
        <View style={styles.words}>
          <Text style={styles.name}>{copy.showcaseBun}</Text>
          <Text style={styles.line}>{copy.showcaseBunPrice}</Text>
        </View>
        <Stepper
          value={bunCount}
          entrance="none"
          max={MOST_BUNS}
          onValueChange={setBunCount}
        />
      </View>

      <View style={styles.total}>
        <Text style={styles.shop}>{copy.showcaseTotal}</Text>
        <Text style={styles.shop}>{totalLabel}</Text>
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

const styles = StyleSheet.create({
  words: {
    flexShrink: 1,
    gap: 4,
  },
  shop: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  order: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  total: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
})
