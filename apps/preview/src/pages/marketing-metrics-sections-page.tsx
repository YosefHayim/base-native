import copy from '@/copy/marketing-metrics-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingMetricsSectionsPreview } from '@/pages/marketing-metrics-sections-preview'

export function MarketingMetricsSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-metrics-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingMetricsSectionsPreview />
    </ComponentPage>
  )
}
