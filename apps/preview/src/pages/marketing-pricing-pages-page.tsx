import copy from '@/copy/marketing-pricing-pages.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingPricingPagesPreview } from '@/pages/marketing-pricing-pages-preview'

export function MarketingPricingPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-pricing-pages"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingPricingPagesPreview />
    </ComponentPage>
  )
}
