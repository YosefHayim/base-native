import copy from '@/copy/marketing-landing-pages.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingLandingPagesPreview } from '@/pages/marketing-landing-pages-preview'

export function MarketingLandingPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-landing-pages"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingLandingPagesPreview />
    </ComponentPage>
  )
}
