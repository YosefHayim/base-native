import copy from '@/copy/radar-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { RadarChartPreview } from '@/pages/radar-chart-preview'
import { RadarChartShowcase } from '@/pages/radar-chart-showcase'

export function RadarChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/radar-chart"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RadarChartShowcase />}
      title={copy.title}
    >
      <RadarChartPreview />
    </ComponentPage>
  )
}
