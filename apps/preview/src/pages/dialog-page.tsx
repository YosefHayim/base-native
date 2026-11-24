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
        apiTitle: en.referenceApi,
        codeSample: en.dialogCodeSample,
        codeTitle: en.referenceCode,
        installCommand: en.dialogInstallCommand,
        installTitle: en.referenceInstall,
        manualImport: en.dialogManualImport,
        manualLead: en.referenceManual,
      }}
      title={en.dialogTitle}
    >
      <DialogPreview startsOpen={false} />
    </ComponentPage>
  )
}
