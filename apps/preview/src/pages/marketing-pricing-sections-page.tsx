import copy from '@/copy/marketing-pricing-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingPricingSectionsPreview } from '@/pages/marketing-pricing-sections-preview'
import { MarketingPricingSectionsShowcase } from '@/pages/marketing-pricing-sections-showcase'

export function MarketingPricingSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-pricing-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingPricingSectionsShowcase />}
      title={copy.title}
    >
      <MarketingPricingSectionsPreview />
    </ComponentPage>
  )
}
