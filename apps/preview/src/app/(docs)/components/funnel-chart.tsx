// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/funnel-chart.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { funnelChartPlayground } from '@/docs/playgrounds/charts/funnel-chart'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FunnelChartExamples } from '@/examples/charts/funnel-chart-examples'
import { FunnelChartShowcase } from '@/examples/charts/funnel-chart-showcase'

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
