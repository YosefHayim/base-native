import copy from '@/copy/radar-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { radarChartPlayground } from '@/docs/playgrounds/radar-chart'
import { RadarChartExamples } from '@/pages/radar-chart-examples'
import { RadarChartShowcase } from '@/pages/radar-chart-showcase'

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
