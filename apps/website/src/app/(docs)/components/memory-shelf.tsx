// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MemoryShelfExamples } from '@/components/ai/memory-shelf/examples'
import { memoryShelfPlayground } from '@/components/ai/memory-shelf/playground'
import { MemoryShelfShowcase } from '@/components/ai/memory-shelf/showcase'
import copy from '@/components/ai/memory-shelf/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
