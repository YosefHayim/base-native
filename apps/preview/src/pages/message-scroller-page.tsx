import copy from '@/copy/message-scroller.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MessageScrollerPreview } from '@/pages/message-scroller-preview'

export function MessageScrollerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/message-scroller"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <MessageScrollerPreview />
    </ComponentPage>
  )
}
