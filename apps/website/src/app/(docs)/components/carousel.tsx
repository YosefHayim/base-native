// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CarouselExamples } from '@/components/layout/carousel/examples'
import { carouselPlayground } from '@/components/layout/carousel/playground'
import { CarouselShowcase } from '@/components/layout/carousel/showcase'
import copy from '@/components/layout/carousel/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
