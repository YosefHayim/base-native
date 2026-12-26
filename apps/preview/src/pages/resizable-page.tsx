import copy from '@/copy/resizable.json'
import { ComponentPage } from '@/docs/component-page'
import { ResizablePreview } from '@/pages/resizable-preview'
import { ResizableShowcase } from '@/pages/resizable-showcase'

export function ResizablePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/resizable"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ResizableShowcase />}
      title={copy.title}
    >
      <ResizablePreview />
    </ComponentPage>
  )
}
