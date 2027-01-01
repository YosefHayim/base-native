// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PieChartExamples } from '@/components/charts/pie-chart/examples'
import { pieChartPlayground } from '@/components/charts/pie-chart/playground'
import { PieChartShowcase } from '@/components/charts/pie-chart/showcase'
import copy from '@/components/charts/pie-chart/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
