import copy from '@/copy/waterfall-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { waterfallChartPlayground } from '@/docs/playgrounds/waterfall-chart'
import { WaterfallChartExamples } from '@/pages/waterfall-chart-examples'
import { WaterfallChartShowcase } from '@/pages/waterfall-chart-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/waterfall-chart',
    copy.description,
  )
}

export default function WaterfallChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={waterfallChartPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WaterfallChartShowcase />}
      title={copy.title}
    >
      <WaterfallChartExamples />
    </ComponentPage>
  )
}
