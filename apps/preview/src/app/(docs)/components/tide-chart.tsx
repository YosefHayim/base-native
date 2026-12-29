import copy from '@/copy/tide-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { tideChartPlayground } from '@/docs/playgrounds/tide-chart'
import { TideChartPreview } from '@/pages/tide-chart-preview'
import { TideChartShowcase } from '@/pages/tide-chart-showcase'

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
      <TideChartPreview />
    </ComponentPage>
  )
}
