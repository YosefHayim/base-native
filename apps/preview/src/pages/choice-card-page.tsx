import copy from '@/copy/choice-card.json'
import { ComponentPage } from '@/docs/component-page'
import { choiceCardPlayground } from '@/docs/playgrounds/choice-card'
import { ChoiceCardPreview } from '@/pages/choice-card-preview'
import { ChoiceCardShowcase } from '@/pages/choice-card-showcase'

export function ChoiceCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={choiceCardPlayground}
      previewPath="/preview/choice-card"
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
