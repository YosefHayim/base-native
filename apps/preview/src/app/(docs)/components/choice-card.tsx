import copy from '@/copy/choice-card.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { choiceCardPlayground } from '@/docs/playgrounds/choice-card'
import { ChoiceCardPreview } from '@/pages/choice-card-preview'
import { ChoiceCardShowcase } from '@/pages/choice-card-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/choice-card',
    copy.description,
  )
}

export default function ChoiceCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={choiceCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ChoiceCardShowcase />}
      title={copy.title}
    >
      <ChoiceCardPreview />
    </ComponentPage>
  )
}
