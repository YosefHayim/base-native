import copy from '@/copy/alert-dialog.json'
import { ComponentPage } from '@/docs/component-page'
import { AlertDialogPreview } from '@/pages/alert-dialog-preview'

export function AlertDialogPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/alert-dialog"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <AlertDialogPreview layout="horizontal" />
    </ComponentPage>
  )
}
