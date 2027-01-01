// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { HintExamples } from '@/components/overlays/hint/examples'
import { hintPlayground } from '@/components/overlays/hint/playground'
import { HintShowcase } from '@/components/overlays/hint/showcase'
import copy from '@/components/overlays/hint/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/hint', copy.description)
}

export default function HintPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={hintPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<HintShowcase />}
      title={copy.title}
    >
      <HintExamples />
    </ComponentPage>
  )
}
