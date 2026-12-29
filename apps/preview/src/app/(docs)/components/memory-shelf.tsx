import copy from '@/copy/memory-shelf.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { memoryShelfPlayground } from '@/docs/playgrounds/memory-shelf'
import { MemoryShelfExamples } from '@/pages/memory-shelf-examples'
import { MemoryShelfShowcase } from '@/pages/memory-shelf-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/memory-shelf',
    copy.description,
  )
}

export default function MemoryShelfPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={memoryShelfPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MemoryShelfShowcase />}
      title={copy.title}
    >
      <MemoryShelfExamples />
    </ComponentPage>
  )
}
