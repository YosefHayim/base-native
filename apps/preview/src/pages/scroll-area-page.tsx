import copy from '@/copy/scroll-area.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ScrollAreaPreview } from '@/pages/scroll-area-preview'

export function ScrollAreaPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/scroll-area"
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
      <ScrollAreaPreview />
    </ComponentPage>
  )
}
