import copy from '@/copy/marketing-metrics-sections.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingMetricsSectionsPreview } from '@/pages/marketing-metrics-sections-preview'

export function MarketingMetricsSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-metrics-sections"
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
      <MarketingMetricsSectionsPreview />
    </ComponentPage>
  )
}
