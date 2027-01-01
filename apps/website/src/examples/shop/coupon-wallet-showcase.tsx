import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CouponWallet } from 'touchmade/coupon-wallet'
import { design } from 'touchmade/design'
import { writeMoney } from 'touchmade/order-summary'
import { MovingNumber } from 'touchmade/parts/moving-number'
import { Stepper } from 'touchmade/stepper'

import copy from '@/copy/coupon-wallet.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import {
  couponDay,
  delivery,
  goesWithDelivery,
  kitchen,
  spring,
  welcome,
} from './coupon-wallet-shop'

const BOWL_CENTS = 1900

// Fewer bowls make the order too small for the kitchen coupon.
export function CouponWalletShowcase() {
  const [bowls, setBowls] = useState(3)
  const orderTotal = bowls * BOWL_CENTS

  return (
    <ShowcaseSheet>
      <View style={styles.order}>
        <View>
          <Text style={styles.label}>{copy.orderLabel}</Text>
          <MovingNumber style={styles.amount}>
            {writeMoney({
              cents: orderTotal,
              currency: 'USD',
              locale: copy.locale,
            })}
          </MovingNumber>
        </View>

        <Stepper
          entrance="none"
          max={6}
          min={1}
          value={bowls}
          onValueChange={setBowls}
        />
      </View>

      <CouponWallet
        canCombine={goesWithDelivery}
        coupons={[kitchen, welcome, delivery, spring]}
        currency="USD"
        defaultValue={[delivery.id]}
        entrance="none"
        locale={copy.locale}
        orderTotal={orderTotal}
        today={couponDay}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  order: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  amount: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    lineHeight: 26,
  },
})
