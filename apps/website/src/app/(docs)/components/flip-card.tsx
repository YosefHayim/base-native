// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FlipCardExamples } from '@/components/motion/flip-card/examples'
import { flipCardPlayground } from '@/components/motion/flip-card/playground'
import { FlipCardShowcase } from '@/components/motion/flip-card/showcase'
import copy from '@/components/motion/flip-card/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/flip-card',
    copy.description,
  )
}

export default function FlipCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flipCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlipCardShowcase />}
      title={copy.title}
    >
      <FlipCardExamples />
    </ComponentPage>
  )
}
