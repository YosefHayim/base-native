import { ComponentPage } from '@/docs/component-page'
import { AlertDialogPreview } from '@/pages/alert-dialog-preview'

import copy from '@/copy/alert-dialog.json'

export function AlertDialogPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/alert-dialog"
      title={copy.title}
    >
      <AlertDialogPreview />
    </ComponentPage>
  )
}
