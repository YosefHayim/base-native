import copy from '@/copy/item.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { itemPlayground } from '@/docs/playgrounds/item'
import { ItemPreview } from '@/pages/item-preview'
import { ItemShowcase } from '@/pages/item-showcase'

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
      <ItemPreview />
    </ComponentPage>
  )
}
