import copy from '@/copy/sheet.json'
import { ComponentPage } from '@/docs/component-page'
import { sheetPlayground } from '@/docs/playgrounds/sheet'
import { SheetPreview } from '@/pages/sheet-preview'
import { SheetShowcase } from '@/pages/sheet-showcase'

export function SheetPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sheetPlayground}
      previewPath="/preview/sheet"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SheetShowcase />}
      title={copy.title}
    >
      <SheetPreview />
    </ComponentPage>
  )
}
