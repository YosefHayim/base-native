// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/waterfall-chart.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { waterfallChartPlayground } from '@/docs/playgrounds/charts/waterfall-chart'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { WaterfallChartExamples } from '@/examples/charts/waterfall-chart-examples'
import { WaterfallChartShowcase } from '@/examples/charts/waterfall-chart-showcase'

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
