import copy from '@/copy/scatter-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { ScatterChartPreview } from '@/pages/scatter-chart-preview'
import { ScatterChartShowcase } from '@/pages/scatter-chart-showcase'

export function ScatterChartPage() {
  return (
    <ComponentPage
      description={copy.description}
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
