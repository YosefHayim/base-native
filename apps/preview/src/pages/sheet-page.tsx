import copy from '@/copy/sheet.json'
import { ComponentPage } from '@/docs/component-page'
import { SheetPreview } from '@/pages/sheet-preview'

export function SheetPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/sheet"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <SheetPreview />
    </ComponentPage>
  )
}
