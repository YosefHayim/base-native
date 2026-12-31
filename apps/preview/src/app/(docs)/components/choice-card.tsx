// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/choice-card.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { choiceCardPlayground } from '@/docs/playgrounds/choices/choice-card'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ChoiceCardExamples } from '@/examples/choices/choice-card-examples'
import { ChoiceCardShowcase } from '@/examples/choices/choice-card-showcase'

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
