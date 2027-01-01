// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { BubbleChoiceExamples } from '@/components/choices/bubble-choice/examples'
import { bubbleChoicePlayground } from '@/components/choices/bubble-choice/playground'
import { BubbleChoiceShowcase } from '@/components/choices/bubble-choice/showcase'
import copy from '@/components/choices/bubble-choice/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
