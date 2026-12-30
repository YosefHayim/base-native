// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/radar-chart.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { radarChartPlayground } from '@/docs/playgrounds/charts/radar-chart'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { RadarChartExamples } from '@/examples/charts/radar-chart-examples'
import { RadarChartShowcase } from '@/examples/charts/radar-chart-showcase'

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
