import copy from '@/copy/marketing-pricing-pages.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingPricingPagesPreview } from '@/pages/marketing-pricing-pages-preview'

export function MarketingPricingPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-pricing-pages"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <MarketingPricingPagesPreview />
    </ComponentPage>
  )
}
