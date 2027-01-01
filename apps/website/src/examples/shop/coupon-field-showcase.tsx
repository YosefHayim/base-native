import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { type Coupon, CouponField } from 'touchmade/coupon-field'
import { design } from 'touchmade/design'
import { writeMoney } from 'touchmade/order-summary'
import { MovingNumber } from 'touchmade/parts/moving-number'

import copy from '@/copy/coupon-field.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import { checkPotteryCode } from './coupon-field-shop'

const ORDER_CENTS = 13200

const codesToTry = [copy.workingCode, copy.endedCode, copy.largeCode].join(', ')

export function CouponFieldShowcase() {
  const [coupon, setCoupon] = useState<Coupon | null>(null)

  let cents = ORDER_CENTS

  if (coupon != null) {
    cents -= coupon.savings
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.note}>{copy.showcaseNote}</Text>
      </View>

      <View style={styles.field}>
        <CouponField
          currency="USD"
          defaultOpen
          entrance="none"
          locale={copy.locale}
          value={coupon}
          onCheck={checkPotteryCode}
          onValueChange={setCoupon}
        />
        <Text style={styles.hint}>{`${copy.showcaseTry}: ${codesToTry}`}</Text>
      </View>

      <View style={styles.total}>
        <Text style={styles.note}>{copy.showcaseTotal}</Text>
        <MovingNumber effect="roll" style={styles.amount}>
          {writeMoney({ cents, currency: 'USD', locale: copy.locale })}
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
  field: {
    gap: 8,
  },
  hint: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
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
