// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ItemExamples } from '@/components/lists-and-tables/item/examples'
import { itemPlayground } from '@/components/lists-and-tables/item/playground'
import { ItemShowcase } from '@/components/lists-and-tables/item/showcase'
import copy from '@/components/lists-and-tables/item/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/item', copy.description)
}

export default function ItemPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={itemPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ItemShowcase />}
      title={copy.title}
    >
      <ItemExamples />
    </ComponentPage>
  )
}
