import copy from '@/copy/share-sheet.json'
import { ComponentPage } from '@/docs/component-page'
import { ShareSheetPreview } from '@/pages/share-sheet-preview'
import { ShareSheetShowcase } from '@/pages/share-sheet-showcase'

export function ShareSheetPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/share-sheet"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShareSheetShowcase />}
      title={copy.title}
    >
      <ShareSheetPreview />
    </ComponentPage>
  )
}
