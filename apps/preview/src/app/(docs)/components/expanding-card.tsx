import copy from '@/copy/expanding-card.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { expandingCardPlayground } from '@/docs/playgrounds/expanding-card'
import { ExpandingCardExamples } from '@/pages/expanding-card-examples'
import { ExpandingCardShowcase } from '@/pages/expanding-card-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/expanding-card',
    copy.description,
  )
}

export default function ExpandingCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={expandingCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ExpandingCardShowcase />}
      title={copy.title}
    >
      <ExpandingCardExamples />
    </ComponentPage>
  )
}
