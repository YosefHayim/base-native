// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { WheelPickerExamples } from '@/components/sliders/wheel-picker/examples'
import { wheelPickerPlayground } from '@/components/sliders/wheel-picker/playground'
import { WheelPickerShowcase } from '@/components/sliders/wheel-picker/showcase'
import copy from '@/components/sliders/wheel-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
