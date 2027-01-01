// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { WaterfallChartExamples } from '@/components/charts/waterfall-chart/examples'
import { waterfallChartPlayground } from '@/components/charts/waterfall-chart/playground'
import { WaterfallChartShowcase } from '@/components/charts/waterfall-chart/showcase'
import copy from '@/components/charts/waterfall-chart/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
