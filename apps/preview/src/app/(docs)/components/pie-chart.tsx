// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/pie-chart.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { pieChartPlayground } from '@/docs/playgrounds/charts/pie-chart'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PieChartExamples } from '@/examples/charts/pie-chart-examples'
import { PieChartShowcase } from '@/examples/charts/pie-chart-showcase'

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
