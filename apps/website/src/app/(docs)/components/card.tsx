// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CardExamples } from '@/components/layout/card/examples'
import { cardPlayground } from '@/components/layout/card/playground'
import { CardShowcase } from '@/components/layout/card/showcase'
import copy from '@/components/layout/card/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/card', copy.description)
}

export default function CardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={cardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CardShowcase />}
      title={copy.title}
    >
      <CardExamples />
    </ComponentPage>
  )
}
