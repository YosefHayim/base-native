import { CouponWallet } from 'touchmade/coupon-wallet'

import copy from '@/copy/coupon-wallet.json'
import { couponDay, delivery, kitchen } from '@/pages/coupon-wallet-shop'

import { FittedSample } from './sample-frame'

export function CouponWalletSample() {
  return (
    <FittedSample sampleHeight={196} sampleWidth={320}>
      <CouponWallet
        coupons={[kitchen, delivery]}
        currency="USD"
        defaultValue={[kitchen.id]}
        entrance="none"
        locale={copy.locale}
        today={couponDay}
      />
    </FittedSample>
  )
}
