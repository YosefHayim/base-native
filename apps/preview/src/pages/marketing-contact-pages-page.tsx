import copy from '@/copy/marketing-contact-pages.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingContactPagesPreview } from '@/pages/marketing-contact-pages-preview'

export function MarketingContactPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-contact-pages"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingContactPagesPreview />
    </ComponentPage>
  )
}
