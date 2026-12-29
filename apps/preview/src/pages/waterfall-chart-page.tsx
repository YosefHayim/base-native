import copy from '@/copy/waterfall-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { waterfallChartPlayground } from '@/docs/playgrounds/waterfall-chart'
import { WaterfallChartPreview } from '@/pages/waterfall-chart-preview'
import { WaterfallChartShowcase } from '@/pages/waterfall-chart-showcase'

export function WaterfallChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={waterfallChartPlayground}
      previewPath="/preview/waterfall-chart"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WaterfallChartShowcase />}
      title={copy.title}
    >
      <WaterfallChartPreview />
    </ComponentPage>
  )
}
