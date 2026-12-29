import { CouponWallet } from 'touchmade/coupon-wallet'

import copy from '@/copy/coupon-wallet.json'
import { couponDay, delivery, kitchen } from '@/pages/coupon-wallet-shop'

import { FittedCardPicture } from './card-picture-frame'

export function CouponWalletCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={196} cardPictureWidth={320}>
      <CouponWallet
        coupons={[kitchen, delivery]}
        currency="USD"
        defaultValue={[kitchen.id]}
        entrance="none"
        locale={copy.locale}
        today={couponDay}
      />
    </FittedCardPicture>
  )
}
