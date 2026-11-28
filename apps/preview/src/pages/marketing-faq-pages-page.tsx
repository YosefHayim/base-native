import copy from '@/copy/marketing-faq-pages.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingFaqPagesPreview } from '@/pages/marketing-faq-pages-preview'

export function MarketingFaqPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-faq-pages"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingFaqPagesPreview />
    </ComponentPage>
  )
}
