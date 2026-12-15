import copy from '@/copy/action-sheet.json'
import { ComponentPage } from '@/docs/component-page'
import { ActionSheetPreview } from '@/pages/action-sheet-preview'

export function ActionSheetPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/action-sheet"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ActionSheetPreview />
    </ComponentPage>
  )
}
