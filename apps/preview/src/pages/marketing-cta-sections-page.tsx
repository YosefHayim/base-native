import copy from '@/copy/marketing-cta-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingCtaSectionsPreview } from '@/pages/marketing-cta-sections-preview'

export function MarketingCtaSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-cta-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingCtaSectionsPreview />
    </ComponentPage>
  )
}
