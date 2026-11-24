import copy from '@/copy/carousel.json'
import { ComponentPage } from '@/docs/component-page'
import { CarouselPreview } from '@/pages/carousel-preview'

export function CarouselPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/carousel"
      title={copy.title}
    >
      <CarouselPreview />
    </ComponentPage>
  )
}
