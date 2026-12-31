// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/tide-chart.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tideChartPlayground } from '@/docs/playgrounds/charts/tide-chart'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TideChartExamples } from '@/examples/charts/tide-chart-examples'
import { TideChartShowcase } from '@/examples/charts/tide-chart-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/tide-chart',
    copy.description,
  )
}

export default function TideChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tideChartPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TideChartShowcase />}
      title={copy.title}
    >
      <TideChartExamples />
    </ComponentPage>
  )
}
