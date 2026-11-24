import copy from '@/copy/resizable.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ResizablePreview } from '@/pages/resizable-preview'

export function ResizablePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/resizable"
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
      <ResizablePreview />
    </ComponentPage>
  )
}
