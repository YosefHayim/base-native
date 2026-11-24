import copy from '@/copy/message.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MessagePreview } from '@/pages/message-preview'

export function MessagePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/message"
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
      <MessagePreview />
    </ComponentPage>
  )
}
