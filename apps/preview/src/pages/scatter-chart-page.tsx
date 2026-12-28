import copy from '@/copy/scatter-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { scatterChartPlayground } from '@/docs/playgrounds/scatter-chart'
import { ScatterChartPreview } from '@/pages/scatter-chart-preview'
import { ScatterChartShowcase } from '@/pages/scatter-chart-showcase'

export function ScatterChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={scatterChartPlayground}
      previewPath="/preview/scatter-chart"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScatterChartShowcase />}
      title={copy.title}
    >
      <ScatterChartPreview />
    </ComponentPage>
  )
}
