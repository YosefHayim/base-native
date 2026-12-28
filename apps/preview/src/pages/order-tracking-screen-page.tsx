import copy from '@/copy/order-tracking-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { describeWords } from '@/docs/screen-words'
import { ShopPhone } from '@/docs/shop-phone'

import { OrderTrackingScreenPreview } from './order-tracking-screen-preview'

export function OrderTrackingScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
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
      showcase={<ShopPhone startsAt="tracking" />}
      title={copy.title}
    >
      <OrderTrackingScreenPreview />
    </ComponentPage>
  )
}
