import copy from '@/copy/wheel-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { wheelPickerPlayground } from '@/docs/playgrounds/wheel-picker'
import { WheelPickerPreview } from '@/pages/wheel-picker-preview'
import { WheelPickerShowcase } from '@/pages/wheel-picker-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/wheel-picker',
    copy.description,
  )
}

export default function WheelPickerPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={wheelPickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WheelPickerShowcase />}
      title={copy.title}
    >
      <WheelPickerPreview />
    </ComponentPage>
  )
}
