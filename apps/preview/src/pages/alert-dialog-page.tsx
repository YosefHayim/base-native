import copy from '@/copy/alert-dialog.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { AlertDialogPreview } from '@/pages/alert-dialog-preview'

export function AlertDialogPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/alert-dialog"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <AlertDialogPreview layout="horizontal" />
    </ComponentPage>
  )
}
