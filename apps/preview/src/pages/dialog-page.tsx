import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { DialogPreview } from '@/pages/dialog-preview'

export function DialogPage() {
  return (
    <ComponentPage
      description={en.dialogDescription}
      previewPath="/preview/dialog"
      title={en.dialogTitle}
    >
      <DialogPreview startsOpen={false} />
    </ComponentPage>
  )
}
