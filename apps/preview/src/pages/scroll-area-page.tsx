import copy from '@/copy/scroll-area.json'
import { ComponentPage } from '@/docs/component-page'
import { ScrollAreaPreview } from '@/pages/scroll-area-preview'

export function ScrollAreaPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/scroll-area"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ScrollAreaPreview />
    </ComponentPage>
  )
}
