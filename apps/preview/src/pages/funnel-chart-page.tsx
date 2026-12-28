import copy from '@/copy/funnel-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { funnelChartPlayground } from '@/docs/playgrounds/funnel-chart'
import { FunnelChartPreview } from '@/pages/funnel-chart-preview'
import { FunnelChartShowcase } from '@/pages/funnel-chart-showcase'

export function FunnelChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={funnelChartPlayground}
      previewPath="/preview/funnel-chart"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FunnelChartShowcase />}
      title={copy.title}
    >
      <FunnelChartPreview />
    </ComponentPage>
  )
}
