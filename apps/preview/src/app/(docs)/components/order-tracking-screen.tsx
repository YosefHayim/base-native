import copy from '@/copy/order-tracking-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { orderTrackingScreenPlayground } from '@/docs/playgrounds/order-tracking-screen'
import { describeWords } from '@/docs/screen-words'
import { ShopPhone } from '@/docs/shop-phone'
import { OrderTrackingScreenExamples } from '@/pages/order-tracking-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/order-tracking-screen',
    copy.description,
  )
}

export default function OrderTrackingScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={orderTrackingScreenPlayground}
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
      <OrderTrackingScreenExamples />
    </ComponentPage>
  )
}
