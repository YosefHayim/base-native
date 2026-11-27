import copy from '@/copy/marketing-features-sections.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import {
  MarketingFeaturesSectionsPreview,
} from '@/pages/marketing-features-sections-preview'

export function MarketingFeaturesSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-features-sections"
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
      <MarketingFeaturesSectionsPreview />
    </ComponentPage>
  )
}
