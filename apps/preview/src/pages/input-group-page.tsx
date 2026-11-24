import { ComponentPage } from '@/docs/component-page'
import { InputGroupPreview } from '@/pages/input-group-preview'

import copy from '@/copy/input-group.json'

export function InputGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/input-group"
      title={copy.title}
    >
      <InputGroupPreview />
    </ComponentPage>
  )
}
