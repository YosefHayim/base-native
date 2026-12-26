import copy from '@/copy/memory-shelf.json'
import { ComponentPage } from '@/docs/component-page'
import { MemoryShelfPreview } from '@/pages/memory-shelf-preview'
import { MemoryShelfShowcase } from '@/pages/memory-shelf-showcase'

export function MemoryShelfPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/memory-shelf"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MemoryShelfShowcase />}
      title={copy.title}
    >
      <MemoryShelfPreview />
    </ComponentPage>
  )
}
