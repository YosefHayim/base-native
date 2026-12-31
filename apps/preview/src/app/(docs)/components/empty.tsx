// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/empty.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { emptyPlayground } from '@/docs/playgrounds/feedback/empty'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { EmptyExamples } from '@/examples/feedback/empty-examples'
import { EmptyShowcase } from '@/examples/feedback/empty-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/empty', copy.description)
}

export default function EmptyPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={emptyPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EmptyShowcase />}
      title={copy.title}
    >
      <EmptyExamples />
    </ComponentPage>
  )
}
