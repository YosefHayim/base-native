import copy from '@/copy/message-scroller.json'
import { ComponentPage } from '@/docs/component-page'
import { MessageScrollerPreview } from '@/pages/message-scroller-preview'
import { MessageScrollerShowcase } from '@/pages/message-scroller-showcase'

export function MessageScrollerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/message-scroller"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MessageScrollerShowcase />}
      title={copy.title}
    >
      <MessageScrollerPreview />
    </ComponentPage>
  )
}
