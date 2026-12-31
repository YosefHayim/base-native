// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/metric.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { metricPlayground } from '@/docs/playgrounds/charts/metric'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MetricExamples } from '@/examples/charts/metric-examples'
import { MetricShowcase } from '@/examples/charts/metric-showcase'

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
