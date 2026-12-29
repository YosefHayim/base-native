import copy from '@/copy/order-summary.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { orderSummaryPlayground } from '@/docs/playgrounds/order-summary'
import { OrderSummaryExamples } from '@/pages/order-summary-examples'
import { OrderSummaryShowcase } from '@/pages/order-summary-showcase'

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
