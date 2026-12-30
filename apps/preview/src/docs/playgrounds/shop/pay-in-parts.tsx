import { PayInParts } from 'touchmade/pay-in-parts'

import copy from '@/copy/pay-in-parts.json'
import { createPlayground } from '@/docs/playground-section/playground'
import { onePaid, planDay } from '@/examples/shop/pay-in-parts-plans'

const stageWidth = { width: 340, maxWidth: '100%' } as const

function leavePayPress() {}

export const payInPartsPlayground = createPlayground({
  control: PayInParts,
  apiRows: copy.api,
  importsByPath: { 'touchmade/pay-in-parts': { PayInParts } },
  start: (
    <PayInParts
      currency="USD"
      locale={copy.locale}
      payments={onePaid}
      style={stageWidth}
      today={planDay}
      onPay={leavePayPress}
    />
  ),
  kinds: {
    currency: { type: 'choice', choices: ['USD', 'EUR', 'JPY', 'INR'] },
    locale: { type: 'choice', choices: ['en-US', 'de-DE', 'fr-FR', 'en-IN'] },
  },
  dataTypes: { payments: 'PlanPayment[]' },
})
