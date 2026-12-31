// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/bubble-choice.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { bubbleChoicePlayground } from '@/docs/playgrounds/choices/bubble-choice'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { BubbleChoiceExamples } from '@/examples/choices/bubble-choice-examples'
import { BubbleChoiceShowcase } from '@/examples/choices/bubble-choice-showcase'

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
