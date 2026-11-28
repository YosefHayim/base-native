import copy from '@/copy/marketing-error-pages.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingErrorPagesPreview } from '@/pages/marketing-error-pages-preview'

export function MarketingErrorPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-error-pages"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingErrorPagesPreview />
    </ComponentPage>
  )
}
