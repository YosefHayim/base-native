import copy from '@/copy/carousel.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { carouselPlayground } from '@/docs/playgrounds/carousel'
import { CarouselExamples } from '@/pages/carousel-examples'
import { CarouselShowcase } from '@/pages/carousel-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/carousel',
    copy.description,
  )
}

export default function CarouselPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={carouselPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CarouselShowcase />}
      title={copy.title}
    >
      <CarouselExamples />
    </ComponentPage>
  )
}
