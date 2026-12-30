// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/color-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { colorPickerPlayground } from '@/docs/playgrounds/choices/color-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ColorPickerExamples } from '@/examples/choices/color-picker-examples'
import { ColorPickerShowcase } from '@/examples/choices/color-picker-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/color-picker',
    copy.description,
  )
}

export default function ColorPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={colorPickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ColorPickerShowcase />}
      title={copy.title}
    >
      <ColorPickerExamples />
    </ComponentPage>
  )
}
