import copy from '@/copy/resizable.json'
import { ComponentPage } from '@/docs/component-page'
import { ResizablePreview } from '@/pages/resizable-preview'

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
