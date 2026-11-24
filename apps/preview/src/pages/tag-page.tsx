import copy from '@/copy/tag.json'
import { ComponentPage } from '@/docs/component-page'
import { TagPreview } from '@/pages/tag-preview'

export function TagPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/tag"
      title={copy.title}
    >
      <TagPreview />
    </ComponentPage>
  )
}
