import copy from '@/copy/dialog.json'
import { ComponentPage } from '@/docs/component-page'
import { dialogPlayground } from '@/docs/playgrounds/dialog'
import { DialogPreview } from '@/pages/dialog-preview'
import { DialogShowcase } from '@/pages/dialog-showcase'

export function DialogPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dialogPlayground}
      previewPath="/preview/dialog"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DialogShowcase />}
      title={copy.title}
    >
      <DialogPreview startsOpen={false} />
    </ComponentPage>
  )
}
