import copy from '@/copy/marketing-banners.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingBannersPreview } from '@/pages/marketing-banners-preview'
import { MarketingBannersShowcase } from '@/pages/marketing-banners-showcase'

export function MarketingBannersPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-banners"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingBannersShowcase />}
      title={copy.title}
    >
      <MarketingBannersPreview />
    </ComponentPage>
  )
}
