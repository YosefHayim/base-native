// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ScatterChartExamples } from '@/components/charts/scatter-chart/examples'
import { scatterChartPlayground } from '@/components/charts/scatter-chart/playground'
import { ScatterChartShowcase } from '@/components/charts/scatter-chart/showcase'
import copy from '@/components/charts/scatter-chart/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
