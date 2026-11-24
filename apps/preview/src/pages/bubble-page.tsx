import { ComponentPage } from '@/docs/component-page'
import copy from '@/copy/bubble.json'
import { BubblePreview } from '@/pages/bubble-preview'

export function BubblePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/bubble"
      title={copy.title}
    >
      <BubblePreview />
    </ComponentPage>
  )
}
