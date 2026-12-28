import copy from '@/copy/carousel.json'
import { ComponentPage } from '@/docs/component-page'
import { carouselPlayground } from '@/docs/playgrounds/carousel'
import { CarouselPreview } from '@/pages/carousel-preview'
import { CarouselShowcase } from '@/pages/carousel-showcase'

export function CarouselPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={carouselPlayground}
      previewPath="/preview/carousel"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CarouselShowcase />}
      title={copy.title}
    >
      <CarouselPreview />
    </ComponentPage>
  )
}
