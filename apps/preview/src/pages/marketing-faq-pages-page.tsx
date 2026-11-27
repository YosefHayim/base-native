import copy from '@/copy/marketing-faq-pages.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingFaqPagesPreview } from '@/pages/marketing-faq-pages-preview'

export function MarketingFaqPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-faq-pages"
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
      <MarketingFaqPagesPreview />
    </ComponentPage>
  )
}
