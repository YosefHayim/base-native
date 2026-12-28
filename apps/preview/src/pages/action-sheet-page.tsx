import copy from '@/copy/action-sheet.json'
import { ComponentPage } from '@/docs/component-page'
import { actionSheetPlayground } from '@/docs/playgrounds/action-sheet'
import { ActionSheetPreview } from '@/pages/action-sheet-preview'
import { ActionSheetShowcase } from '@/pages/action-sheet-showcase'

export function ActionSheetPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={actionSheetPlayground}
      previewPath="/preview/action-sheet"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ActionSheetShowcase />}
      title={copy.title}
    >
      <ActionSheetPreview />
    </ComponentPage>
  )
}
