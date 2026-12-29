import copy from '@/copy/trend-line.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { trendLinePlayground } from '@/docs/playgrounds/trend-line'
import { TrendLineExamples } from '@/pages/trend-line-examples'
import { TrendLineShowcase } from '@/pages/trend-line-showcase'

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
