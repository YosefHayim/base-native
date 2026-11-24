import copy from '@/copy/select.json'
import { ComponentPage } from '@/docs/component-page'
import { SelectPreview } from '@/pages/select-preview'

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
