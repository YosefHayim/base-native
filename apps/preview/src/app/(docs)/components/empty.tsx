import copy from '@/copy/empty.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { emptyPlayground } from '@/docs/playgrounds/empty'
import { EmptyExamples } from '@/pages/empty-examples'
import { EmptyShowcase } from '@/pages/empty-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/empty', copy.description)
}

export default function EmptyPage() {
  return (
    <ComponentPage
      showcase={<EmptyShowcase />}
      description={copy.description}
      playground={emptyPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <EmptyExamples />
    </ComponentPage>
  )
}
