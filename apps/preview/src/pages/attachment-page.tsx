import { ComponentPage } from '@/docs/component-page'
import { AttachmentPreview } from '@/pages/attachment-preview'

import copy from '@/copy/attachment.json'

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
