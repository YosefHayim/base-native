import copy from '@/copy/metric.json'
import { ComponentPage } from '@/docs/component-page'
import { MetricPreview } from '@/pages/metric-preview'

export function MetricPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/metric"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MetricPreview />
    </ComponentPage>
  )
}
