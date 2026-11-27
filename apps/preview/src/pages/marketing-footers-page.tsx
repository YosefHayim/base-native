import copy from '@/copy/marketing-footers.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingFootersPreview } from '@/pages/marketing-footers-preview'

export function MarketingFootersPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-footers"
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
      <MarketingFootersPreview />
    </ComponentPage>
  )
}
