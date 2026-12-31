// Written by `pnpm --filter preview facts`. Take this line out to change the page by hand.
import copy from '@/copy/slider.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { sliderPlayground } from '@/docs/playgrounds/sliders/slider'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SliderExamples } from '@/examples/sliders/slider-examples'
import { SliderShowcase } from '@/examples/sliders/slider-showcase'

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
