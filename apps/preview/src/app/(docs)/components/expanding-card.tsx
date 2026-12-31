// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/expanding-card.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { expandingCardPlayground } from '@/docs/playgrounds/overlays/expanding-card'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ExpandingCardExamples } from '@/examples/overlays/expanding-card-examples'
import { ExpandingCardShowcase } from '@/examples/overlays/expanding-card-showcase'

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
