import copy from '@/copy/flashcards.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { flashcardsPlayground } from '@/docs/playgrounds/flashcards'
import { FlashcardsExamples } from '@/pages/flashcards-examples'
import { FlashcardsShowcase } from '@/pages/flashcards-showcase'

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
