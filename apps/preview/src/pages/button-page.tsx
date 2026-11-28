import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ButtonPreview } from '@/pages/button-preview'

export function ButtonPage() {
  return (
    <ComponentPage
      description={en.buttonDescription}
      previewPath="/preview/button"
      reference={{
        apiRows: en.buttonApi,
        codeSample: en.buttonCodeSample,
        installCommand: en.buttonInstallCommand,
        manualImport: en.buttonManualImport,
      }}
      title={en.buttonTitle}
    >
      <ButtonPreview />
    </ComponentPage>
  )
}
