import { ComponentPage } from '@/docs/component-page'
import { TextareaPreview } from '@/pages/textarea-preview'

import copy from '@/copy/textarea.json'

export function TextareaPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/textarea"
      title={copy.title}
    >
      <TextareaPreview />
    </ComponentPage>
  )
}
