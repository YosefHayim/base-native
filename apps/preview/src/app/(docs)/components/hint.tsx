import copy from '@/copy/hint.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { hintPlayground } from '@/docs/playgrounds/hint'
import { HintExamples } from '@/pages/hint-examples'
import { HintShowcase } from '@/pages/hint-showcase'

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
