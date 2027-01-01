// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TextFieldExamples } from '@/components/fields/text-field/examples'
import { textFieldPlayground } from '@/components/fields/text-field/playground'
import { TextFieldShowcase } from '@/components/fields/text-field/showcase'
import copy from '@/components/fields/text-field/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/text-field',
    copy.description,
  )
}

export default function TextFieldPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={textFieldPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TextFieldShowcase />}
      title={copy.title}
    >
      <TextFieldExamples />
    </ComponentPage>
  )
}
