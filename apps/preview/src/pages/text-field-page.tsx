import { ComponentPage } from '@/docs/component-page'
import { textFieldPlayground } from '@/docs/playgrounds/text-field'
import en from '@/en.json'
import { TextFieldPreview } from '@/pages/text-field-preview'
import { TextFieldShowcase } from '@/pages/text-field-showcase'

export function TextFieldPage() {
  return (
    <ComponentPage
      description={en.textFieldDescription}
      playground={textFieldPlayground}
      previewPath="/preview/text-field"
      reference={{
        apiRows: en.textFieldApi,
        codeSample: en.textFieldCodeSample,
        installCommand: en.textFieldInstallCommand,
        manualImport: en.textFieldManualImport,
      }}
      showcase={<TextFieldShowcase />}
      title={en.textFieldTitle}
    >
      <TextFieldPreview />
    </ComponentPage>
  )
}
