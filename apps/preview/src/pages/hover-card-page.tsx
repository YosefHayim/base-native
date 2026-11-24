import copy from '@/copy/hover-card.json'
import { ComponentPage } from '@/docs/component-page'
import { HoverCardPreview } from '@/pages/hover-card-preview'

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
