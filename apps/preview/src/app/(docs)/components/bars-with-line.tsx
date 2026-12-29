import copy from '@/copy/bars-with-line.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { barsWithLinePlayground } from '@/docs/playgrounds/bars-with-line'
import { BarsWithLineExamples } from '@/pages/bars-with-line-examples'
import { BarsWithLineShowcase } from '@/pages/bars-with-line-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/bars-with-line',
    copy.description,
  )
}

export default function BarsWithLinePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={barsWithLinePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BarsWithLineShowcase />}
      title={copy.title}
    >
      <BarsWithLineExamples />
    </ComponentPage>
  )
}
