import copy from '@/copy/attachment.json'
import { ComponentPage } from '@/docs/component-page'
import { AttachmentPreview } from '@/pages/attachment-preview'

export function AttachmentPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/attachment"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <AttachmentPreview />
    </ComponentPage>
  )
}
