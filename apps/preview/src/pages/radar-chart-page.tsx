import copy from '@/copy/radar-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { RadarChartPreview } from '@/pages/radar-chart-preview'

export function RadarChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/radar-chart"
      title={copy.title}
    >
      <RadarChartPreview />
    </ComponentPage>
  )
}
