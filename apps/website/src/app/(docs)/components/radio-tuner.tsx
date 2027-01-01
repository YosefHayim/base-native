// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { RadioTunerExamples } from '@/components/sliders/radio-tuner/examples'
import { radioTunerPlayground } from '@/components/sliders/radio-tuner/playground'
import { RadioTunerShowcase } from '@/components/sliders/radio-tuner/showcase'
import copy from '@/components/sliders/radio-tuner/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/radio-tuner',
    copy.description,
  )
}

export default function RadioTunerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={radioTunerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RadioTunerShowcase />}
      title={copy.title}
    >
      <RadioTunerExamples />
    </ComponentPage>
  )
}
