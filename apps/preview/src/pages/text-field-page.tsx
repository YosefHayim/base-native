import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { TextFieldPreview } from '@/pages/text-field-preview'

export function TextFieldPage() {
  return (
    <ComponentPage
      description={en.textFieldDescription}
      previewPath="/preview/text-field"
      reference={{
        apiRows: en.textFieldApi,
        codeSample: en.textFieldCodeSample,
        installCommand: en.textFieldInstallCommand,
        manualImport: en.textFieldManualImport,
      }}
      title={en.textFieldTitle}
    >
      <TextFieldPreview />
    </ComponentPage>
  )
}
