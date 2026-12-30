// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/trend-line.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { trendLinePlayground } from '@/docs/playgrounds/charts/trend-line'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TrendLineExamples } from '@/examples/charts/trend-line-examples'
import { TrendLineShowcase } from '@/examples/charts/trend-line-showcase'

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
