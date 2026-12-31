// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/order-summary.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { orderSummaryPlayground } from '@/docs/playgrounds/shop/order-summary'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { OrderSummaryExamples } from '@/examples/shop/order-summary-examples'
import { OrderSummaryShowcase } from '@/examples/shop/order-summary-showcase'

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
