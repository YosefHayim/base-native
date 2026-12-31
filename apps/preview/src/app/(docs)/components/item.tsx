// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/item.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { itemPlayground } from '@/docs/playgrounds/lists-and-tables/item'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ItemExamples } from '@/examples/lists-and-tables/item-examples'
import { ItemShowcase } from '@/examples/lists-and-tables/item-showcase'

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
