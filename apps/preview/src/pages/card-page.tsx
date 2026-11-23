import { ComponentPage } from '@/docs/component-page'
import { CardPreview } from '@/pages/card-preview'

import copy from '@/copy/card.json'

export function CardPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/card"
      title={copy.title}
    >
      <CardPreview />
    </ComponentPage>
  )
}
