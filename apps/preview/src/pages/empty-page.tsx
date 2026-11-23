import { ComponentPage } from '@/docs/component-page'
import { EmptyPreview } from '@/pages/empty-preview'

import copy from '@/copy/empty.json'

export function EmptyPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/empty"
      title={copy.title}
    >
      <EmptyPreview />
    </ComponentPage>
  )
}
