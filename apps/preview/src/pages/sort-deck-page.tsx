import copy from '@/copy/sort-deck.json'
import { ComponentPage } from '@/docs/component-page'
import { sortDeckPlayground } from '@/docs/playgrounds/sort-deck'
import { SortDeckPreview } from '@/pages/sort-deck-preview'
import { SortDeckShowcase } from '@/pages/sort-deck-showcase'

export function SortDeckPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sortDeckPlayground}
      previewPath="/preview/sort-deck"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SortDeckShowcase />}
      title={copy.title}
    >
      <SortDeckPreview />
    </ComponentPage>
  )
}
