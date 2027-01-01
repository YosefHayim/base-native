// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ChartExamples } from '@/components/charts/chart/examples'
import { chartPlayground } from '@/components/charts/chart/playground'
import { ChartShowcase } from '@/components/charts/chart/showcase'
import copy from '@/components/charts/chart/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/chart', copy.description)
}

export default function ChartPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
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
      <ChartExamples />
    </ComponentPage>
  )
}
