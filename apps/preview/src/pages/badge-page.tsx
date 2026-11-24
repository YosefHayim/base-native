import copy from '@/copy/badge.json'
import { ComponentPage } from '@/docs/component-page'
import { BadgePreview } from '@/pages/badge-preview'

export function BadgePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/badge"
      title={copy.title}
    >
      <BadgePreview />
    </ComponentPage>
  )
}
