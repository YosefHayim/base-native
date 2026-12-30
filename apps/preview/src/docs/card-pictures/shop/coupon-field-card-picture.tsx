import { StyleSheet } from 'react-native'
import { CouponField } from 'touchmade/coupon-field'

import copy from '@/copy/coupon-field.json'
import { checkPotteryCode } from '@/examples/shop/coupon-field-shop'

const appliedCoupon = { code: copy.workingCode, savings: 1980 }

export function CouponFieldCardPicture() {
  return (
    <CouponField
      currency="USD"
      defaultValue={appliedCoupon}
      entrance="none"
      locale={copy.locale}
      style={styles.field}
      onCheck={checkPotteryCode}
    />
  )
}

const styles = StyleSheet.create({
  field: {
    width: 232,
    alignSelf: 'center',
  },
})
