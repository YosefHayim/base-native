import copy from '@/copy/pie-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { PieChartPreview } from '@/pages/pie-chart-preview'
import { PieChartShowcase } from '@/pages/pie-chart-showcase'

export function PieChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/pie-chart"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PieChartShowcase />}
      title={copy.title}
    >
      <PieChartPreview />
    </ComponentPage>
  )
}
