// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/scratch-card.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { scratchCardPlayground } from '@/docs/playgrounds/play/scratch-card'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ScratchCardExamples } from '@/examples/play/scratch-card-examples'
import { ScratchCardShowcase } from '@/examples/play/scratch-card-showcase'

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
