import copy from '@/copy/order-summary.json'
import { ComponentPage } from '@/docs/component-page'
import { orderSummaryPlayground } from '@/docs/playgrounds/order-summary'
import { OrderSummaryPreview } from '@/pages/order-summary-preview'
import { OrderSummaryShowcase } from '@/pages/order-summary-showcase'

export function OrderSummaryPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={orderSummaryPlayground}
      previewPath="/preview/order-summary"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<OrderSummaryShowcase />}
      title={copy.title}
    >
      <OrderSummaryPreview />
    </ComponentPage>
  )
}
