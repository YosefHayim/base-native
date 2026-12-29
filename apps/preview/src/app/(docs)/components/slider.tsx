import copy from '@/copy/slider.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { sliderPlayground } from '@/docs/playgrounds/slider'
import { SliderExamples } from '@/pages/slider-examples'
import { SliderShowcase } from '@/pages/slider-showcase'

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
