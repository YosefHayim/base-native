// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/gradient-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { gradientPickerPlayground } from '@/docs/playgrounds/choices/gradient-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { GradientPickerExamples } from '@/examples/choices/gradient-picker-examples'
import { GradientPickerShowcase } from '@/examples/choices/gradient-picker-showcase'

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
