import copy from '@/copy/sort-deck.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { sortDeckPlayground } from '@/docs/playgrounds/sort-deck'
import { SortDeckExamples } from '@/pages/sort-deck-examples'
import { SortDeckShowcase } from '@/pages/sort-deck-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/sort-deck',
    copy.description,
  )
}

export default function SortDeckPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={sortDeckPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SortDeckShowcase />}
      title={copy.title}
    >
      <SortDeckExamples />
    </ComponentPage>
  )
}
