// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FunnelChartExamples } from '@/components/charts/funnel-chart/examples'
import { funnelChartPlayground } from '@/components/charts/funnel-chart/playground'
import { FunnelChartShowcase } from '@/components/charts/funnel-chart/showcase'
import copy from '@/components/charts/funnel-chart/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
