// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SavedCardsExamples } from '@/components/shop/saved-cards/examples'
import { savedCardsPlayground } from '@/components/shop/saved-cards/playground'
import { SavedCardsShowcase } from '@/components/shop/saved-cards/showcase'
import copy from '@/components/shop/saved-cards/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
