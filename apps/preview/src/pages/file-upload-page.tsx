import copy from '@/copy/file-upload.json'
import { ComponentPage } from '@/docs/component-page'
import { FileUploadPreview } from '@/pages/file-upload-preview'

export function FileUploadPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/file-upload"
      title={copy.title}
    >
      <FileUploadPreview />
    </ComponentPage>
  )
}
