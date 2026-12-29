import copy from '@/copy/bubble-choice.json'
import { ComponentPage } from '@/docs/component-page'
import { bubbleChoicePlayground } from '@/docs/playgrounds/bubble-choice'
import { BubbleChoicePreview } from '@/pages/bubble-choice-preview'
import { BubbleChoiceShowcase } from '@/pages/bubble-choice-showcase'

export function BubbleChoicePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={bubbleChoicePlayground}
      previewPath="/preview/bubble-choice"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BubbleChoiceShowcase />}
      title={copy.title}
    >
      <BubbleChoicePreview />
    </ComponentPage>
  )
}
