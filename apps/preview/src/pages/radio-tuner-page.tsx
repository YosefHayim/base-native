import copy from '@/copy/radio-tuner.json'
import { ComponentPage } from '@/docs/component-page'
import { radioTunerPlayground } from '@/docs/playgrounds/radio-tuner'
import { RadioTunerPreview } from '@/pages/radio-tuner-preview'
import { RadioTunerShowcase } from '@/pages/radio-tuner-showcase'

export function RadioTunerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={radioTunerPlayground}
      previewPath="/preview/radio-tuner"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RadioTunerShowcase />}
      title={copy.title}
    >
      <RadioTunerPreview />
    </ComponentPage>
  )
}
