import copy from '@/copy/choice-card.json'
import { ComponentPage } from '@/docs/component-page'
import { ChoiceCardPreview } from '@/pages/choice-card-preview'
import { ChoiceCardShowcase } from '@/pages/choice-card-showcase'

export function ChoiceCardPage() {
  return (
    <ComponentPage
      description={copy.description}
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
