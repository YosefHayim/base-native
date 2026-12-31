// Written by `pnpm --filter preview facts`. Take this line out to change the page by hand.
import copy from '@/copy/chart.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { chartPlayground } from '@/docs/playgrounds/charts/chart'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ChartExamples } from '@/examples/charts/chart-examples'
import { ChartShowcase } from '@/examples/charts/chart-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/chart', copy.description)
}

export default function ChartPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={chartPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ChartShowcase />}
      title={copy.title}
    >
      <ChartExamples />
    </ComponentPage>
  )
}
