import { CouponWallet } from 'touchmade/coupon-wallet'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { couponDay, delivery, kitchen } from './shop'
import copy from './words.json'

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
