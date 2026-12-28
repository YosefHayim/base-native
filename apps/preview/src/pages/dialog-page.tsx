import copy from '@/copy/dialog.json'
import { ComponentPage } from '@/docs/component-page'
import { dialogPlayground } from '@/docs/playgrounds/dialog'
import en from '@/en.json'
import { DialogPreview } from '@/pages/dialog-preview'
import { DialogShowcase } from '@/pages/dialog-showcase'

export function DialogPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dialogPlayground}
      previewPath="/preview/dialog"
      reference={{
        apiRows: en.dialogApi,
        codeSample: copy.codeSample,
        installCommand: en.dialogInstallCommand,
        manualImport: en.dialogManualImport,
      }}
      showcase={<DialogShowcase />}
      title={en.dialogTitle}
    >
      <DialogPreview startsOpen={false} />
    </ComponentPage>
  )
}
