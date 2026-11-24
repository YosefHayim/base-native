import copy from '@/copy/message.json'
import { ComponentPage } from '@/docs/component-page'
import { MessagePreview } from '@/pages/message-preview'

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
