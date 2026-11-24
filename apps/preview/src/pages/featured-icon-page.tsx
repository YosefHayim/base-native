import copy from '@/copy/featured-icon.json'
import { ComponentPage } from '@/docs/component-page'
import { FeaturedIconPreview } from '@/pages/featured-icon-preview'

export function FeaturedIconPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/featured-icon"
      title={copy.title}
    >
      <FeaturedIconPreview />
    </ComponentPage>
  )
}
