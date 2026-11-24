import copy from '@/copy/chart.json'
import { ComponentPage } from '@/docs/component-page'
import { ChartPreview } from '@/pages/chart-preview'

export function ChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/chart"
      title={copy.title}
    >
      <ChartPreview />
    </ComponentPage>
  )
}
