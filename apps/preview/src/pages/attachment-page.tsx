import copy from '@/copy/attachment.json'
import { ComponentPage } from '@/docs/component-page'
import { AttachmentPreview } from '@/pages/attachment-preview'

export function AttachmentPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/attachment"
      title={copy.title}
    >
      <AttachmentPreview />
    </ComponentPage>
  )
}
