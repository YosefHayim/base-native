import { ComponentPage } from '@/docs/component-page'
import { MarkerPreview } from '@/pages/marker-preview'

import copy from '@/copy/marker.json'

export function MarkerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marker"
      title={copy.title}
    >
      <MarkerPreview />
    </ComponentPage>
  )
}
