import copy from '@/copy/alert-dialog.json'
import { ComponentPage } from '@/docs/component-page'
import { alertDialogPlayground } from '@/docs/playgrounds/alert-dialog'
import { AlertDialogPreview } from '@/pages/alert-dialog-preview'
import { AlertDialogShowcase } from '@/pages/alert-dialog-showcase'

export function AlertDialogPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={alertDialogPlayground}
      previewPath="/preview/alert-dialog"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AlertDialogShowcase />}
      title={copy.title}
    >
      <AlertDialogPreview layout="horizontal" />
    </ComponentPage>
  )
}
