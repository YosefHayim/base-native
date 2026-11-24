import copy from '@/copy/skeleton.json'
import { ComponentPage } from '@/docs/component-page'
import { SkeletonPreview } from '@/pages/skeleton-preview'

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
