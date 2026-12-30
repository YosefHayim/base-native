// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/breath-pacer.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { breathPacerPlayground } from '@/docs/playgrounds/play/breath-pacer'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { BreathPacerExamples } from '@/examples/play/breath-pacer-examples'
import { BreathPacerShowcase } from '@/examples/play/breath-pacer-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/breath-pacer',
    copy.description,
  )
}

export default function BreathPacerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={breathPacerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BreathPacerShowcase />}
      title={copy.title}
    >
      <BreathPacerExamples />
    </ComponentPage>
  )
}
