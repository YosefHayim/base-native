import copy from '@/copy/chart.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { chartPlayground } from '@/docs/playgrounds/chart'
import { ChartPreview } from '@/pages/chart-preview'
import { ChartShowcase } from '@/pages/chart-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/chart', copy.description)
}

export default function ChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={chartPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ChartShowcase />}
      title={copy.title}
    >
      <ChartPreview />
    </ComponentPage>
  )
}
