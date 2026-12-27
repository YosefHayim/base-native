import { OrderSummary } from 'base-native/order-summary'

import copy from '@/copy/order-summary.json'
import { potteryLines } from '@/pages/order-summary-products'

import { FittedSample } from './sample-frame'

export function OrderSummarySample() {
  return (
    <FittedSample sampleHeight={322} sampleWidth={300}>
      <OrderSummary
        currency="USD"
        delivery={0}
        entrance="none"
        folding="never"
        lines={potteryLines.slice(0, 2)}
        locale={copy.locale}
        title={copy.sampleLabel}
      />
    </FittedSample>
  )
}
