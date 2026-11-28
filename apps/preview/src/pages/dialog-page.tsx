import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { DialogPreview } from '@/pages/dialog-preview'

export function DialogPage() {
  return (
    <ComponentPage
      description={en.dialogDescription}
      previewPath="/preview/dialog"
      reference={{
        apiRows: en.dialogApi,
        codeSample: en.dialogCodeSample,
        installCommand: en.dialogInstallCommand,
        manualImport: en.dialogManualImport,
      }}
      title={en.dialogTitle}
    >
      <DialogPreview startsOpen={false} />
    </ComponentPage>
  )
}
