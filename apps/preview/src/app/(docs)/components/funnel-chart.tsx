import copy from '@/copy/funnel-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { funnelChartPlayground } from '@/docs/playgrounds/funnel-chart'
import { FunnelChartExamples } from '@/pages/funnel-chart-examples'
import { FunnelChartShowcase } from '@/pages/funnel-chart-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/funnel-chart',
    copy.description,
  )
}

export default function FunnelChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={funnelChartPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FunnelChartShowcase />}
      title={copy.title}
    >
      <FunnelChartExamples />
    </ComponentPage>
  )
}
