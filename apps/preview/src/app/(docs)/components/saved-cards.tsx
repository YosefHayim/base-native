import copy from '@/copy/saved-cards.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { savedCardsPlayground } from '@/docs/playgrounds/saved-cards'
import { SavedCardsExamples } from '@/pages/saved-cards-examples'
import { SavedCardsShowcase } from '@/pages/saved-cards-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/saved-cards',
    copy.description,
  )
}

export default function SavedCardsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={savedCardsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SavedCardsShowcase />}
      title={copy.title}
    >
      <SavedCardsExamples />
    </ComponentPage>
  )
}
