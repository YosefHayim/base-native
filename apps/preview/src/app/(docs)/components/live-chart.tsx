// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/live-chart.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { liveChartPlayground } from '@/docs/playgrounds/charts/live-chart'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { LiveChartExamples } from '@/examples/charts/live-chart-examples'
import { LiveChartShowcase } from '@/examples/charts/live-chart-showcase'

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
