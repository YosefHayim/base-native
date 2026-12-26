import copy from '@/copy/attachment.json'
import { ComponentPage } from '@/docs/component-page'
import { AttachmentPreview } from '@/pages/attachment-preview'
import { AttachmentShowcase } from '@/pages/attachment-showcase'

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
      showcase={<AttachmentShowcase />}
      title={copy.title}
    >
      <AttachmentPreview />
    </ComponentPage>
  )
}
