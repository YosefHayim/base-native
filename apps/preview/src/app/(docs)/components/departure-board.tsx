// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/departure-board.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { departureBoardPlayground } from '@/docs/playgrounds/motion/departure-board'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DepartureBoardExamples } from '@/examples/motion/departure-board-examples'
import { DepartureBoardShowcase } from '@/examples/motion/departure-board-showcase'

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
