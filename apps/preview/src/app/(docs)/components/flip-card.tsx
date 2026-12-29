import copy from '@/copy/flip-card.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { flipCardPlayground } from '@/docs/playgrounds/flip-card'
import { FlipCardExamples } from '@/pages/flip-card-examples'
import { FlipCardShowcase } from '@/pages/flip-card-showcase'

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
