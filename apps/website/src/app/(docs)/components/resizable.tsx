// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ResizableExamples } from '@/components/layout/resizable/examples'
import { resizablePlayground } from '@/components/layout/resizable/playground'
import { ResizableShowcase } from '@/components/layout/resizable/showcase'
import copy from '@/components/layout/resizable/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/resizable',
    copy.description,
  )
}

export default function ResizablePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={resizablePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ResizableShowcase />}
      title={copy.title}
    >
      <ResizableExamples />
    </ComponentPage>
  )
}
