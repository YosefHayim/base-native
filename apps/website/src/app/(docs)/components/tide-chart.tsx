// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TideChartExamples } from '@/components/charts/tide-chart/examples'
import { tideChartPlayground } from '@/components/charts/tide-chart/playground'
import { TideChartShowcase } from '@/components/charts/tide-chart/showcase'
import copy from '@/components/charts/tide-chart/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/tide-chart',
    copy.description,
  )
}

export default function TideChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tideChartPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TideChartShowcase />}
      title={copy.title}
    >
      <TideChartExamples />
    </ComponentPage>
  )
}
