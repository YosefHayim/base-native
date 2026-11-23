import { ComponentPage } from '@/docs/component-page'
import { LabelPreview } from '@/pages/label-preview'

import copy from '@/copy/label.json'

export function LabelPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/label"
      title={copy.title}
    >
      <LabelPreview />
    </ComponentPage>
  )
}
