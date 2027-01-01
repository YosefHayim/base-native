// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ChoiceCardExamples } from '@/components/choices/choice-card/examples'
import { choiceCardPlayground } from '@/components/choices/choice-card/playground'
import { ChoiceCardShowcase } from '@/components/choices/choice-card/showcase'
import copy from '@/components/choices/choice-card/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <ChoiceCardExamples />
    </ComponentPage>
  )
}
