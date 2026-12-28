import copy from '@/copy/chart.json'
import { ComponentPage } from '@/docs/component-page'
import { chartPlayground } from '@/docs/playgrounds/chart'
import { ChartPreview } from '@/pages/chart-preview'
import { ChartShowcase } from '@/pages/chart-showcase'

export function ChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={chartPlayground}
      previewPath="/preview/chart"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ChartShowcase />}
      title={copy.title}
    >
      <ChartPreview />
    </ComponentPage>
  )
}
