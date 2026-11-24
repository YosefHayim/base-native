import copy from '@/copy/not-found.json'
import { ComponentPage } from '@/docs/component-page'
import { NotFoundPreview } from '@/pages/not-found-preview'

export function NotFoundPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/not-found"
      title={copy.title}
    >
      <NotFoundPreview />
    </ComponentPage>
  )
}
