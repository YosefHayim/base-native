import copy from '@/copy/carousel.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { CarouselPreview } from '@/pages/carousel-preview'

export function CarouselPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/carousel"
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
      <CarouselPreview />
    </ComponentPage>
  )
}
