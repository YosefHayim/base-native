// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PeekExamples } from '@/components/overlays/peek/examples'
import { peekPlayground } from '@/components/overlays/peek/playground'
import { PeekShowcase } from '@/components/overlays/peek/showcase'
import copy from '@/components/overlays/peek/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
