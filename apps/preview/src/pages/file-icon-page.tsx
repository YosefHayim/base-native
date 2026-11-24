import copy from '@/copy/file-icon.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { FileIconPreview } from '@/pages/file-icon-preview'

export function FileIconPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/file-icon"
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
      <FileIconPreview />
    </ComponentPage>
  )
}
