// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SortDeckExamples } from '@/components/play/sort-deck/examples'
import { sortDeckPlayground } from '@/components/play/sort-deck/playground'
import { SortDeckShowcase } from '@/components/play/sort-deck/showcase'
import copy from '@/components/play/sort-deck/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
