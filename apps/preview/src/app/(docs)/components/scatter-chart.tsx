import copy from '@/copy/scatter-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { scatterChartPlayground } from '@/docs/playgrounds/scatter-chart'
import { ScatterChartExamples } from '@/pages/scatter-chart-examples'
import { ScatterChartShowcase } from '@/pages/scatter-chart-showcase'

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
