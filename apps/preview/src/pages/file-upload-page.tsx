import copy from '@/copy/file-upload.json'
import { ComponentPage } from '@/docs/component-page'
import { fileUploadPlayground } from '@/docs/playgrounds/file-upload'
import { FileUploadPreview } from '@/pages/file-upload-preview'
import { FileUploadShowcase } from '@/pages/file-upload-showcase'

export function FileUploadPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={fileUploadPlayground}
      previewPath="/preview/file-upload"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FileUploadShowcase />}
      title={copy.title}
    >
      <FileUploadPreview />
    </ComponentPage>
  )
}
