// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { RankedListExamples } from '@/components/charts/ranked-list/examples'
import { rankedListPlayground } from '@/components/charts/ranked-list/playground'
import { RankedListShowcase } from '@/components/charts/ranked-list/showcase'
import copy from '@/components/charts/ranked-list/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
