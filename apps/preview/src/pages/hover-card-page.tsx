import { ComponentPage } from '@/docs/component-page'
import { HoverCardPreview } from '@/pages/hover-card-preview'

import copy from '@/copy/hover-card.json'

export function HoverCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/hover-card"
      title={copy.title}
    >
      <HoverCardPreview />
    </ComponentPage>
  )
}
