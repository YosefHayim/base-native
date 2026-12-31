// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/ranked-list.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { rankedListPlayground } from '@/docs/playgrounds/charts/ranked-list'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { RankedListExamples } from '@/examples/charts/ranked-list-examples'
import { RankedListShowcase } from '@/examples/charts/ranked-list-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/ranked-list',
    copy.description,
  )
}

export default function RankedListPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={rankedListPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RankedListShowcase />}
      title={copy.title}
    >
      <RankedListExamples />
    </ComponentPage>
  )
}
