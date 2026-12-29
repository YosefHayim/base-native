import copy from '@/copy/bubble-choice.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { bubbleChoicePlayground } from '@/docs/playgrounds/bubble-choice'
import { BubbleChoiceExamples } from '@/pages/bubble-choice-examples'
import { BubbleChoiceShowcase } from '@/pages/bubble-choice-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/bubble-choice',
    copy.description,
  )
}

export default function BubbleChoicePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={bubbleChoicePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BubbleChoiceShowcase />}
      title={copy.title}
    >
      <BubbleChoiceExamples />
    </ComponentPage>
  )
}
