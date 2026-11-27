import copy from '@/copy/marketing-landing-pages.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import {
  MarketingLandingPagesPreview,
} from '@/pages/marketing-landing-pages-preview'

export function MarketingLandingPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-landing-pages"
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
      <MarketingLandingPagesPreview />
    </ComponentPage>
  )
}
