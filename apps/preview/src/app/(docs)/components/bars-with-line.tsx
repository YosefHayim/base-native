// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/bars-with-line.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { barsWithLinePlayground } from '@/docs/playgrounds/charts/bars-with-line'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { BarsWithLineExamples } from '@/examples/charts/bars-with-line-examples'
import { BarsWithLineShowcase } from '@/examples/charts/bars-with-line-showcase'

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
