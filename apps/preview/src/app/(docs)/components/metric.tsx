import copy from '@/copy/metric.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { metricPlayground } from '@/docs/playgrounds/lists-and-tables/metric'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MetricExamples } from '@/examples/lists-and-tables/metric-examples'
import { MetricShowcase } from '@/examples/lists-and-tables/metric-showcase'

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
      <MetricExamples />
    </ComponentPage>
  )
}
