import copy from '@/copy/radio-tuner.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { radioTunerPlayground } from '@/docs/playgrounds/radio-tuner'
import { RadioTunerExamples } from '@/pages/radio-tuner-examples'
import { RadioTunerShowcase } from '@/pages/radio-tuner-showcase'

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
