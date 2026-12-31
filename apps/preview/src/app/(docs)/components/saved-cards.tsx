// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/saved-cards.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { savedCardsPlayground } from '@/docs/playgrounds/shop/saved-cards'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SavedCardsExamples } from '@/examples/shop/saved-cards-examples'
import { SavedCardsShowcase } from '@/examples/shop/saved-cards-showcase'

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
