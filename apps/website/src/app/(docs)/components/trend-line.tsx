// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TrendLineExamples } from '@/components/charts/trend-line/examples'
import { trendLinePlayground } from '@/components/charts/trend-line/playground'
import { TrendLineShowcase } from '@/components/charts/trend-line/showcase'
import copy from '@/components/charts/trend-line/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/trend-line',
    copy.description,
  )
}

export default function TrendLinePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={trendLinePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TrendLineShowcase />}
      title={copy.title}
    >
      <TrendLineExamples />
    </ComponentPage>
  )
}
