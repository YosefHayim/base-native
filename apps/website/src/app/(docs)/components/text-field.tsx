// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import copy from '@/copy/text-field.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { textFieldPlayground } from '@/docs/playgrounds/fields/text-field'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TextFieldExamples } from '@/examples/fields/text-field-examples'
import { TextFieldShowcase } from '@/examples/fields/text-field-showcase'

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
