// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FlashcardsExamples } from '@/components/play/flashcards/examples'
import { flashcardsPlayground } from '@/components/play/flashcards/playground'
import { FlashcardsShowcase } from '@/components/play/flashcards/showcase'
import copy from '@/components/play/flashcards/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/flashcards',
    copy.description,
  )
}

export default function FlashcardsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flashcardsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlashcardsShowcase />}
      title={copy.title}
    >
      <FlashcardsExamples />
    </ComponentPage>
  )
}
