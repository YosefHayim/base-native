// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MetricExamples } from '@/components/charts/metric/examples'
import { metricPlayground } from '@/components/charts/metric/playground'
import { MetricShowcase } from '@/components/charts/metric/showcase'
import copy from '@/components/charts/metric/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
