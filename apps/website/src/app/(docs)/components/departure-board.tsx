// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DepartureBoardExamples } from '@/components/motion/departure-board/examples'
import { departureBoardPlayground } from '@/components/motion/departure-board/playground'
import { DepartureBoardShowcase } from '@/components/motion/departure-board/showcase'
import copy from '@/components/motion/departure-board/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/departure-board',
    copy.description,
  )
}

export default function DepartureBoardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={departureBoardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DepartureBoardShowcase />}
      title={copy.title}
    >
      <DepartureBoardExamples />
    </ComponentPage>
  )
}
