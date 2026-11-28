import copy from '@/copy/marketing-about-pages.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingAboutPagesPreview } from '@/pages/marketing-about-pages-preview'

export function MarketingAboutPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-about-pages"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingAboutPagesPreview />
    </ComponentPage>
  )
}
