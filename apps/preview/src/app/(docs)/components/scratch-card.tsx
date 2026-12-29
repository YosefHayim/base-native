import copy from '@/copy/scratch-card.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { scratchCardPlayground } from '@/docs/playgrounds/scratch-card'
import { ScratchCardExamples } from '@/pages/scratch-card-examples'
import { ScratchCardShowcase } from '@/pages/scratch-card-showcase'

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
