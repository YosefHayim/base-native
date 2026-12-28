import copy from '@/copy/resizable.json'
import { ComponentPage } from '@/docs/component-page'
import { resizablePlayground } from '@/docs/playgrounds/resizable'
import { ResizablePreview } from '@/pages/resizable-preview'
import { ResizableShowcase } from '@/pages/resizable-showcase'

export function ResizablePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={resizablePlayground}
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
