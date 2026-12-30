// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/mood-slider.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { moodSliderPlayground } from '@/docs/playgrounds/sliders/mood-slider'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MoodSliderExamples } from '@/examples/sliders/mood-slider-examples'
import { MoodSliderShowcase } from '@/examples/sliders/mood-slider-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/mood-slider',
    copy.description,
  )
}

export default function MoodSliderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={moodSliderPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MoodSliderShowcase />}
      title={copy.title}
    >
      <MoodSliderExamples />
    </ComponentPage>
  )
}
