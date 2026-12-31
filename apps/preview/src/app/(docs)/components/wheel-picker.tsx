// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/wheel-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { wheelPickerPlayground } from '@/docs/playgrounds/sliders/wheel-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { WheelPickerExamples } from '@/examples/sliders/wheel-picker-examples'
import { WheelPickerShowcase } from '@/examples/sliders/wheel-picker-showcase'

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
      <WheelPickerExamples />
    </ComponentPage>
  )
}
