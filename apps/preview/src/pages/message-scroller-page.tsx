import { ComponentPage } from '@/docs/component-page'
import { MessageScrollerPreview } from '@/pages/message-scroller-preview'

import copy from '@/copy/message-scroller.json'

export function MessageScrollerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/message-scroller"
      title={copy.title}
    >
      <MessageScrollerPreview />
    </ComponentPage>
  )
}
