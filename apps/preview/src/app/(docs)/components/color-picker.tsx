import copy from '@/copy/color-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { colorPickerPlayground } from '@/docs/playgrounds/color-picker'
import { ColorPickerExamples } from '@/pages/color-picker-examples'
import { ColorPickerShowcase } from '@/pages/color-picker-showcase'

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
