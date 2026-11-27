import copy from '@/copy/marketing-legal-pages.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingLegalPagesPreview } from '@/pages/marketing-legal-pages-preview'

export function MarketingLegalPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-legal-pages"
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
      <MarketingLegalPagesPreview />
    </ComponentPage>
  )
}
