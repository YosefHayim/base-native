import copy from '@/copy/metric.json'
import { ComponentPage } from '@/docs/component-page'
import { metricPlayground } from '@/docs/playgrounds/metric'
import { MetricPreview } from '@/pages/metric-preview'
import { MetricShowcase } from '@/pages/metric-showcase'

export function MetricPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={metricPlayground}
      previewPath="/preview/metric"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MetricShowcase />}
      title={copy.title}
    >
      <MetricPreview />
    </ComponentPage>
  )
}
