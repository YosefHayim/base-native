import copy from '@/copy/ranked-list.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { rankedListPlayground } from '@/docs/playgrounds/ranked-list'
import { RankedListExamples } from '@/pages/ranked-list-examples'
import { RankedListShowcase } from '@/pages/ranked-list-showcase'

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
