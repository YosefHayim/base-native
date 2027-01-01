// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ScratchCardExamples } from '@/components/play/scratch-card/examples'
import { scratchCardPlayground } from '@/components/play/scratch-card/playground'
import { ScratchCardShowcase } from '@/components/play/scratch-card/showcase'
import copy from '@/components/play/scratch-card/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/scratch-card',
    copy.description,
  )
}

export default function ScratchCardPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={scratchCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScratchCardShowcase />}
      title={copy.title}
    >
      <ScratchCardExamples />
    </ComponentPage>
  )
}
