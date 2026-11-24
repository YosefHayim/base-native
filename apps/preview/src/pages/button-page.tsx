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
        apiTitle: en.referenceApi,
        codeSample: en.buttonCodeSample,
        codeTitle: en.referenceCode,
        installCommand: en.buttonInstallCommand,
        installTitle: en.referenceInstall,
        manualImport: en.buttonManualImport,
        manualLead: en.referenceManual,
      }}
      title={en.buttonTitle}
    >
      <ButtonPreview />
    </ComponentPage>
  )
}
