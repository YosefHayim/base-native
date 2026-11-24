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
        apiTitle: en.referenceApi,
        codeSample: en.textFieldCodeSample,
        codeTitle: en.referenceCode,
        installCommand: en.textFieldInstallCommand,
        installTitle: en.referenceInstall,
        manualImport: en.textFieldManualImport,
        manualLead: en.referenceManual,
      }}
      title={en.textFieldTitle}
    >
      <TextFieldPreview />
    </ComponentPage>
  )
}
