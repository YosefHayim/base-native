import copy from '@/copy/flashcards.json'
import { ComponentPage } from '@/docs/component-page'
import { flashcardsPlayground } from '@/docs/playgrounds/flashcards'
import { FlashcardsPreview } from '@/pages/flashcards-preview'
import { FlashcardsShowcase } from '@/pages/flashcards-showcase'

export function FlashcardsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flashcardsPlayground}
      previewPath="/preview/flashcards"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlashcardsShowcase />}
      title={copy.title}
    >
      <FlashcardsPreview />
    </ComponentPage>
  )
}
