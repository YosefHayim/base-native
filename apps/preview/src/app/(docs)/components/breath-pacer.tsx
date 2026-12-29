import copy from '@/copy/breath-pacer.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { breathPacerPlayground } from '@/docs/playgrounds/breath-pacer'
import { BreathPacerExamples } from '@/pages/breath-pacer-examples'
import { BreathPacerShowcase } from '@/pages/breath-pacer-showcase'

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
