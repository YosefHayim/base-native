import copy from '@/copy/marketing-legal-pages.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingLegalPagesPreview } from '@/pages/marketing-legal-pages-preview'

export function MarketingLegalPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-legal-pages"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingLegalPagesPreview />
    </ComponentPage>
  )
}
