import copy from '@/copy/text-field.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { textFieldPlayground } from '@/docs/playgrounds/text-field'
import { TextFieldExamples } from '@/pages/text-field-examples'
import { TextFieldShowcase } from '@/pages/text-field-showcase'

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
