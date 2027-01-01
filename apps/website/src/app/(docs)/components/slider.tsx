// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SliderExamples } from '@/components/sliders/slider/examples'
import { sliderPlayground } from '@/components/sliders/slider/playground'
import { SliderShowcase } from '@/components/sliders/slider/showcase'
import copy from '@/components/sliders/slider/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/slider',
    copy.description,
  )
}

export default function SliderPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={sliderPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SliderShowcase />}
      title={copy.title}
    >
      <SliderExamples />
    </ComponentPage>
  )
}
