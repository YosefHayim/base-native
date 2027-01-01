// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ExpandingCardExamples } from '@/components/overlays/expanding-card/examples'
import { expandingCardPlayground } from '@/components/overlays/expanding-card/playground'
import { ExpandingCardShowcase } from '@/components/overlays/expanding-card/showcase'
import copy from '@/components/overlays/expanding-card/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
