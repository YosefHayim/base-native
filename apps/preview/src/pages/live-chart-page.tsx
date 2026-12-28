import copy from '@/copy/live-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { LiveChartPreview } from '@/pages/live-chart-preview'
import { LiveChartShowcase } from '@/pages/live-chart-showcase'

export function LiveChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/live-chart"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LiveChartShowcase />}
      title={copy.title}
    >
      <LiveChartPreview />
    </ComponentPage>
  )
}
