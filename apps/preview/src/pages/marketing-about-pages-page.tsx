import copy from '@/copy/marketing-about-pages.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingAboutPagesPreview } from '@/pages/marketing-about-pages-preview'

export function MarketingAboutPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-about-pages"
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
      <MarketingAboutPagesPreview />
    </ComponentPage>
  )
}
