import copy from '@/copy/marketing-cta-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingCtaSectionsPreview } from '@/pages/marketing-cta-sections-preview'
import { MarketingCtaSectionsShowcase } from '@/pages/marketing-cta-sections-showcase'

export function MarketingCtaSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-cta-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingCtaSectionsShowcase />}
      title={copy.title}
    >
      <MarketingCtaSectionsPreview />
    </ComponentPage>
  )
}
