import copy from '@/copy/order-tracking-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { orderTrackingScreenPlayground } from '@/docs/playgrounds/screens/order-tracking-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ShopPhone } from '@/docs/stages/shop-phone'
import { OrderTrackingScreenExamples } from '@/examples/screens/order-tracking-screen-examples'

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
