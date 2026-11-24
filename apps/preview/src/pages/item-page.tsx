import { ComponentPage } from '@/docs/component-page'
import { ItemPreview } from '@/pages/item-preview'

import copy from '@/copy/item.json'

export function ItemPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/item"
      title={copy.title}
    >
      <ItemPreview />
    </ComponentPage>
  )
}
