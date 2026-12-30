import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { type Coupon, CouponField } from 'touchmade/coupon-field'
import { design } from 'touchmade/design'
import {
  type OrderAmounts,
  type OrderDiscount,
  OrderSummary,
  readOrderTotal,
  writeMoney,
} from 'touchmade/order-summary'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/order-summary.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'

import { checkPotteryCode } from './coupon-field-shop'
import { potteryLines } from './order-summary-products'

const DELIVERY_CENTS: Readonly<Record<string, number>> = {
  standard: 600,
  tomorrow: 1400,
}

export function OrderSummaryShowcase() {
  const [coupon, setCoupon] = useState<Coupon | null>(null)
  const [speed, setSpeed] = useState('standard')
  const [status, setStatus] = useState<ButtonStatus>('idle')

  const discounts: OrderDiscount[] = []

  if (coupon != null) {
    discounts.push({
      id: 'coupon',
      label: coupon.code,
      savings: coupon.savings,
    })
  }

  const order: OrderAmounts = {
    lines: potteryLines,
    discounts,
    delivery: DELIVERY_CENTS[speed] ?? 0,
  }
  const total = writeMoney({
    cents: readOrderTotal(order),
    currency: 'USD',
    locale: copy.locale,
  })

  function changeSpeed(nextSpeed: string) {
    if (nextSpeed != '') {
      setSpeed(nextSpeed)
    }
  }

  async function pay() {
    setStatus('loading')
    await waitLikeANetwork()
    setStatus('done')
  }

  return (
    <ShowcaseSheet>
      <OrderSummary
        {...order}
        currency="USD"
        defaultOpen
        entrance="none"
        folding="always"
        locale={copy.locale}
        numberEffect="roll"
        variant="ghost"
      >
        <CouponField
          currency="USD"
          entrance="none"
          locale={copy.locale}
          value={coupon}
          onCheck={checkPotteryCode}
          onValueChange={setCoupon}
        />
      </OrderSummary>

      <View style={styles.delivery}>
        <Text style={styles.question}>{copy.deliveryLabel}</Text>
        <ToggleGroup
          entrance="none"
          size="sm"
          type="single"
          value={speed}
          variant="outline"
          onValueChange={changeSpeed}
        >
          <ToggleGroupItem value="standard">{copy.standard}</ToggleGroupItem>
          <ToggleGroupItem value="tomorrow">{copy.tomorrow}</ToggleGroupItem>
        </ToggleGroup>
      </View>

      <StatusButton
        words={{ finished: copy.paid }}
        entrance="none"
        label={`${copy.pay} ${total}`}
        size="lg"
        status={status}
        onPress={pay}
        onStatusChange={setStatus}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  delivery: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  question: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
})
