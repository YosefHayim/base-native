// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { LiveChartExamples } from '@/components/charts/live-chart/examples'
import { liveChartPlayground } from '@/components/charts/live-chart/playground'
import { LiveChartShowcase } from '@/components/charts/live-chart/showcase'
import copy from '@/components/charts/live-chart/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/live-chart',
    copy.description,
  )
}

export default function LiveChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={liveChartPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LiveChartShowcase />}
      title={copy.title}
    >
      <LiveChartExamples />
    </ComponentPage>
  )
}
