import copy from '@/copy/tide-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { tideChartPlayground } from '@/docs/playgrounds/tide-chart'
import { TideChartPreview } from '@/pages/tide-chart-preview'
import { TideChartShowcase } from '@/pages/tide-chart-showcase'

export function TideChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tideChartPlayground}
      previewPath="/preview/tide-chart"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TideChartShowcase />}
      title={copy.title}
    >
      <TideChartPreview />
    </ComponentPage>
  )
}
