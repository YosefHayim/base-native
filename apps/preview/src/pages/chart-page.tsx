import { ComponentPage } from '@/docs/component-page'
import { ChartPreview } from '@/pages/chart-preview'

import copy from '@/copy/chart.json'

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
