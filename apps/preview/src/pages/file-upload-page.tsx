import copy from '@/copy/file-upload.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { FileUploadPreview } from '@/pages/file-upload-preview'

export function FileUploadPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/file-upload"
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
      <FileUploadPreview />
    </ComponentPage>
  )
}
