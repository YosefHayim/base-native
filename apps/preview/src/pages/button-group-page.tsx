import { ComponentPage } from '@/docs/component-page'
import { ButtonGroupPreview } from '@/pages/button-group-preview'

import copy from '@/copy/button-group.json'

export function ButtonGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/button-group"
      title={copy.title}
    >
      <ButtonGroupPreview />
    </ComponentPage>
  )
}
