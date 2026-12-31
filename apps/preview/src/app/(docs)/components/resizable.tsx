// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/resizable.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { resizablePlayground } from '@/docs/playgrounds/layout/resizable'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ResizableExamples } from '@/examples/layout/resizable-examples'
import { ResizableShowcase } from '@/examples/layout/resizable-showcase'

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
