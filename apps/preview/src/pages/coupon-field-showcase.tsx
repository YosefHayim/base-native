import { type Coupon, CouponField } from 'base-native/coupon-field'
import { design } from 'base-native/design'
import { MovingNumber } from 'base-native/moving-number'
import { writeMoney } from 'base-native/order-summary'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/coupon-field.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.note}>{copy.showcaseNote}</Text>
      </View>

      <View style={looks.field}>
        <CouponField
          currency="USD"
          defaultOpen
          entrance="none"
          locale={copy.locale}
          value={coupon}
          onCheck={checkPotteryCode}
          onValueChange={setCoupon}
        />
        <Text style={looks.hint}>{`${copy.showcaseTry}: ${codesToTry}`}</Text>
      </View>

      <View style={looks.total}>
        <Text style={looks.note}>{copy.showcaseTotal}</Text>
        <MovingNumber effect="roll" style={looks.amount}>
          {writeMoney({ cents, currency: 'USD', locale: copy.locale })}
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
