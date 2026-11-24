import { ComponentPage } from '@/docs/component-page'
import { ResizablePreview } from '@/pages/resizable-preview'

import copy from '@/copy/resizable.json'

export function ResizablePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/resizable"
      title={copy.title}
    >
      <ResizablePreview />
    </ComponentPage>
  )
}
