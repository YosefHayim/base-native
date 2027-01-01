// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ColorPickerExamples } from '@/components/choices/color-picker/examples'
import { colorPickerPlayground } from '@/components/choices/color-picker/playground'
import { ColorPickerShowcase } from '@/components/choices/color-picker/showcase'
import copy from '@/components/choices/color-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
