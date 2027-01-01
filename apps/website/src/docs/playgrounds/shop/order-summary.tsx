import { CouponField } from 'touchmade/coupon-field'
import { OrderSummary } from 'touchmade/order-summary'

import copy from '@/copy/order-summary.json'

import { createPlayground } from '@/docs/playground-section/playground'

const stageWidth = { width: 320 }

export const orderSummaryPlayground = createPlayground({
  control: OrderSummary,
  apiRows: copy.api,
  otherKitParts: [CouponField],
  importsByPath: {
    'touchmade/order-summary': { OrderSummary },
  },
  start: (
    <OrderSummary
      currency="USD"
      defaultOpen
      delivery={600}
      discounts={[{ id: 'clay', label: copy.couponCode, savings: 1980 }]}
      folding="always"
      lines={copy.lines}
      locale={copy.locale}
      numberEffect="roll"
      style={stageWidth}
      tax={945}
    />
  ),
  leavesOut: ['children', 'open'],
  kinds: {
    currency: { type: 'choice', choices: ['USD', 'EUR', 'JPY', 'INR'] },
    locale: { type: 'choice', choices: ['en-US', 'de-DE', 'fr-FR', 'en-IN'] },
    delivery: { type: 'number', least: 0, most: 3000, step: 100 },
    tax: { type: 'number', least: 0, most: 3000, step: 5 },
  },
  dataTypes: { lines: 'OrderLine[]', discounts: 'OrderDiscount[]' },
})
