// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { BreathPacerExamples } from '@/components/play/breath-pacer/examples'
import { breathPacerPlayground } from '@/components/play/breath-pacer/playground'
import { BreathPacerShowcase } from '@/components/play/breath-pacer/showcase'
import copy from '@/components/play/breath-pacer/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
