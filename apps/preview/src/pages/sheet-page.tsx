import copy from '@/copy/sheet.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SheetPreview } from '@/pages/sheet-preview'

export function SheetPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/sheet"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <SheetPreview />
    </ComponentPage>
  )
}
