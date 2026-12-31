// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/flashcards.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { flashcardsPlayground } from '@/docs/playgrounds/play/flashcards'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FlashcardsExamples } from '@/examples/play/flashcards-examples'
import { FlashcardsShowcase } from '@/examples/play/flashcards-showcase'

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
