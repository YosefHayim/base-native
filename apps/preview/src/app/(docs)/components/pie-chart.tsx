import copy from '@/copy/pie-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { pieChartPlayground } from '@/docs/playgrounds/pie-chart'
import { PieChartExamples } from '@/pages/pie-chart-examples'
import { PieChartShowcase } from '@/pages/pie-chart-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/pie-chart',
    copy.description,
  )
}

export default function PieChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={pieChartPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PieChartShowcase />}
      title={copy.title}
    >
      <PieChartExamples />
    </ComponentPage>
  )
}
