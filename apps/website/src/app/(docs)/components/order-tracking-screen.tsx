import { OrderTrackingScreenExamples } from '@/components/screens/order-tracking-screen/examples'
import { orderTrackingScreenPlayground } from '@/components/screens/order-tracking-screen/playground'
import copy from '@/components/screens/order-tracking-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ShopPhone } from '@/docs/stages/shop-phone'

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
