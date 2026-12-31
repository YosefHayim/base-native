// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/radio-tuner.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { radioTunerPlayground } from '@/docs/playgrounds/sliders/radio-tuner'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { RadioTunerExamples } from '@/examples/sliders/radio-tuner-examples'
import { RadioTunerShowcase } from '@/examples/sliders/radio-tuner-showcase'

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
