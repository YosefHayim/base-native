import copy from '@/copy/marketing-hero-headers.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingHeroHeadersPreview } from '@/pages/marketing-hero-headers-preview'

export function MarketingHeroHeadersPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-hero-headers"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingHeroHeadersPreview />
    </ComponentPage>
  )
}
