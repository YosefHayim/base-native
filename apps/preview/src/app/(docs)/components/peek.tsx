import copy from '@/copy/peek.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { peekPlayground } from '@/docs/playgrounds/peek'
import { PeekExamples } from '@/pages/peek-examples'
import { PeekShowcase } from '@/pages/peek-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/peek', copy.description)
}

export default function PeekPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={peekPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PeekShowcase />}
      title={copy.title}
    >
      <PeekExamples />
    </ComponentPage>
  )
}
