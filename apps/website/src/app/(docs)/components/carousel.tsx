// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import copy from '@/copy/carousel.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { carouselPlayground } from '@/docs/playgrounds/layout/carousel'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CarouselExamples } from '@/examples/layout/carousel-examples'
import { CarouselShowcase } from '@/examples/layout/carousel-showcase'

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
      askedQuestions={copy.askedQuestions}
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
