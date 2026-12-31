// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/peek.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { peekPlayground } from '@/docs/playgrounds/overlays/peek'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PeekExamples } from '@/examples/overlays/peek-examples'
import { PeekShowcase } from '@/examples/overlays/peek-showcase'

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
