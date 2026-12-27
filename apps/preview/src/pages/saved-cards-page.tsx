import copy from '@/copy/saved-cards.json'
import { ComponentPage } from '@/docs/component-page'
import { SavedCardsPreview } from '@/pages/saved-cards-preview'
import { SavedCardsShowcase } from '@/pages/saved-cards-showcase'

export function SavedCardsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/saved-cards"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SavedCardsShowcase />}
      title={copy.title}
    >
      <SavedCardsPreview />
    </ComponentPage>
  )
}
