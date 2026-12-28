import copy from '@/copy/message.json'
import { ComponentPage } from '@/docs/component-page'
import { messagePlayground } from '@/docs/playgrounds/message'
import { MessagePreview } from '@/pages/message-preview'
import { MessageShowcase } from '@/pages/message-showcase'

export function MessagePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={messagePlayground}
      previewPath="/preview/message"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MessageShowcase />}
      title={copy.title}
    >
      <MessagePreview />
    </ComponentPage>
  )
}
