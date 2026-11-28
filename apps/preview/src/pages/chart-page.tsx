import copy from '@/copy/chart.json'
import { ComponentPage } from '@/docs/component-page'
import { ChartPreview } from '@/pages/chart-preview'

export function ChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/chart"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ChartPreview />
    </ComponentPage>
  )
}
