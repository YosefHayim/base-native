// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/scatter-chart.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { scatterChartPlayground } from '@/docs/playgrounds/charts/scatter-chart'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ScatterChartExamples } from '@/examples/charts/scatter-chart-examples'
import { ScatterChartShowcase } from '@/examples/charts/scatter-chart-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/scatter-chart',
    copy.description,
  )
}

export default function ScatterChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={scatterChartPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScatterChartShowcase />}
      title={copy.title}
    >
      <ScatterChartExamples />
    </ComponentPage>
  )
}
