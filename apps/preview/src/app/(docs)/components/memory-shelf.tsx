// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/memory-shelf.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { memoryShelfPlayground } from '@/docs/playgrounds/ai/memory-shelf'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MemoryShelfExamples } from '@/examples/ai/memory-shelf-examples'
import { MemoryShelfShowcase } from '@/examples/ai/memory-shelf-showcase'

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
