import copy from '@/copy/marketing-footers.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingFootersPreview } from '@/pages/marketing-footers-preview'
import { MarketingFootersShowcase } from '@/pages/marketing-footers-showcase'

export function MarketingFootersPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-footers"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingFootersShowcase />}
      title={copy.title}
    >
      <MarketingFootersPreview />
    </ComponentPage>
  )
}
