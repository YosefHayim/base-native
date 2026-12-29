import copy from '@/copy/live-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { liveChartPlayground } from '@/docs/playgrounds/live-chart'
import { LiveChartExamples } from '@/pages/live-chart-examples'
import { LiveChartShowcase } from '@/pages/live-chart-showcase'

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
