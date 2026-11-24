import copy from '@/copy/attachment.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { AttachmentPreview } from '@/pages/attachment-preview'

export function AttachmentPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/attachment"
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
      <AttachmentPreview />
    </ComponentPage>
  )
}
