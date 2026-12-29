import copy from '@/copy/departure-board.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { departureBoardPlayground } from '@/docs/playgrounds/departure-board'
import { DepartureBoardExamples } from '@/pages/departure-board-examples'
import { DepartureBoardShowcase } from '@/pages/departure-board-showcase'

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
