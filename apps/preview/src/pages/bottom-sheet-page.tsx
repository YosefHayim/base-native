import copy from '@/copy/bottom-sheet.json'
import { ComponentPage } from '@/docs/component-page'
import { BottomSheetPreview } from '@/pages/bottom-sheet-preview'
import { BottomSheetShowcase } from '@/pages/bottom-sheet-showcase'

export function BottomSheetPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/bottom-sheet"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BottomSheetShowcase />}
      title={copy.title}
    >
      <BottomSheetPreview />
    </ComponentPage>
  )
}
