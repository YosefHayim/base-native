import copy from '@/copy/scroll-area.json'
import { ComponentPage } from '@/docs/component-page'
import { scrollAreaPlayground } from '@/docs/playgrounds/scroll-area'
import { ScrollAreaPreview } from '@/pages/scroll-area-preview'
import { ScrollAreaShowcase } from '@/pages/scroll-area-showcase'

export function ScrollAreaPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={scrollAreaPlayground}
      previewPath="/preview/scroll-area"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScrollAreaShowcase />}
      title={copy.title}
    >
      <ScrollAreaPreview />
    </ComponentPage>
  )
}
