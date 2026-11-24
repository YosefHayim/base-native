import { ComponentPage } from '@/docs/component-page'
import { MessagePreview } from '@/pages/message-preview'

import copy from '@/copy/message.json'

export function MessagePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/message"
      title={copy.title}
    >
      <MessagePreview />
    </ComponentPage>
  )
}
