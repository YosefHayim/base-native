import { ComponentPage } from '@/docs/component-page'
import { ComboboxPreview } from '@/pages/combobox-preview'

import copy from '@/copy/combobox.json'

export function ComboboxPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/combobox"
      title={copy.title}
    >
      <ComboboxPreview />
    </ComponentPage>
  )
}
