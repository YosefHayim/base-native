// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { OrderSummaryExamples } from '@/components/shop/order-summary/examples'
import { orderSummaryPlayground } from '@/components/shop/order-summary/playground'
import { OrderSummaryShowcase } from '@/components/shop/order-summary/showcase'
import copy from '@/components/shop/order-summary/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/order-summary',
    copy.description,
  )
}

export default function OrderSummaryPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={orderSummaryPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<OrderSummaryShowcase />}
      title={copy.title}
    >
      <OrderSummaryExamples />
    </ComponentPage>
  )
}
