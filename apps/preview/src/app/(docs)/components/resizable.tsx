import copy from '@/copy/resizable.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { resizablePlayground } from '@/docs/playgrounds/resizable'
import { ResizableExamples } from '@/pages/resizable-examples'
import { ResizableShowcase } from '@/pages/resizable-showcase'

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
