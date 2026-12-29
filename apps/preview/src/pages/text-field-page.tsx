import copy from '@/copy/text-field.json'
import { ComponentPage } from '@/docs/component-page'
import { textFieldPlayground } from '@/docs/playgrounds/text-field'
import { TextFieldPreview } from '@/pages/text-field-preview'
import { TextFieldShowcase } from '@/pages/text-field-showcase'

export function TextFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={textFieldPlayground}
      previewPath="/preview/text-field"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TextFieldShowcase />}
      title={copy.title}
    >
      <TextFieldPreview />
    </ComponentPage>
  )
}
