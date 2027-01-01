// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { BarsWithLineExamples } from '@/components/charts/bars-with-line/examples'
import { barsWithLinePlayground } from '@/components/charts/bars-with-line/playground'
import { BarsWithLineShowcase } from '@/components/charts/bars-with-line/showcase'
import copy from '@/components/charts/bars-with-line/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
