import { CouponWallet } from 'touchmade/coupon-wallet'
import { Stepper } from 'touchmade/stepper'

import copy from '@/copy/coupon-wallet.json'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import {
  couponDay,
  delivery,
  kitchen,
  winter,
} from '@/examples/shop/coupon-wallet-shop'

const stageWidth = { width: 340 }

export const couponWalletPlayground = createPlayground({
  control: CouponWallet,
  apiRows: copy.api,
  otherKitParts: [Stepper],
  importsByPath: {
    'touchmade/coupon-wallet': { CouponWallet },
  },
  start: (
    <CouponWallet
      coupons={[kitchen, delivery, winter]}
      currency="USD"
      locale={copy.locale}
      orderTotal={6400}
      style={stageWidth}
      today={couponDay}
      value={['kitchen']}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['value', 'defaultValue', 'canCombine'],
  kinds: {
    orderTotal: { type: 'number', least: 0, most: 10000, step: 200 },
    currency: { type: 'choice', choices: ['USD', 'EUR', 'JPY', 'INR'] },
    locale: { type: 'choice', choices: ['en-US', 'de-DE', 'fr-FR', 'en-IN'] },
  },
  dataTypes: { coupons: 'WalletCoupon[]', value: 'string[]' },
})
