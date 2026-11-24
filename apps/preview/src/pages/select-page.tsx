import { ComponentPage } from '@/docs/component-page'
import { SelectPreview } from '@/pages/select-preview'

import copy from '@/copy/select.json'

export function SelectPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/select"
      title={copy.title}
    >
      <SelectPreview />
    </ComponentPage>
  )
}
