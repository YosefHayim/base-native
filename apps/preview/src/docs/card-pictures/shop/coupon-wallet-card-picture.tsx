import { CouponWallet } from 'touchmade/coupon-wallet'

import copy from '@/copy/coupon-wallet.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import {
  couponDay,
  delivery,
  kitchen,
} from '@/examples/shop/coupon-wallet-shop'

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
