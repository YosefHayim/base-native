import { ComponentPage } from '@/docs/component-page'
import { SkeletonPreview } from '@/pages/skeleton-preview'

import copy from '@/copy/skeleton.json'

export function SkeletonPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/skeleton"
      title={copy.title}
    >
      <SkeletonPreview />
    </ComponentPage>
  )
}
