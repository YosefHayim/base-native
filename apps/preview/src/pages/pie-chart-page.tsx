import copy from '@/copy/pie-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { PieChartPreview } from '@/pages/pie-chart-preview'

export function PieChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/pie-chart"
      title={copy.title}
    >
      <PieChartPreview />
    </ComponentPage>
  )
}
