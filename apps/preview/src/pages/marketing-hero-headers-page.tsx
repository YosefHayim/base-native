import copy from '@/copy/marketing-hero-headers.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingHeroHeadersPreview } from '@/pages/marketing-hero-headers-preview'

export function MarketingHeroHeadersPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-hero-headers"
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
      <MarketingHeroHeadersPreview />
    </ComponentPage>
  )
}
