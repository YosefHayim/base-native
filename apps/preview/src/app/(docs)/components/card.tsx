// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/card.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { cardPlayground } from '@/docs/playgrounds/layout/card'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CardExamples } from '@/examples/layout/card-examples'
import { CardShowcase } from '@/examples/layout/card-showcase'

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
