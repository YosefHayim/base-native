import copy from '@/copy/gradient-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { gradientPickerPlayground } from '@/docs/playgrounds/gradient-picker'
import { GradientPickerExamples } from '@/pages/gradient-picker-examples'
import { GradientPickerShowcase } from '@/pages/gradient-picker-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/gradient-picker',
    copy.description,
  )
}

export default function GradientPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={gradientPickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GradientPickerShowcase />}
      title={copy.title}
    >
      <GradientPickerExamples />
    </ComponentPage>
  )
}
