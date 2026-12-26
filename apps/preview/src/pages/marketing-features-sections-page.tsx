import copy from '@/copy/marketing-features-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingFeaturesSectionsPreview } from '@/pages/marketing-features-sections-preview'
import { MarketingFeaturesSectionsShowcase } from '@/pages/marketing-features-sections-showcase'

export function MarketingFeaturesSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-features-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingFeaturesSectionsShowcase />}
      title={copy.title}
    >
      <MarketingFeaturesSectionsPreview />
    </ComponentPage>
  )
}
