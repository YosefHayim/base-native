import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { BuyBar } from 'touchmade/buy-bar'
import { design } from 'touchmade/design'

import copy from '@/copy/buy-bar.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'

export function BuyBarShowcase() {
  const [amountInCart, setAmountInCart] = useState(0)

  async function addToCart(amount: number) {
    await waitLikeANetwork()
    setAmountInCart(amountInCart + amount)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.name}>{copy.productName}</Text>
        <Text style={styles.note}>{copy.productNote}</Text>
      </View>

      <BuyBar
        amountInCart={amountInCart}
        currency="USD"
        entrance="none"
        inStock={12}
        limitPerCustomer={4}
        locale={copy.locale}
        price={3800}
        priceBefore={4800}
        style={styles.bar}
        onBuy={addToCart}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  words: {
    gap: 6,
  },
  name: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  // It reaches from edge to edge, as it does on a phone.
  bar: {
    marginHorizontal: -18,
    marginBottom: -12,
  },
})
