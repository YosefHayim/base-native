import copy from '@/copy/mood-slider.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { moodSliderPlayground } from '@/docs/playgrounds/mood-slider'
import { MoodSliderExamples } from '@/pages/mood-slider-examples'
import { MoodSliderShowcase } from '@/pages/mood-slider-showcase'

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
