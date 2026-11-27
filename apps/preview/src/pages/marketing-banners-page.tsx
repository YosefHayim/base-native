import copy from '@/copy/marketing-banners.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingBannersPreview } from '@/pages/marketing-banners-preview'

export function MarketingBannersPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-banners"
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
      <MarketingBannersPreview />
    </ComponentPage>
  )
}
