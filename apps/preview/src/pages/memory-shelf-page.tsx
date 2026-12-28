import copy from '@/copy/memory-shelf.json'
import { ComponentPage } from '@/docs/component-page'
import { memoryShelfPlayground } from '@/docs/playgrounds/memory-shelf'
import { MemoryShelfPreview } from '@/pages/memory-shelf-preview'
import { MemoryShelfShowcase } from '@/pages/memory-shelf-showcase'

export function MemoryShelfPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={memoryShelfPlayground}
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
