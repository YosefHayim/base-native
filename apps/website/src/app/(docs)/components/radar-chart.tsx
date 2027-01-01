// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { RadarChartExamples } from '@/components/charts/radar-chart/examples'
import { radarChartPlayground } from '@/components/charts/radar-chart/playground'
import { RadarChartShowcase } from '@/components/charts/radar-chart/showcase'
import copy from '@/components/charts/radar-chart/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/radar-chart',
    copy.description,
  )
}

export default function RadarChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={radarChartPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RadarChartShowcase />}
      title={copy.title}
    >
      <RadarChartExamples />
    </ComponentPage>
  )
}
