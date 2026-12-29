import copy from '@/copy/metric.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { metricPlayground } from '@/docs/playgrounds/metric'
import { MetricPreview } from '@/pages/metric-preview'
import { MetricShowcase } from '@/pages/metric-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/metric',
    copy.description,
  )
}

export default function MetricPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={metricPlayground}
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
