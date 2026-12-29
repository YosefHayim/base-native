import copy from '@/copy/card.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { cardPlayground } from '@/docs/playgrounds/card'
import { CardPreview } from '@/pages/card-preview'
import { CardShowcase } from '@/pages/card-showcase'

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
      <CardPreview />
    </ComponentPage>
  )
}
