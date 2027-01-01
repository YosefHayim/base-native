// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MoodSliderExamples } from '@/components/sliders/mood-slider/examples'
import { moodSliderPlayground } from '@/components/sliders/mood-slider/playground'
import { MoodSliderShowcase } from '@/components/sliders/mood-slider/showcase'
import copy from '@/components/sliders/mood-slider/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
