import copy from '@/copy/order-tracking-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { orderTrackingScreenPlayground } from '@/docs/playgrounds/order-tracking-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { BuyingFlow } from './buying-flow'
import { OrderTrackingScreenPreview } from './order-tracking-screen-preview'

export function OrderTrackingScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={orderTrackingScreenPlayground}
      previewPath="/preview/order-tracking-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('OrderTrackingWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <BuyingFlow startsAt="tracking" />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <OrderTrackingScreenPreview />
    </ComponentPage>
  )
}
