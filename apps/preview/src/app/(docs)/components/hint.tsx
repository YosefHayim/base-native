// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/hint.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { hintPlayground } from '@/docs/playgrounds/overlays/hint'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { HintExamples } from '@/examples/overlays/hint-examples'
import { HintShowcase } from '@/examples/overlays/hint-showcase'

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
