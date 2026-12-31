// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/sort-deck.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { sortDeckPlayground } from '@/docs/playgrounds/play/sort-deck'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SortDeckExamples } from '@/examples/play/sort-deck-examples'
import { SortDeckShowcase } from '@/examples/play/sort-deck-showcase'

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
